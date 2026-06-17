-- ============================================================
-- Rabee Academia — Initial Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('admin', 'teacher', 'student')),
  phone text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. EDUCATION LEVELS
create table if not exists public.education_levels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz default now()
);

-- 3. SUBJECTS
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  education_level_id uuid references public.education_levels(id),
  fee numeric(10,2) not null default 0,
  weekend_fee numeric(10,2),
  icon text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 4. ENROLLMENTS
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id),
  subject_id uuid not null references public.subjects(id),
  class_type text not null check (class_type in ('regular', 'weekend')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'verified', 'refunded')),
  assigned_teacher_id uuid references public.profiles(id),
  enrolled_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. PAYMENTS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid references public.enrollments(id),
  student_id uuid not null references public.profiles(id),
  amount numeric(10,2) not null,
  payment_method text not null check (payment_method in ('assanpay', 'iban', 'bank_transfer')),
  transaction_id text,
  payment_proof_url text,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'verified')),
  paid_at timestamptz default now(),
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz default now()
);

-- 6. TEACHER ASSIGNMENTS
create table if not exists public.teacher_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id),
  subject_id uuid not null references public.subjects(id),
  budget numeric(10,2),
  created_at timestamptz default now(),
  unique(teacher_id, subject_id)
);

-- 7. CLASS SCHEDULES
create table if not exists public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  teacher_id uuid not null references public.profiles(id),
  class_type text not null check (class_type in ('regular', 'weekend')),
  day_of_week text,
  start_time time,
  end_time time,
  google_meet_link text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 8. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  title text not null,
  message text,
  type text,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- 9. ATTENDANCE
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.class_schedules(id),
  student_id uuid not null references public.profiles(id),
  date date not null,
  status text not null check (status in ('present', 'absent', 'late', 'excused')),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.education_levels enable row level security;
alter table public.subjects enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.teacher_assignments enable row level security;
alter table public.class_schedules enable row level security;
alter table public.notifications enable row level security;
alter table public.attendance enable row level security;

-- Profiles: users can read own, admins can read all
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);
create policy "Admins can read all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can insert profiles"
  on public.profiles for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can update profiles"
  on public.profiles for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Subjects: everyone can read
create policy "Anyone can read subjects"
  on public.subjects for select
  using (true);
create policy "Admins can manage subjects"
  on public.subjects for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Education levels: everyone can read
create policy "Anyone can read education levels"
  on public.education_levels for select
  using (true);
create policy "Admins can manage education levels"
  on public.education_levels for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Enrollments: students see own, admins see all, teachers see assigned
create policy "Students can read own enrollments"
  on public.enrollments for select
  using (student_id = auth.uid());
create policy "Admins can manage enrollments"
  on public.enrollments for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Teachers can read assigned enrollments"
  on public.enrollments for select
  using (assigned_teacher_id = auth.uid());

-- Payments: students see own, admins see all
create policy "Students can read own payments"
  on public.payments for select
  using (student_id = auth.uid());
create policy "Admins can manage payments"
  on public.payments for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Teacher assignments: teachers see own, admins see all
create policy "Teachers can read own assignments"
  on public.teacher_assignments for select
  using (teacher_id = auth.uid());
create policy "Admins can manage teacher assignments"
  on public.teacher_assignments for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Schedules: all authenticated can read
create policy "Authenticated users can read schedules"
  on public.class_schedules for select
  using (auth.role() = 'authenticated');
create policy "Admins can manage schedules"
  on public.class_schedules for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Notifications: users see own
create policy "Users can read own notifications"
  on public.notifications for select
  using (user_id = auth.uid());
create policy "Admins can create notifications"
  on public.notifications for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Attendance: teachers and admins can manage
create policy "Teachers and admins can manage attendance"
  on public.attendance for all
  using (exists (select 1 from public.profiles where id = auth.uid() where role in ('admin', 'teacher')));

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'User'),
    coalesce(new.raw_user_meta_data ->> 'role', 'student')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
