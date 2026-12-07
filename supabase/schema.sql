-- ============================================================================
-- LEARNVERSE Supabase Database Schema, Row Level Security (RLS) & Seed Script
-- ============================================================================
-- Run this entire script inside your Supabase Dashboard -> SQL Editor -> New Query.
-- Safe to run multiple times (idempotent).

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. student_profiles
-- ----------------------------------------------------------------------------
create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  academic_track text not null default 'AI & Spatial Computing Track',
  level_title text not null default 'Level 1 · Initiate',
  daily_goal_minutes integer not null default 60 check (daily_goal_minutes between 10 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. learning_materials (Uploaded PDF metadata + extracted text)
-- ----------------------------------------------------------------------------
create table if not exists public.learning_materials (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_size_bytes integer not null default 0,
  page_count integer not null default 1,
  word_count integer not null default 0,
  extracted_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_materials_student
  on public.learning_materials (student_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 3. learning_summaries (Structured study output linked to learning_materials)
-- ----------------------------------------------------------------------------
create table if not exists public.learning_summaries (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  material_id uuid references public.learning_materials(id) on delete cascade,
  is_sample_preview boolean not null default true,
  summary_points jsonb not null default '[]'::jsonb,
  important_topics jsonb not null default '[]'::jsonb,
  simple_explanation text not null default '',
  practice_questions jsonb not null default '[]'::jsonb,
  flashcards jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_summaries_student
  on public.learning_summaries (student_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 4. quizzes (Shared challenge catalog — read-only to authenticated students)
-- ----------------------------------------------------------------------------
create table if not exists public.quizzes (
  id text primary key,
  title text not null,
  category text not null,
  difficulty text not null,
  duration_label text not null,
  description text not null,
  completion_bonus integer not null default 50,
  pass_threshold integer not null default 50,
  unlock_lesson_id text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. quiz_questions (Multiple-choice questions belonging to quizzes)
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_questions (
  id text primary key,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  prompt text not null,
  options jsonb not null,
  correct_index integer not null,
  points integer not null default 30,
  explanation text not null,
  sort_order integer not null default 0
);

create index if not exists idx_quiz_questions_quiz
  on public.quiz_questions (quiz_id, sort_order asc);

-- ----------------------------------------------------------------------------
-- 6. quiz_attempts (Private student quiz submissions and scores)
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  challenge_title text not null,
  category text not null,
  correct_count integer not null,
  total_questions integer not null,
  accuracy integer not null check (accuracy between 0 and 100),
  passed boolean not null default false,
  question_points integer not null default 0,
  bonus_points integer not null default 0,
  points_earned integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_student
  on public.quiz_attempts (student_id, completed_at desc);

-- ----------------------------------------------------------------------------
-- 7. student_progress (Private student aggregate points, level & unlocked lessons)
-- ----------------------------------------------------------------------------
create table if not exists public.student_progress (
  student_id uuid primary key references auth.users(id) on delete cascade,
  total_points integer not null default 0,
  current_level integer not null default 1,
  level_title text not null default 'Initiate',
  unlocked_lesson_ids jsonb not null default '[]'::jsonb,
  completed_challenge_ids jsonb not null default '[]'::jsonb,
  tracked_minutes_today integer not null default 0,
  streak_days integer not null default 1,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. achievements (Private student unlocked badges)
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  badge_title text not null,
  unlocked_at timestamptz not null default now(),
  unique (student_id, badge_id)
);

create index if not exists idx_achievements_student
  on public.achievements (student_id, unlocked_at desc);

-- ----------------------------------------------------------------------------
-- 9. learning_activity (Private student timeline across LEARNVERSE modules)
-- ----------------------------------------------------------------------------
create table if not exists public.learning_activity (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null,
  title text not null,
  module_name text not null,
  target_view text not null,
  points_delta integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_activity_student
  on public.learning_activity (student_id, created_at desc);

-- ============================================================================
-- Automatic Student Profile & Progress Bootstrap on Signup
-- ============================================================================
create or replace function public.handle_new_student()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  resolved_name text;
begin
  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'Student'), '@', 1)
  );

  insert into public.student_profiles (id, full_name, email)
  values (new.id, resolved_name, coalesce(new.email, ''))
  on conflict (id) do nothing;

  insert into public.student_progress (student_id)
  values (new.id)
  on conflict (student_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_learnverse on auth.users;
create trigger on_auth_user_created_learnverse
  after insert on auth.users
  for each row execute function public.handle_new_student();

-- ============================================================================
-- Row Level Security (RLS) Policies
-- Ensures students can ONLY read and write their own private records.
-- ============================================================================

alter table public.student_profiles enable row level security;
alter table public.learning_materials enable row level security;
alter table public.learning_summaries enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.student_progress enable row level security;
alter table public.achievements enable row level security;
alter table public.learning_activity enable row level security;

-- student_profiles (owner = auth.uid() = id)
drop policy if exists "Students read own profile" on public.student_profiles;
create policy "Students read own profile"
  on public.student_profiles for select
  using (auth.uid() = id);

drop policy if exists "Students insert own profile" on public.student_profiles;
create policy "Students insert own profile"
  on public.student_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Students update own profile" on public.student_profiles;
create policy "Students update own profile"
  on public.student_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- learning_materials (owner = auth.uid() = student_id)
drop policy if exists "Students manage own learning materials" on public.learning_materials;
create policy "Students manage own learning materials"
  on public.learning_materials for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- learning_summaries (owner = auth.uid() = student_id)
drop policy if exists "Students manage own learning summaries" on public.learning_summaries;
create policy "Students manage own learning summaries"
  on public.learning_summaries for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- quizzes & quiz_questions (read-only catalog for signed-in students)
drop policy if exists "Authenticated students read quizzes" on public.quizzes;
create policy "Authenticated students read quizzes"
  on public.quizzes for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated students read quiz questions" on public.quiz_questions;
create policy "Authenticated students read quiz questions"
  on public.quiz_questions for select
  using (auth.role() = 'authenticated');

-- quiz_attempts (owner = auth.uid() = student_id)
drop policy if exists "Students manage own quiz attempts" on public.quiz_attempts;
create policy "Students manage own quiz attempts"
  on public.quiz_attempts for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- student_progress (owner = auth.uid() = student_id)
drop policy if exists "Students manage own progress" on public.student_progress;
create policy "Students manage own progress"
  on public.student_progress for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- achievements (owner = auth.uid() = student_id)
drop policy if exists "Students manage own achievements" on public.achievements;
create policy "Students manage own achievements"
  on public.achievements for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- learning_activity (owner = auth.uid() = student_id)
drop policy if exists "Students manage own learning activity" on public.learning_activity;
create policy "Students manage own learning activity"
  on public.learning_activity for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- ============================================================================
-- Seed Quizzes & Sample Questions (matches src/data/challengesData.js)
-- ============================================================================
insert into public.quizzes (id, title, category, difficulty, duration_label, description, completion_bonus, pass_threshold, unlock_lesson_id)
values
  ('science-bioenergetics', 'Cellular Bioenergetics & DNA Sprint', 'Science', 'Foundations', '5 min', 'Test your grasp of cellular respiration, ATP synthase mechanics, and molecular genetics.', 50, 50, 'lesson-atp-3d'),
  ('math-linear-probability', 'Linear Algebra & Probability Arena', 'Mathematics', 'Intermediate', '6 min', 'Challenge your intuition on vectors, eigenvectors, matrix scaling, and conditional probability.', 60, 50, 'lesson-eigen-3d'),
  ('physics-fields-quantum', 'Electromagnetism & Orbital Physics', 'Physics', 'Intermediate', '6 min', 'Master magnetic flux, solenoid fields, Lorentz deflection, and planetary orbital mechanics.', 65, 50, 'lesson-lorentz-3d'),
  ('cs-algorithms-ai', 'Algorithms & Neural Architectures', 'Computer Science', 'Advanced', '7 min', 'Evaluate your mastery of time complexity, backpropagation, residual connections, and Transformers.', 75, 50, 'lesson-attention-ai')
on conflict (id) do nothing;

insert into public.quiz_questions (id, quiz_id, prompt, options, correct_index, points, explanation, sort_order)
values
  ('sci-q1', 'science-bioenergetics', 'What directly powers the mechanical rotation of the ATP synthase F0 rotor in mitochondria?', '["Direct glucose combustion inside the cytosol","A transmembrane proton (H⁺) electrochemical gradient","Oxygen binding to ribosomal RNA","Sodium-potassium channel depolarization"]'::jsonb, 1, 30, 'Protons flowing down their electrochemical gradient through the F0 channel drive rotation of the c-ring, catalyzing ATP synthesis.', 1),
  ('sci-q2', 'science-bioenergetics', 'During DNA replication, which enzyme synthesizes the new complementary DNA strand by adding nucleotides?', '["DNA polymerase","ATP synthase","RNA helicase","Catalase"]'::jsonb, 0, 30, 'DNA polymerase reads the template strand and catalyzes phosphodiester bond formation in the 5′ to 3′ direction.', 2),
  ('sci-q3', 'science-bioenergetics', 'Why is carbon able to form stable tetrahedral molecules such as methane (CH₄) and complex biomolecules?', '["It has zero valence electrons in its outer shell","It forms four strong covalent bonds via sp³ hybridization","It only forms ionic lattices at room temperature","It loses all protons during covalent bonding"]'::jsonb, 1, 30, 'Carbon possesses four valence electrons, allowing it to form four stable covalent bonds in diverse 3D geometries.', 3),
  ('sci-q4', 'science-bioenergetics', 'Which organelle serves as the primary site of aerobic ATP production in eukaryotic cells?', '["Golgi apparatus","Lysosome","Mitochondrion","Smooth endoplasmic reticulum"]'::jsonb, 2, 30, 'Mitochondria host the citric acid cycle and oxidative phosphorylation across their folded inner cristae.', 4),

  ('math-q1', 'math-linear-probability', 'If v is an eigenvector of matrix A with eigenvalue λ, what does multiplying A · v produce?', '["A vector orthogonal to v","The zero vector for every nonzero λ","A scaled copy λ · v pointing along the same line","The transpose of matrix A"]'::jsonb, 2, 35, 'Eigenvectors preserve their span under linear transformation A, changing only in magnitude (or sign) by factor λ.', 1),
  ('math-q2', 'math-linear-probability', 'What is the dot product of two perpendicular nonzero vectors in 3D space?', '["0","1","-1","Equal to the sum of their lengths"]'::jsonb, 0, 35, 'Because a · b = |a||b|cos(θ) and cos(90°) = 0, orthogonal vectors always have a dot product of zero.', 2),
  ('math-q3', 'math-linear-probability', 'When rolling two fair six-sided dice, what is the probability of rolling a sum of 7?', '["1/12","1/6","1/9","5/36"]'::jsonb, 1, 35, 'There are 6 favorable outcomes out of 36 total pairs ((1,6), (2,5), (3,4), (4,3), (5,2), (6,1)), which simplifies to 6/36 = 1/6.', 3),
  ('math-q4', 'math-linear-probability', 'What does the determinant of a 3×3 transformation matrix represent geometrically?', '["The number of rows in the matrix","The signed volume scaling factor of the transformation","The average value of the diagonal entries","The angle between the x and y axes only"]'::jsonb, 1, 35, 'The determinant measures how a linear transformation scales oriented volume (or area in 2D); zero determinant collapses space to a lower dimension.', 4),

  ('phy-q1', 'physics-fields-quantum', 'Inserting a soft ferromagnetic iron core inside a current-carrying copper solenoid primarily does what?', '["Eliminates the magnetic field completely","Amplifies and concentrates the axial magnetic flux density","Converts alternating current into gravitational waves","Decreases turn density in the copper windings"]'::jsonb, 1, 35, 'Ferromagnetic domains align with the coil’s field, dramatically boosting magnetic permeability and flux concentration.', 1),
  ('phy-q2', 'physics-fields-quantum', 'Which force equation governs the deflection of a moving electric charge q inside a magnetic field B?', '["F = m · g","F = q(v × B)","F = -k · x","F = P · A"]'::jsonb, 1, 35, 'The magnetic Lorentz force acts perpendicular to both velocity v and magnetic field B, curving the particle’s trajectory.', 2),
  ('phy-q3', 'physics-fields-quantum', 'Why do Saturn’s rings stay spread in thin concentric bands rather than coalescing into one moon?', '["Saturn has no gravitational pull on ice particles","Tidal forces inside the Roche limit pull icy fragments apart","Solar wind pushes all rocks into a single sphere","Magnetic fields freeze every ring stationary"]'::jsonb, 1, 35, 'Within a planet’s Roche limit, differential tidal gravity exceeds a loose body’s self-gravity, keeping debris dispersed in rings.', 3),
  ('phy-q4', 'physics-fields-quantum', 'What happens to the magnetic poles of a solenoid if you reverse the direction of electric current?', '["The North and South magnetic poles swap immediately","Both ends become North poles","The field vanishes permanently","Only the core temperature changes"]'::jsonb, 0, 35, 'By the right-hand grip rule, reversing current direction reverses the direction of magnetic flux and swaps the poles.', 4),

  ('cs-q1', 'cs-algorithms-ai', 'In Transformer scaled dot-product attention, why are Query-Key scores divided by √d_k before softmax?', '["To double the model parameter count","To prevent large dot products from pushing softmax into tiny-gradient saturation","To sort tokens alphabetically","To remove positional encodings"]'::jsonb, 1, 40, 'Scaling by 1/√d_k keeps score variance near 1 so softmax stays responsive with healthy gradients during training.', 1),
  ('cs-q2', 'cs-algorithms-ai', 'What is the worst-case time complexity of binary search on a sorted array of n elements?', '["O(n²)","O(n)","O(log n)","O(1)"]'::jsonb, 2, 40, 'Each comparison halves the remaining search interval, completing in at most ⌈log₂(n)⌉ steps.', 2),
  ('cs-q3', 'cs-algorithms-ai', 'How do residual skip connections (x + F(x)) improve deep neural network training?', '["They provide an unobstructed gradient highway backward through deep layers","They delete all activation functions from the model","They eliminate the need for training data","They restrict networks to a single layer"]'::jsonb, 0, 40, 'Identity skip paths allow gradients to flow directly across layers, mitigating vanishing gradients in very deep architectures.', 3),
  ('cs-q4', 'cs-algorithms-ai', 'Why should AI provider API keys never be placed inside frontend React or Vite code?', '["Vite cannot bundle string literals","Browser code is publicly inspectable, so keys must stay on a secure backend server","React components reject HTTPS requests","API keys slow down CSS animations"]'::jsonb, 1, 40, 'Anything shipped to the client browser can be viewed by users; sensitive API keys belong strictly on the backend.', 4)
on conflict (id) do nothing;
