-- =============================================================================
-- Pustakin / Jurnal Akademik — Migrasi 0001: skema awal
-- -----------------------------------------------------------------------------
-- Membuat seluruh tabel aplikasi, enum, indeks, trigger, dan kebijakan RLS.
-- Konvensi (PRD 8):
--   * Nominal uang disimpan sebagai BIGINT (rupiah), bukan floating point.
--   * Waktu disimpan sebagai timestamptz (UTC).
--   * Primary key UUID + kolom kode yang dibaca manusia (contoh ORD-2026..., SVC-001).
-- =============================================================================

-- ------------------------------- Enum types --------------------------------

create type staff_role as enum ('super_admin');

create type order_status as enum (
  'pending',
  'waiting_payment',
  'payment_verification',
  'paid',
  'rejected',
  'queued',
  'in_progress',
  'revision',
  'completed',
  'cancelled'
);

create type payment_status as enum (
  'pending',
  'waiting_payment',
  'verification',
  'paid',
  'rejected',
  'expired',
  'refunded'
);

create type payment_method_type as enum ('qris', 'bank_transfer');

create type document_type as enum (
  'customer_input',
  'working_file',
  'final_result',
  'supporting_document'
);

create type document_visibility as enum ('customer', 'internal');

create type order_note_visibility as enum ('internal', 'customer');

create type pricing_type as enum (
  'fixed',
  'per_page',
  'per_word',
  'package',
  'custom_quote'
);

create type customer_account_status as enum ('active', 'suspended', 'pending');

create type invoice_status as enum ('unpaid', 'paid', 'void');

create type gateway_callback_status as enum ('received', 'processed', 'failed');

create type admin_notification_category as enum (
  'new_order',
  'payment_received',
  'payment_failed',
  'deadline_soon',
  'needs_action',
  'new_assignment',
  'work_completed'
);

-- ----------------------------- Fungsi helper -------------------------------

-- Mengisi kolom updated_at otomatis pada setiap UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================== Katalog layanan =============================

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text not null default '',
  description text not null default '',
  pricing_type pricing_type not null default 'fixed',
  base_price bigint not null default 0,
  estimated_duration text not null default '',
  benefits jsonb not null default '[]'::jsonb,
  limitations jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_packages (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  name text not null,
  description text not null default '',
  price bigint not null default 0,
  duration_hours integer not null default 0,
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ================================ Pelanggan =================================

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text not null,
  institution text,
  status customer_account_status not null default 'active',
  notify_email boolean not null default true,
  notify_whatsapp boolean not null default false,
  registered_at timestamptz not null default now(),
  last_order_at timestamptz
);

create table public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  author_name text not null,
  note text not null,
  created_at timestamptz not null default now()
);

-- ============================== Staf & akses ================================

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text,
  role staff_role not null default 'super_admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ================================= Pesanan ==================================

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  status order_status not null default 'pending',
  subtotal bigint not null default 0,
  total_amount bigint not null default 0,
  customer_notes text,
  deadline_at timestamptz,
  assigned_staff_id uuid references public.staff(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  package_id uuid references public.service_packages(id) on delete set null,
  -- Snapshot nama layanan/paket saat pesanan dibuat (harga tidak berubah bila katalog diperbarui).
  service_name text not null,
  package_name text not null default '',
  quantity integer not null default 1,
  unit_price bigint not null default 0,
  subtotal bigint not null default 0,
  created_at timestamptz not null default now()
);

create table public.order_status_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  old_status order_status,
  new_status order_status not null,
  changed_by text not null,
  customer_visible boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create table public.order_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  author_name text not null,
  note text not null,
  visibility order_note_visibility not null default 'internal',
  created_at timestamptz not null default now()
);

-- ================================ Dokumen ===================================

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  document_type document_type not null,
  original_filename text not null,
  -- Path objek pada penyimpanan berkas (Supabase Storage); kosong sebelum upload.
  storage_path text,
  mime_type text not null default '',
  file_size bigint not null default 0,
  version integer not null default 1,
  visibility document_visibility not null default 'internal',
  created_at timestamptz not null default now()
);

-- =============================== Pembayaran =================================

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  payment_number text not null unique,
  provider text not null default '',
  provider_reference text,
  payment_method payment_method_type not null default 'qris',
  amount bigint not null default 0,
  status payment_status not null default 'pending',
  qr_code_url text,
  expires_at timestamptz,
  paid_at timestamptz,
  -- Instruksi transfer manual (diisi bila metode bank_transfer).
  bank_name text,
  bank_account_number text,
  bank_account_name text,
  proof_uploaded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  payment_id uuid references public.payments(id) on delete set null,
  invoice_number text not null unique,
  amount bigint not null default 0,
  issued_at timestamptz not null default now(),
  due_at timestamptz,
  status invoice_status not null default 'unpaid'
);

create table public.payment_gateway_callbacks (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  event text not null,
  status gateway_callback_status not null default 'received',
  payload_summary text not null default '',
  signature_valid boolean not null default false,
  received_at timestamptz not null default now()
);

-- =============================== Notifikasi =================================

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info',
  reference_type text,
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.staff_notifications (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid references public.staff(id) on delete cascade,
  category admin_notification_category not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  href text,
  created_at timestamptz not null default now()
);

-- =============================== Pengaturan =================================

-- Pengaturan disimpan per bagian (umum, branding, kontak, pembayaran, ...).
create table public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ================================= Indeks ===================================

create index services_category_id_idx on public.services (category_id);
create index service_packages_service_id_idx on public.service_packages (service_id);
create index customers_email_idx on public.customers (email);
create index customer_notes_customer_id_idx on public.customer_notes (customer_id);
create index staff_user_id_idx on public.staff (user_id);
create index orders_customer_id_idx on public.orders (customer_id);
create index orders_status_idx on public.orders (status);
create index orders_assigned_staff_id_idx on public.orders (assigned_staff_id);
create index orders_created_at_idx on public.orders (created_at desc);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_status_logs_order_id_idx on public.order_status_logs (order_id);
create index order_notes_order_id_idx on public.order_notes (order_id);
create index documents_order_id_idx on public.documents (order_id);
create index payments_order_id_idx on public.payments (order_id);
create index payments_status_idx on public.payments (status);
create index invoices_order_id_idx on public.invoices (order_id);
create index payment_gateway_callbacks_payment_id_idx
  on public.payment_gateway_callbacks (payment_id);
create index notifications_customer_id_idx on public.notifications (customer_id);
create index staff_notifications_staff_id_idx on public.staff_notifications (staff_id);

-- ================================ Trigger ===================================

create trigger set_updated_at before update on public.services
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.payments
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- ========================= Row Level Security (RLS) ==========================

-- Menyalakan RLS pada seluruh tabel. Akses publik dibatasi lewat policy.
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_packages enable row level security;
alter table public.customers enable row level security;
alter table public.customer_notes enable row level security;
alter table public.staff enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_logs enable row level security;
alter table public.order_notes enable row level security;
alter table public.documents enable row level security;
alter table public.payments enable row level security;
alter table public.invoices enable row level security;
alter table public.payment_gateway_callbacks enable row level security;
alter table public.notifications enable row level security;
alter table public.staff_notifications enable row level security;
alter table public.settings enable row level security;

-- Helper: benar bila pengguna yang login adalah staf aktif (PRD 7).
create or replace function public.is_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.staff s
    where s.user_id = auth.uid()
      and s.is_active
  );
$$;

-- Akses penuh untuk staf aktif pada seluruh tabel operasional.
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'service_categories', 'services', 'service_packages',
    'customers', 'customer_notes', 'staff',
    'orders', 'order_items', 'order_status_logs', 'order_notes',
    'documents', 'payments', 'invoices', 'payment_gateway_callbacks',
    'notifications', 'staff_notifications', 'settings'
  ]
  loop
    execute format(
      'create policy "staff_full_access" on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff());',
      tbl
    );
  end loop;
end;
$$;

-- Pembacaan publik hanya untuk katalog yang aktif.
create policy "public_read_categories" on public.service_categories
  for select to anon, authenticated using (is_active);
create policy "public_read_services" on public.services
  for select to anon, authenticated using (is_active);
create policy "public_read_packages" on public.service_packages
  for select to anon, authenticated using (is_active);

-- Pengaturan boleh dibaca publik (dipakai halaman publik: branding, kontak, SEO).
create policy "public_read_settings" on public.settings
  for select to anon, authenticated using (true);

-- --------- Lacak pesanan (guest) lewat nomor pesanan, tanpa membuka tabel ----
-- Mengembalikan data pelacakan secara terbatas via SECURITY DEFINER sehingga
-- tabel orders/payments tetap tertutup dari anon.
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
    )
  )
  from public.orders o
  join public.customers c on c.id = o.customer_id
  where o.order_number = upper(trim(p_order_number));
$$;

grant execute on function public.get_order_tracking(text) to anon, authenticated;
