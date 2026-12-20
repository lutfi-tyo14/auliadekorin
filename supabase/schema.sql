-- ============================================================================
-- SKRIP SQL SUPABASE — AULIA DEKORIN (PORTOFOLIO PUBLIK & CRM INTERNAL)
-- Aman dijalankan baik untuk database BARU maupun migrasi dari tabel LAMA
-- (termasuk jika kolom testimonial_status dulunya bertipe boolean atau id uuid).
-- Jalankan seluruh skrip ini di Menu "SQL Editor" pada Dashboard Supabase Anda.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABEL: gallery_media (Katalog Galeri Digital Portofolio)
-- ============================================================================
create table if not exists public.gallery_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Dekorasi A', 'Dekorasi B', 'Dekorasi C', 'Dekorasi Tasyakur')),
  image_url text not null,
  created_at timestamptz not null default now()
);

-- Migrasi aman jika tabel gallery_media versi lama sudah ada (memakai media_url / Lamaran / Pernikahan / Silver-Gold-Platinum)
alter table public.gallery_media add column if not exists title text default 'Dekorasi Aulia Dekorin';
alter table public.gallery_media add column if not exists category text default 'Dekorasi A';
alter table public.gallery_media add column if not exists image_url text;
alter table public.gallery_media add column if not exists created_at timestamptz not null default now();

do $$
declare
  r record;
  col_type text;
begin
  -- Hapus check constraint lama pada gallery_media
  for r in
    select conname from pg_constraint
    where conrelid = 'public.gallery_media'::regclass and contype = 'c'
  loop
    execute format('alter table public.gallery_media drop constraint if exists %I', r.conname);
  end loop;

  -- Pastikan kolom title, category, image_url bertipe text
  for col_type in
    select column_name from information_schema.columns
    where table_schema = 'public'
      and table_name = 'gallery_media'
      and column_name in ('title', 'category', 'image_url')
      and data_type <> 'text'
  loop
    execute format('alter table public.gallery_media alter column %I drop default', col_type);
    execute format('alter table public.gallery_media alter column %I type text using %I::text', col_type, col_type);
  end loop;

  -- Salin media_url lama ke image_url dan longgarkan NOT NULL pada kolom lama
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'gallery_media' and column_name = 'media_url'
  ) then
    execute 'update public.gallery_media set image_url = coalesce(nullif(image_url, ''''), media_url::text, '''')';
    execute 'alter table public.gallery_media alter column media_url drop not null';
  else
    execute 'update public.gallery_media set image_url = coalesce(image_url, '''') where image_url is null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'gallery_media' and column_name = 'media_type'
  ) then
    execute 'alter table public.gallery_media alter column media_type drop not null';
  end if;

  -- Migrasikan kategori lama (Lamaran/Pernikahan/Silver/Gold/Platinum) ke 4 kategori paket resmi
  execute 'update public.gallery_media set category = ''Dekorasi A'' where category in (''Lamaran'', ''Paket Silver Engagement'')';
  execute 'update public.gallery_media set category = ''Dekorasi B'' where category in (''Pernikahan'', ''Paket Gold Marriage'')';
  execute 'update public.gallery_media set category = ''Dekorasi C'' where category = ''Paket Platinum Luxury''';
  execute 'update public.gallery_media set category = ''Dekorasi A'' where category is null or category not in (''Dekorasi A'', ''Dekorasi B'', ''Dekorasi C'', ''Dekorasi Tasyakur'')';

  execute 'alter table public.gallery_media alter column category set default ''Dekorasi A''';
  execute 'alter table public.gallery_media alter column image_url set default ''''';
  execute 'alter table public.gallery_media alter column image_url set not null';
  execute 'alter table public.gallery_media add constraint gallery_media_category_check check (category in (''Dekorasi A'', ''Dekorasi B'', ''Dekorasi C'', ''Dekorasi Tasyakur''))';
end $$;

create index if not exists idx_gallery_media_category
  on public.gallery_media (category);

-- ============================================================================
-- 2. TABEL: leads_orders (CRM Pelanggan, Jadwal Setup H-1/H-0 & Testimoni)
-- ============================================================================
create table if not exists public.leads_orders (
  id text primary key default ('ORDER-' || floor(1000 + random() * 9000)::text),
  customer_name text not null,
  whatsapp_number text not null default '',
  event_date date not null,
  event_time text not null default '15:00',
  setup_date date not null,
  setup_time text not null default '08:00',
  venue_location text not null default '',
  package_name text not null,
  order_status text not null default 'Leads / Tanya-tanya',
  payment_status text not null default 'Belum DP',
  payment_notes text default '',
  custom_request_notes text default '',
  order_count text not null default 'Pemesanan ke-1 (Baru)',
  previous_order_history text default '',
  rating integer,
  testimonial_text text,
  testimonial_status text not null default 'Menunggu Validasi',
  created_at timestamptz not null default now()
);

-- Tambahkan kolom baru jika belum ada
alter table public.leads_orders add column if not exists customer_name text default '';
alter table public.leads_orders add column if not exists whatsapp_number text default '';
alter table public.leads_orders add column if not exists event_date date default current_date;
alter table public.leads_orders add column if not exists event_time text not null default '15:00';
alter table public.leads_orders add column if not exists setup_date date;
alter table public.leads_orders add column if not exists setup_time text not null default '08:00';
alter table public.leads_orders add column if not exists venue_location text default '';
alter table public.leads_orders add column if not exists package_name text default 'Dekorasi A';
alter table public.leads_orders add column if not exists order_status text not null default 'Leads / Tanya-tanya';
alter table public.leads_orders add column if not exists payment_status text not null default 'Belum DP';
alter table public.leads_orders add column if not exists payment_notes text default '';
alter table public.leads_orders add column if not exists custom_request_notes text default '';
alter table public.leads_orders add column if not exists order_count text not null default 'Pemesanan ke-1 (Baru)';
alter table public.leads_orders add column if not exists previous_order_history text default '';
alter table public.leads_orders add column if not exists rating integer;
alter table public.leads_orders add column if not exists testimonial_text text;
alter table public.leads_orders add column if not exists testimonial_status text not null default 'Menunggu Validasi';
alter table public.leads_orders add column if not exists created_at timestamptz not null default now();

-- Migrasi aman tipe data, constraint, dan isi kolom dari versi tabel lama
do $$
declare
  r record;
  col_rec record;
  id_type text;
  testi_status_type text;
  rating_type text;
begin
  -- 1) Lepaskan foreign key dari tabel lain yang merujuk ke leads_orders (misal tabel lama testimonials)
  for r in
    select conname, conrelid::regclass as tbl
    from pg_constraint
    where confrelid = 'public.leads_orders'::regclass and contype = 'f'
  loop
    execute format('alter table %s drop constraint if exists %I', r.tbl, r.conname);
  end loop;

  -- 2) Lepaskan policy lama sementara agar tidak memblokir perubahan tipe kolom
  for r in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'leads_orders'
  loop
    execute format('drop policy if exists %I on public.leads_orders', r.policyname);
  end loop;

  -- 3) Hapus semua check constraint lama sebelum konversi tipe & normalisasi nilai
  for r in
    select conname from pg_constraint
    where conrelid = 'public.leads_orders'::regclass and contype = 'c'
  loop
    execute format('alter table public.leads_orders drop constraint if exists %I', r.conname);
  end loop;

  -- 4) Pastikan kolom id bertipe text (jika sebelumnya uuid/integer)
  select data_type into id_type
  from information_schema.columns
  where table_schema = 'public' and table_name = 'leads_orders' and column_name = 'id';

  if id_type is not null and id_type <> 'text' then
    execute 'alter table public.leads_orders alter column id drop default';
    execute 'alter table public.leads_orders alter column id type text using id::text';
  end if;
  execute 'alter table public.leads_orders alter column id set default (''ORDER-'' || floor(1000 + random() * 9000)::text)';

  -- 5) Jika testimonial_status dulunya bertipe boolean (atau non-text), konversi aman ke text
  select data_type into testi_status_type
  from information_schema.columns
  where table_schema = 'public' and table_name = 'leads_orders' and column_name = 'testimonial_status';

  if testi_status_type = 'boolean' then
    execute 'alter table public.leads_orders alter column testimonial_status drop default';
    execute 'alter table public.leads_orders alter column testimonial_status type text using case when testimonial_status is true then ''Disetujui'' else ''Menunggu Validasi'' end';
  elsif testi_status_type is not null and testi_status_type <> 'text' then
    execute 'alter table public.leads_orders alter column testimonial_status drop default';
    execute 'alter table public.leads_orders alter column testimonial_status type text using testimonial_status::text';
  end if;

  -- 6) Pastikan semua kolom teks & jam bertipe text (jika sebelumnya varchar/enum/time)
  for col_rec in
    select column_name, data_type
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'leads_orders'
      and column_name in (
        'customer_name', 'whatsapp_number', 'event_time', 'setup_time',
        'venue_location', 'package_name', 'order_status', 'payment_status',
        'payment_notes', 'custom_request_notes', 'order_count',
        'previous_order_history', 'testimonial_text'
      )
      and data_type <> 'text'
  loop
    execute format('alter table public.leads_orders alter column %I drop default', col_rec.column_name);
    if col_rec.column_name in ('event_time', 'setup_time') then
      execute format('alter table public.leads_orders alter column %I type text using left(%I::text, 5)', col_rec.column_name, col_rec.column_name);
    else
      execute format('alter table public.leads_orders alter column %I type text using %I::text', col_rec.column_name, col_rec.column_name);
    end if;
  end loop;

  -- Pastikan rating bertipe integer jika sebelumnya bertipe lain
  select data_type into rating_type
  from information_schema.columns
  where table_schema = 'public' and table_name = 'leads_orders' and column_name = 'rating';
  if rating_type is not null and rating_type not in ('integer', 'smallint', 'bigint') then
    execute 'alter table public.leads_orders alter column rating drop default';
    execute 'alter table public.leads_orders alter column rating type integer using nullif(regexp_replace(rating::text, ''[^0-9]'', '''', ''g''), '''')::integer';
  end if;

  -- 7) Pastikan event_date dan setup_date bertipe date
  for col_rec in
    select column_name
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'leads_orders'
      and column_name in ('event_date', 'setup_date')
      and data_type <> 'date'
  loop
    execute format('alter table public.leads_orders alter column %I drop default', col_rec.column_name);
    execute format('alter table public.leads_orders alter column %I type date using %I::date', col_rec.column_name, col_rec.column_name);
  end loop;

  -- 8) Salin data dari nama kolom lama jika ada (customer_phone -> whatsapp_number, event_location -> venue_location)
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'leads_orders' and column_name = 'customer_phone'
  ) then
    execute 'update public.leads_orders set whatsapp_number = coalesce(nullif(whatsapp_number, ''''), customer_phone::text, '''')';
    execute 'alter table public.leads_orders alter column customer_phone drop not null';
  else
    execute 'update public.leads_orders set whatsapp_number = coalesce(whatsapp_number, '''') where whatsapp_number is null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'leads_orders' and column_name = 'event_location'
  ) then
    execute 'update public.leads_orders set venue_location = coalesce(nullif(venue_location, ''''), event_location::text, '''')';
    execute 'alter table public.leads_orders alter column event_location drop not null';
  else
    execute 'update public.leads_orders set venue_location = coalesce(venue_location, '''') where venue_location is null';
  end if;

  execute 'update public.leads_orders set event_date = coalesce(event_date, current_date) where event_date is null';
  execute 'update public.leads_orders set setup_date = coalesce(setup_date, event_date, current_date) where setup_date is null';
  execute 'update public.leads_orders set event_time = coalesce(nullif(event_time, ''''), ''15:00'')';
  execute 'update public.leads_orders set setup_time = coalesce(nullif(setup_time, ''''), ''08:00'')';

  -- 9) Normalkan isi status (dijalankan via EXECUTE setelah tipe kolom dijamin text)
  execute 'update public.leads_orders set order_status = ''Leads / Tanya-tanya'' where order_status = ''Leads''';
  execute 'update public.leads_orders set order_status = ''Confirmed Order / Jadwal Terkunci'' where order_status = ''Confirmed Order''';
  execute 'update public.leads_orders set order_status = ''Acara Selesai'' where order_status = ''Selesai''';
  execute 'update public.leads_orders set order_status = ''Leads / Tanya-tanya'' where order_status is null or order_status not in (''Leads / Tanya-tanya'', ''Confirmed Order / Jadwal Terkunci'', ''Acara Selesai'')';

  execute 'update public.leads_orders set payment_status = ''Belum DP'' where payment_status is null or payment_status not in (''Belum DP'', ''DP 50%'', ''Lunas'')';

  execute 'update public.leads_orders set testimonial_status = ''Disetujui'' where testimonial_status in (''Testimoni Disetujui (Tampil di Web)'', ''true'', ''t'', ''1'')';
  execute 'update public.leads_orders set testimonial_status = ''Simpan Internal'' where testimonial_status in (''Testimoni Ditolak / Simpan Internal'', ''false'', ''f'', ''0'')';
  execute 'update public.leads_orders set testimonial_status = ''Menunggu Validasi'' where testimonial_status is null or testimonial_status not in (''Menunggu Validasi'', ''Disetujui'', ''Simpan Internal'')';

  -- 10) Set default & NOT NULL serta tambahkan constraint terbaru
  execute 'alter table public.leads_orders alter column whatsapp_number set default ''''';
  execute 'alter table public.leads_orders alter column whatsapp_number set not null';
  execute 'alter table public.leads_orders alter column venue_location set default ''''';
  execute 'alter table public.leads_orders alter column venue_location set not null';
  execute 'alter table public.leads_orders alter column setup_date set not null';
  execute 'alter table public.leads_orders alter column event_time set default ''15:00''';
  execute 'alter table public.leads_orders alter column setup_time set default ''08:00''';
  execute 'alter table public.leads_orders alter column order_status set default ''Leads / Tanya-tanya''';
  execute 'alter table public.leads_orders alter column payment_status set default ''Belum DP''';
  execute 'alter table public.leads_orders alter column testimonial_status set default ''Menunggu Validasi''';
  execute 'alter table public.leads_orders alter column testimonial_status set not null';

  execute 'alter table public.leads_orders add constraint leads_orders_order_status_check check (order_status in (''Leads / Tanya-tanya'', ''Confirmed Order / Jadwal Terkunci'', ''Acara Selesai''))';
  execute 'alter table public.leads_orders add constraint leads_orders_payment_status_check check (payment_status in (''Belum DP'', ''DP 50%'', ''Lunas''))';
  execute 'alter table public.leads_orders add constraint leads_orders_rating_check check (rating is null or (rating >= 1 and rating <= 5))';
  execute 'alter table public.leads_orders add constraint leads_orders_testimonial_status_check check (testimonial_status in (''Menunggu Validasi'', ''Disetujui'', ''Simpan Internal''))';
end $$;

create index if not exists idx_leads_orders_event_date
  on public.leads_orders (event_date);

create index if not exists idx_leads_orders_testimonial_status
  on public.leads_orders (testimonial_status);

create index if not exists idx_leads_orders_whatsapp
  on public.leads_orders (whatsapp_number);

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.gallery_media enable row level security;
alter table public.leads_orders enable row level security;

drop policy if exists "Public can read gallery_media" on public.gallery_media;
create policy "Public can read gallery_media"
  on public.gallery_media
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admin manages gallery_media" on public.gallery_media;
create policy "Authenticated admin manages gallery_media"
  on public.gallery_media
  for all
  to authenticated
  using (true)
  with check (true);

grant select, insert, update on public.leads_orders to anon, authenticated;

drop policy if exists "Public can read approved testimonials or lookup order" on public.leads_orders;
create policy "Public can read approved testimonials or lookup order"
  on public.leads_orders
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can insert standalone testimonial" on public.leads_orders;
create policy "Public can insert standalone testimonial"
  on public.leads_orders
  for insert
  to anon, authenticated
  with check (
    testimonial_status = 'Menunggu Validasi'
    and testimonial_text is not null
  );

drop policy if exists "Public can submit client testimonial" on public.leads_orders;
create policy "Public can submit client testimonial"
  on public.leads_orders
  for update
  to anon, authenticated
  using (true)
  with check (testimonial_status = 'Menunggu Validasi');

drop policy if exists "Authenticated admin full access leads_orders" on public.leads_orders;
create policy "Authenticated admin full access leads_orders"
  on public.leads_orders
  for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- 3B. TABEL: customer_complaints (Pengaduan & Komplain Pelanggan)
-- ============================================================================
create table if not exists public.customer_complaints (
  id uuid primary key default gen_random_uuid(),
  order_id text not null default '',
  customer_name text not null default '',
  whatsapp_number text not null default '',
  complaint_category text not null check (
    complaint_category in ('Warna/Konsep', 'Bunga/Properti', 'Keterlambatan', 'Pelayanan Tim')
  ),
  description text not null,
  evidence_image_url text not null default '',
  status text not null default 'Baru' check (
    status in ('Baru', 'Sedang Diproses', 'Selesai')
  ),
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_complaints_status
  on public.customer_complaints (status);

create index if not exists idx_customer_complaints_created_at
  on public.customer_complaints (created_at desc);

alter table public.customer_complaints enable row level security;

grant select, insert, update, delete on public.customer_complaints to anon, authenticated;

drop policy if exists "Public can submit customer complaint" on public.customer_complaints;
create policy "Public can submit customer complaint"
  on public.customer_complaints
  for insert
  to anon, authenticated
  with check (status = 'Baru');

drop policy if exists "Authenticated admin full access customer_complaints" on public.customer_complaints;
create policy "Authenticated admin full access customer_complaints"
  on public.customer_complaints
  for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================================
-- 4. SUPABASE STORAGE BUCKET: 'gallery' & 'complaints' (Publik)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('complaints', 'complaints', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access gallery bucket" on storage.objects;
create policy "Public read access gallery bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "Authenticated admin upload gallery bucket" on storage.objects;
create policy "Authenticated admin upload gallery bucket"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'gallery');

drop policy if exists "Authenticated admin delete gallery bucket" on storage.objects;
create policy "Authenticated admin delete gallery bucket"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'gallery');

drop policy if exists "Public read access complaints bucket" on storage.objects;
create policy "Public read access complaints bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'complaints');

drop policy if exists "Public upload evidence complaints bucket" on storage.objects;
create policy "Public upload evidence complaints bucket"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'complaints');

drop policy if exists "Authenticated admin delete complaints bucket" on storage.objects;
create policy "Authenticated admin delete complaints bucket"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'complaints');

-- ============================================================================
-- 5. REALTIME PUBLICATION (Pembaruan live ke Website & CRM)
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'gallery_media'
  ) then
    alter publication supabase_realtime add table public.gallery_media;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'leads_orders'
  ) then
    alter publication supabase_realtime add table public.leads_orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'customer_complaints'
  ) then
    alter publication supabase_realtime add table public.customer_complaints;
  end if;
end $$;
