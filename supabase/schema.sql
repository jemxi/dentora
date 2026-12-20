-- Dentora · Supabase schema (Phase 2)
-- Run in the Supabase SQL editor or with `supabase db push`.

create extension if not exists btree_gist;

-- Enums ----------------------------------------------------------------------

create type public.user_role as enum ('patient', 'doctor');
create type public.appointment_status as enum ('pending', 'approved', 'done', 'cancelled', 'no_show');
create type public.clinic_status_value as enum ('in_clinic', 'out', 'on_leave');

-- Tables ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'patient',
  full_name text not null,
  phone text not null default '',
  email text not null unique,
  notes text,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  duration_min integer not null check (duration_min between 15 and 240),
  price_min integer not null check (price_min >= 0),
  price_max integer not null check (price_max >= price_min),
  active boolean not null default true
);

create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null check (end_time > start_time),
  slot_minutes integer not null check (slot_minutes between 5 and 120)
);

create table public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  reason text not null
);

create table public.clinic_status (
  id smallint primary key default 1 check (id = 1),
  status public.clinic_status_value not null default 'in_clinic',
  note text,
  updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  service_id uuid not null references public.services (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status public.appointment_status not null default 'pending',
  notes text,
  rescheduled_from timestamptz,
  created_at timestamptz not null default now(),
  -- Prevents double booking: two pending/approved appointments may not overlap.
  constraint appointments_no_overlap exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending', 'approved'))
);

create index appointments_patient_idx on public.appointments (patient_id, starts_at);
create index appointments_starts_idx on public.appointments (starts_at);

create table public.visit_notes (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments (id) on delete cascade,
  notes text not null,
  next_visit_suggestion text
);

-- Helpers --------------------------------------------------------------------

create or replace function public.is_doctor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'doctor');
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Lets patients see which times are taken without exposing other patients' data.
create or replace function public.get_busy_slots(range_start timestamptz, range_end timestamptz)
returns table (id uuid, starts_at timestamptz, ends_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.starts_at, a.ends_at
  from public.appointments a
  where a.status in ('pending', 'approved')
    and a.ends_at > range_start
    and a.starts_at < range_end;
$$;

-- Creates a patient profile whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, phone, email)
  values (
    new.id,
    'patient',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Patients may only create pending bookings and may only cancel or reschedule their own.
create or replace function public.guard_patient_appointment_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_doctor() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    return new;
  end if;
  if new.patient_id <> old.patient_id or new.service_id <> old.service_id then
    raise exception 'Patients cannot change the patient or service of an appointment';
  end if;
  if new.status not in ('pending', 'cancelled') then
    raise exception 'Patients can only cancel or reschedule appointments';
  end if;
  return new;
end;
$$;

create trigger appointments_patient_guard
  before insert or update on public.appointments
  for each row execute function public.guard_patient_appointment_changes();

-- Row Level Security ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.clinic_status enable row level security;
alter table public.appointments enable row level security;
alter table public.visit_notes enable row level security;

-- profiles
create policy "Users read own profile, doctors read all"
  on public.profiles for select
  using (id = auth.uid() or public.is_doctor());

create policy "Users update own profile, doctors update all"
  on public.profiles for update
  using (id = auth.uid() or public.is_doctor())
  with check (
    public.is_doctor()
    or (id = auth.uid() and role = public.current_user_role())
  );

-- services: public read, doctor write
create policy "Anyone can read services"
  on public.services for select
  using (true);

create policy "Doctors manage services"
  on public.services for all
  using (public.is_doctor())
  with check (public.is_doctor());

-- availability: public read, doctor write
create policy "Anyone can read availability rules"
  on public.availability_rules for select
  using (true);

create policy "Doctors manage availability rules"
  on public.availability_rules for all
  using (public.is_doctor())
  with check (public.is_doctor());

create policy "Anyone can read blocked dates"
  on public.blocked_dates for select
  using (true);

create policy "Doctors manage blocked dates"
  on public.blocked_dates for all
  using (public.is_doctor())
  with check (public.is_doctor());

-- clinic status: public read, doctor write
create policy "Anyone can read clinic status"
  on public.clinic_status for select
  using (true);

create policy "Doctors update clinic status"
  on public.clinic_status for update
  using (public.is_doctor())
  with check (public.is_doctor());

-- appointments: patients own rows, doctors everything
create policy "Patients read own appointments, doctors read all"
  on public.appointments for select
  using (patient_id = auth.uid() or public.is_doctor());

create policy "Patients book for themselves, doctors book for anyone"
  on public.appointments for insert
  with check (patient_id = auth.uid() or public.is_doctor());

create policy "Patients update own appointments, doctors update all"
  on public.appointments for update
  using (patient_id = auth.uid() or public.is_doctor())
  with check (patient_id = auth.uid() or public.is_doctor());

-- visit notes: patients read notes on their own visits, doctors manage all
create policy "Patients read own visit notes, doctors read all"
  on public.visit_notes for select
  using (
    public.is_doctor()
    or exists (
      select 1 from public.appointments a
      where a.id = appointment_id and a.patient_id = auth.uid()
    )
  );

create policy "Doctors manage visit notes"
  on public.visit_notes for all
  using (public.is_doctor())
  with check (public.is_doctor());

grant execute on function public.get_busy_slots(timestamptz, timestamptz) to anon, authenticated;

-- Seed data ------------------------------------------------------------------

insert into public.clinic_status (id, status) values (1, 'in_clinic');

insert into public.services (name, description, duration_min, price_min, price_max) values
  ('Check-up', 'Full oral exam with a personalized care plan.', 30, 500, 800),
  ('Cleaning', 'Scaling and polishing to remove plaque and stains.', 45, 1000, 2000),
  ('Filling', 'Tooth-colored composite restoration for cavities.', 60, 1500, 3500),
  ('Extraction', 'Gentle removal of damaged or impacted teeth.', 45, 1500, 5000),
  ('Braces Adjustment', 'Routine wire and bracket adjustment for orthodontic patients.', 30, 1500, 2500),
  ('Whitening', 'In-clinic whitening for a brighter, even smile.', 90, 8000, 15000),
  ('Consultation', 'Talk through concerns, treatment options and costs.', 30, 500, 500),
  ('Denture', 'Fitting and adjustment of partial or full dentures.', 60, 5000, 25000);

insert into public.availability_rules (weekday, start_time, end_time, slot_minutes) values
  (1, '09:00', '17:00', 30),
  (2, '09:00', '17:00', 30),
  (3, '09:00', '17:00', 30),
  (4, '09:00', '17:00', 30),
  (5, '09:00', '17:00', 30),
  (6, '09:00', '13:00', 30);

-- After creating the doctor's auth user, promote them:
-- update public.profiles set role = 'doctor', full_name = 'Dr. Alyssa Reyes' where email = 'alyssa.reyes@dentora.example';
