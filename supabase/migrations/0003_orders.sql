-- =============================================================================
-- Pustakin / Jurnal Akademik — Migrasi 0003: pembuatan pesanan & pelacakan
-- -----------------------------------------------------------------------------
-- Menambahkan fungsi pembuatan pesanan (create_order) untuk alur tamu dan
-- memperluas get_order_tracking agar ikut mengembalikan pembayaran dan dokumen
-- yang boleh dilihat pelanggan.
--
-- Keduanya SECURITY DEFINER: anon dapat membuat pesanan dan melacak statusnya
-- tanpa akses langsung ke tabel (RLS orders/payments/documents tetap tertutup).
-- Harga dihitung ulang di dalam fungsi dari katalog aktif, bukan dari klien.
-- =============================================================================

create or replace function public.create_order(
  p_service_slug text,
  p_package_id uuid,
  p_quantity integer,
  p_full_name text,
  p_email text,
  p_phone text,
  p_institution text default null,
  p_notes text default null,
  p_files jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_service public.services;
  v_package public.service_packages;
  v_pricing_type text;
  v_quantity integer;
  v_unit_price bigint;
  v_package_name text;
  v_subtotal bigint;
  v_initial_status order_status;
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_payment_number text;
  v_seq integer;
  v_file jsonb;
begin
  if p_full_name is null or length(trim(p_full_name)) < 2 then
    raise exception 'Nama pemesan tidak valid.';
  end if;

  if p_email is null or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Alamat email tidak valid.';
  end if;

  if p_phone is null or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) < 8 then
    raise exception 'Nomor WhatsApp tidak valid.';
  end if;

  select * into v_service
    from public.services
   where slug = p_service_slug and is_active;

  if not found then
    raise exception 'Layanan tidak ditemukan atau sedang tidak aktif.';
  end if;

  v_pricing_type := v_service.pricing_type::text;

  if p_package_id is not null then
    select * into v_package
      from public.service_packages
     where id = p_package_id and service_id = v_service.id and is_active;
    if not found then
      raise exception 'Paket layanan tidak valid.';
    end if;
  elsif exists (
    select 1 from public.service_packages
     where service_id = v_service.id and is_active
  ) then
    raise exception 'Paket layanan belum dipilih.';
  end if;

  if v_pricing_type in ('per_page', 'per_word') then
    v_quantity := coalesce(p_quantity, 0);
    if v_quantity < 1 or v_quantity > 100000 then
      raise exception 'Jumlah halaman atau kata tidak valid.';
    end if;
  else
    v_quantity := 1;
  end if;

  v_unit_price := coalesce(v_package.price, v_service.base_price);
  v_package_name := case
    when v_package.id is not null then v_package.name
    when v_pricing_type = 'custom_quote' then 'Penawaran khusus'
    else v_service.name
  end;
  v_subtotal := v_unit_price * v_quantity;

  -- Penawaran khusus belum memiliki nominal; status menunggu penawaran tim.
  v_initial_status := case
    when v_pricing_type = 'custom_quote' then 'pending'::order_status
    else 'waiting_payment'::order_status
  end;

  -- Upsert pelanggan berdasarkan email (satu pelanggan per alamat email).
  select id into v_customer_id
    from public.customers
   where lower(email) = lower(trim(p_email))
   limit 1;

  if v_customer_id is null then
    insert into public.customers (full_name, email, phone, institution, last_order_at)
    values (
      trim(p_full_name),
      lower(trim(p_email)),
      trim(p_phone),
      nullif(trim(coalesce(p_institution, '')), ''),
      now()
    )
    returning id into v_customer_id;
  else
    update public.customers
       set full_name = trim(p_full_name),
           phone = trim(p_phone),
           institution = coalesce(nullif(trim(coalesce(p_institution, '')), ''), institution),
           last_order_at = now()
     where id = v_customer_id;
  end if;

  -- Nomor pesanan: ORD-YYYYMMDD-XXXX (urut per hari, dijamin unik).
  select count(*) + 1 into v_seq
    from public.orders
   where created_at >= date_trunc('day', now());

  loop
    v_order_number := 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(v_seq::text, 4, '0');
    exit when not exists (
      select 1 from public.orders where order_number = v_order_number
    );
    v_seq := v_seq + 1;
  end loop;

  insert into public.orders (
    order_number, customer_id, status, subtotal, total_amount, customer_notes
  )
  values (
    v_order_number,
    v_customer_id,
    v_initial_status,
    v_subtotal,
    v_subtotal,
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, service_id, package_id, service_name, package_name,
    quantity, unit_price, subtotal
  )
  values (
    v_order_id, v_service.id, v_package.id, v_service.name, v_package_name,
    v_quantity, v_unit_price, v_subtotal
  );

  insert into public.order_status_logs (
    order_id, old_status, new_status, changed_by, customer_visible, notes
  )
  values (
    v_order_id, null, 'pending', 'Sistem', true,
    'Pesanan dibuat melalui formulir pemesanan.'
  );

  if v_initial_status <> 'pending' then
    insert into public.order_status_logs (
      order_id, old_status, new_status, changed_by, customer_visible, notes
    )
    values (
      v_order_id, 'pending', v_initial_status, 'Sistem', true,
      'Menunggu pembayaran pelanggan.'
    );

    -- Tagihan QRIS per pesanan. Kode QR diisi setelah payment gateway terhubung.
    v_payment_number := 'PAY-' || substr(v_order_number, 5);
    insert into public.payments (
      order_id, payment_number, provider, payment_method, amount, status, expires_at
    )
    values (
      v_order_id, v_payment_number, '', 'qris', v_subtotal, 'waiting_payment',
      now() + interval '1 day'
    );
  end if;

  -- Catat metadata berkas masukan (penyimpanan objek belum aktif).
  if jsonb_typeof(p_files) = 'array' then
    for v_file in select * from jsonb_array_elements(p_files) loop
      if coalesce(trim(v_file->>'name'), '') <> '' then
        insert into public.documents (
          order_id, document_type, original_filename, file_size, visibility
        )
        values (
          v_order_id,
          'customer_input',
          trim(v_file->>'name'),
          coalesce((v_file->>'size')::bigint, 0),
          'internal'
        );
      end if;
    end loop;
  end if;

  return jsonb_build_object(
    'order_number', v_order_number,
    'order_id', v_order_id,
    'status', v_initial_status,
    'subtotal', v_subtotal,
    'total_amount', v_subtotal,
    'is_quotation', (v_pricing_type = 'custom_quote')
  );
end;
$$;

grant execute on function public.create_order(
  text, uuid, integer, text, text, text, text, text, jsonb
) to anon, authenticated;

-- ---------------- Pelacakan: ikut sertakan pembayaran & dokumen -------------
create or replace function public.get_order_tracking(p_order_number text)
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'order', jsonb_build_object(
      'id', o.id,
      'order_number', o.order_number,
      'status', o.status,
      'subtotal', o.subtotal,
      'total_amount', o.total_amount,
      'customer_notes', o.customer_notes,
      'deadline_at', o.deadline_at,
      'created_at', o.created_at,
      'updated_at', o.updated_at,
      'completed_at', o.completed_at
    ),
    'customer', jsonb_build_object(
      'full_name', c.full_name,
      'email', c.email,
      'phone', c.phone,
      'institution', c.institution
    ),
    'items', coalesce(
      (select jsonb_agg(to_jsonb(i) order by i.created_at)
       from public.order_items i where i.order_id = o.id),
      '[]'::jsonb
    ),
    'status_logs', coalesce(
      (select jsonb_agg(to_jsonb(l) order by l.created_at)
       from public.order_status_logs l
       where l.order_id = o.id and l.customer_visible),
      '[]'::jsonb
    ),
    'payments', coalesce(
      (select jsonb_agg(jsonb_build_object(
          'id', p.id,
          'payment_number', p.payment_number,
          'payment_method', p.payment_method,
          'amount', p.amount,
          'status', p.status,
          'qr_code_url', p.qr_code_url,
          'expires_at', p.expires_at,
          'paid_at', p.paid_at,
          'created_at', p.created_at,
          'bank_name', p.bank_name,
          'bank_account_number', p.bank_account_number,
          'bank_account_name', p.bank_account_name,
          'proof_uploaded', p.proof_uploaded
       ) order by p.created_at desc)
       from public.payments p where p.order_id = o.id),
      '[]'::jsonb
    ),
    'documents', coalesce(
      (select jsonb_agg(jsonb_build_object(
          'id', d.id,
          'document_type', d.document_type,
          'original_filename', d.original_filename,
          'mime_type', d.mime_type,
          'file_size', d.file_size,
          'version', d.version,
          'created_at', d.created_at
       ) order by d.created_at)
       from public.documents d
       where d.order_id = o.id and d.visibility = 'customer'),
      '[]'::jsonb
    )
  )
  from public.orders o
  join public.customers c on c.id = o.customer_id
  where o.order_number = upper(trim(p_order_number));
$$;

grant execute on function public.get_order_tracking(text) to anon, authenticated;
