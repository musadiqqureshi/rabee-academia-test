-- ============================================================
-- Rabee Academia — LMS Tables (Stage 3)
-- Run in Supabase SQL Editor after initial schema
-- ============================================================

-- 1. STUDY MATERIALS
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  title text not null,
  description text,
  file_url text,
  file_type text check (file_type in ('pdf', 'video', 'link', 'document', 'other')),
  uploaded_by uuid references public.profiles(id),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 2. ASSIGNMENTS
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  teacher_id uuid not null references public.profiles(id),
  title text not null,
  description text,
  due_date timestamptz,
  total_marks numeric(5,2),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 3. ASSIGNMENT SUBMISSIONS
create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id),
  submission_url text,
  notes text,
  marks numeric(5,2),
  feedback text,
  status text not null default 'submitted' check (status in ('submitted', 'graded', 'resubmitted')),
  submitted_at timestamptz default now(),
  graded_at timestamptz,
  unique(assignment_id, student_id)
);

-- 4. QUIZZES
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  teacher_id uuid not null references public.profiles(id),
  title text not null,
  description text,
  time_limit_minutes int,
  total_marks numeric(5,2),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 5. QUIZ QUESTIONS
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_text text not null,
  question_type text not null default 'mcq' check (question_type in ('mcq', 'true_false', 'short_answer')),
  options jsonb,
  correct_answer text,
  marks numeric(5,2) default 1,
  sort_order int default 0
);

-- 6. QUIZ ATTEMPTS
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id),
  student_id uuid not null references public.profiles(id),
  answers jsonb,
  score numeric(5,2),
  total_marks numeric(5,2),
  started_at timestamptz default now(),
  completed_at timestamptz,
  unique(quiz_id, student_id)
);

-- ============================================================
-- RLS POLICIES
-- ============================================================
alter table public.study_materials enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;

-- Study materials: everyone can read, admins/teachers manage
create policy "Anyone can read study materials"
  on public.study_materials for select
  using (true);
create policy "Admins and teachers can manage study materials"
  on public.study_materials for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'teacher')));

-- Assignments: students see assigned, teachers see own, admins see all
create policy "Students can read assignments for enrolled subjects"
  on public.assignments for select
  using (
    exists (
      select 1 from public.enrollments
      where student_id = auth.uid()
      and subject_id = assignments.subject_id
      and status = 'approved'
    )
  );
create policy "Teachers can manage own assignments"
  on public.assignments for all
  using (teacher_id = auth.uid());
create policy "Admins can manage all assignments"
  on public.assignments for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Submissions: students see own, teachers see for their assignments
create policy "Students can manage own submissions"
  on public.assignment_submissions for all
  using (student_id = auth.uid());
create policy "Teachers can read submissions for their assignments"
  on public.assignment_submissions for select
  using (
    exists (
      select 1 from public.assignments
      where id = assignment_submissions.assignment_id
      and teacher_id = auth.uid()
    )
  );
create policy "Admins can read all submissions"
  on public.assignment_submissions for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Quizzes: read access based on enrollment
create policy "Students can read quizzes for enrolled subjects"
  on public.quizzes for select
  using (
    exists (
      select 1 from public.enrollments
      where student_id = auth.uid()
      and subject_id = quizzes.subject_id
      and status = 'approved'
    )
  );
create policy "Teachers can manage own quizzes"
  on public.quizzes for all
  using (teacher_id = auth.uid());

-- Quiz questions: read accessible with quiz
create policy "Anyone with quiz access can read questions"
  on public.quiz_questions for select
  using (true);
create policy "Teachers can manage questions"
  on public.quiz_questions for all
  using (exists (select 1 from public.quizzes where id = quiz_questions.quiz_id and teacher_id = auth.uid()));

-- Quiz attempts: students see own
create policy "Students can manage own attempts"
  on public.quiz_attempts for all
  using (student_id = auth.uid());
create policy "Teachers can read attempts for their quizzes"
  on public.quiz_attempts for select
  using (
    exists (select 1 from public.quizzes where id = quiz_attempts.quiz_id and teacher_id = auth.uid())
  );
