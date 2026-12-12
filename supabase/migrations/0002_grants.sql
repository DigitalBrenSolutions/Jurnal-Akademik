-- =============================================================================
-- Pustakin / Jurnal Akademik — Migrasi 0002: hak akses tabel (GRANT)
-- -----------------------------------------------------------------------------
-- Tabel dibuat melalui koneksi langsung (pg) sehingga privilege tabel untuk
-- role anon/authenticated TIDAK otomatis diberikan seperti pada tabel yang
-- dibuat dari dashboard Supabase. RLS saja tidak cukup: tanpa GRANT, query
-- gagal dengan error 42501 "permission denied for table ...".
-- Akses efektif tetap dibatasi oleh policy RLS pada migrasi 0001.
-- =============================================================================

grant usage on schema public to anon, authenticated;

-- Katalog & pengaturan: boleh dibaca publik (dibatasi policy is_active/true).
grant select on public.service_categories to anon;
grant select on public.services to anon;
grant select on public.service_packages to anon;
grant select on public.settings to anon;

-- authenticated (termasuk staf) juga membaca katalog & pengaturan.
grant select on public.service_categories to authenticated;
grant select on public.services to authenticated;
grant select on public.service_packages to authenticated;
grant select on public.settings to authenticated;

-- Staf (authenticated) butuh akses penuh CRUD pada seluruh tabel operasional.
-- Akses efektif dibatasi policy "staff_full_access" (public.is_staff()).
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
      'grant select, insert, update, delete on public.%I to authenticated;',
      tbl
    );
  end loop;
end;
$$;
