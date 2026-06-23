-- ============================================================
-- SKEMA REKAM MEDIS ANAK
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- ============================================================

-- Aktifkan extension untuk UUID
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. PATIENTS — data master pasien anak
-- ============================================================
create table patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  birth_date date not null,
  gender text not null check (gender in ('laki-laki', 'perempuan')),
  parent_name text not null,
  parent_phone text,
  address text,
  notes text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column patients.created_by is 'Dokter pemilik data, dipakai untuk RLS.';

-- ============================================================
-- 2. VISITS — satu baris per kedatangan pasien
-- ============================================================
create table visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  visit_date timestamptz not null default now(),
  status text not null default 'berjalan' check (status in ('berjalan', 'selesai')),
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. ANAMNESIS — satu baris per visit
-- ============================================================
create table anamnesis (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null unique references visits(id) on delete cascade,
  chief_complaint text not null,
  history_of_illness text,
  past_medical_history text,
  birth_history text,
  immunization_history text,
  family_history text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 4. PHYSICAL_EXAM — satu baris per visit
-- ============================================================
create table physical_exam (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null unique references visits(id) on delete cascade,
  weight_kg numeric(5,2),
  height_cm numeric(5,2),
  head_circumference_cm numeric(5,2),
  vitals jsonb not null default '{}',
  general_appearance text,
  systemic_exam text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column physical_exam.vitals is 'Tanda vital fleksibel, contoh: {"nadi": 100, "suhu": 37.2, "napas": 24, "spo2": 98}';

-- ============================================================
-- 5. SUPPORTING_EXAM — banyak baris per visit (upload file)
-- ============================================================
create table supporting_exam (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id) on delete cascade,
  exam_type text not null,
  description text,
  file_url text not null,
  file_name text not null,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

comment on column supporting_exam.exam_type is 'Contoh: rontgen, lab darah, USG, dll. Bebas teks agar fleksibel.';
comment on column supporting_exam.file_url is 'Path file di Supabase Storage bucket supporting-exam-files.';

-- ============================================================
-- 6. MANAGEMENT_PLAN — satu baris per visit (Penatalaksanaan)
-- ============================================================
create table management_plan (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null unique references visits(id) on delete cascade,
  diagnosis text,
  treatment_notes text not null,
  medications text,
  follow_up_plan text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 7. CPPT_NOTES — banyak baris per visit (SOAP, perkembangan harian)
-- ============================================================
create table cppt_notes (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id) on delete cascade,
  subjective text,
  objective text,
  assessment text,
  planning text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

-- ============================================================
-- INDEX — penting untuk performa saat data sudah ribuan
-- ============================================================
create index idx_visits_patient_id on visits(patient_id);
create index idx_visits_visit_date on visits(visit_date desc);
create index idx_supporting_exam_visit_id on supporting_exam(visit_id);
create index idx_cppt_notes_visit_id on cppt_notes(visit_id);
create index idx_patients_full_name on patients using gin (full_name gin_trgm_ops);

-- Extension untuk pencarian nama pasien yang lebih fleksibel (mirip "LIKE %x%" tapi cepat)
create extension if not exists "pg_trgm";

-- ============================================================
-- TRIGGER — auto update kolom updated_at
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_patients_updated_at before update on patients
  for each row execute function set_updated_at();
create trigger trg_visits_updated_at before update on visits
  for each row execute function set_updated_at();
create trigger trg_anamnesis_updated_at before update on anamnesis
  for each row execute function set_updated_at();
create trigger trg_physical_exam_updated_at before update on physical_exam
  for each row execute function set_updated_at();
create trigger trg_management_plan_updated_at before update on management_plan
  for each row execute function set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY — wajib aktif walau saat ini single-user
-- Supaya kalau nanti tambah dokter lain, data otomatis terisolasi
-- per dokter tanpa perlu ubah query aplikasi sama sekali.
-- ============================================================
alter table patients enable row level security;
alter table visits enable row level security;
alter table anamnesis enable row level security;
alter table physical_exam enable row level security;
alter table supporting_exam enable row level security;
alter table management_plan enable row level security;
alter table cppt_notes enable row level security;

-- Policy: dokter hanya bisa lihat & ubah data yang dia buat sendiri
create policy "Dokter kelola pasiennya sendiri" on patients
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola kunjungan pasiennya sendiri" on visits
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola anamnesis miliknya" on anamnesis
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola pemeriksaan fisik miliknya" on physical_exam
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola pemeriksaan penunjang miliknya" on supporting_exam
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola penatalaksanaan miliknya" on management_plan
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create policy "Dokter kelola CPPT miliknya" on cppt_notes
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

-- ============================================================
-- STORAGE BUCKET — untuk file pemeriksaan penunjang (gambar/PDF)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('supporting-exam-files', 'supporting-exam-files', false)
on conflict (id) do nothing;

create policy "Dokter upload file miliknya sendiri"
  on storage.objects for insert
  with check (
    bucket_id = 'supporting-exam-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Dokter lihat file miliknya sendiri"
  on storage.objects for select
  using (
    bucket_id = 'supporting-exam-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Dokter hapus file miliknya sendiri"
  on storage.objects for delete
  using (
    bucket_id = 'supporting-exam-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
