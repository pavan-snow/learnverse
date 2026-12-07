# LEARNVERSE Supabase Setup Guide (Beginner-Friendly)

Follow these steps to connect LEARNVERSE to a real Supabase project with Authentication, PostgreSQL tables, and Row Level Security (RLS).

## 1. Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com/) and sign in.
2. Click **New Project**, choose your organization, name it `learnverse`, set a strong database password (keep it safe—never paste it into frontend files), and pick the region closest to you.

## 2. Create the Database Tables & Security Policies
1. In your Supabase project sidebar, open **SQL Editor** → **New query**.
2. Copy the entire contents of `supabase/schema.sql` and click **Run**.
3. This creates all 9 tables (`student_profiles`, `learning_materials`, `learning_summaries`, `quizzes`, `quiz_questions`, `quiz_attempts`, `student_progress`, `achievements`, `learning_activity`), enables Row Level Security (RLS) so students only see their own private data, sets up the signup trigger, and seeds the 4 sample quizzes.

## 3. Copy Your Public Project Keys (Never the `service_role` Key!)
1. Go to **Project Settings** → **API**.
2. Copy:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon / public** key (`eyJ...` or `sb_publishable_...`)
3. **Security rule:** Never put `service_role` keys or database passwords in `.env.local` or frontend React files. Secret keys belong strictly on a backend server or Supabase Edge Functions.

## 4. Add Keys to `.env.local`
1. In the project root (`learning 3d/`), copy `.env.example` to `.env.local`.
2. Fill in:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```
3. Notice `.gitignore` ignores `.env.local` automatically so your project credentials stay out of Git.

## 5. Configure Authentication Redirects
1. In Supabase Dashboard, go to **Authentication** → **URL Configuration**.
2. Set **Site URL** to `http://localhost:5173`.
3. Under **Authentication** → **Providers** → **Email**, keep Email enabled. (During local testing, you can optionally disable **Confirm email** if you want instant sign-in after registration.)

## 6. Restart the Vite Dev Server
Run `npm run dev` (or restart it if already running) so Vite loads `.env.local`. LEARNVERSE will automatically switch from **Development Auth Mode** to **Supabase Verified** mode!
