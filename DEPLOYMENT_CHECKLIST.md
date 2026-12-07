# LEARNVERSE Production Deployment Guide & Checklist

## 1. Create a GitHub Repository & Push Code
1. Sign in at [github.com](https://github.com/) and click **New repository**.
2. Name it `learnverse` (keep it **Public** or **Private**—never commit `.env` or `server/.env`).
3. Do **not** initialize with a README/gitignore on GitHub (this project already has them).
4. In `c:\Users\npava\OneDrive\Desktop\learning 3d`, link and push your local `main` branch:
   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/learnverse.git
   git push -u origin main
   ```

## 2. Connect Repository to Cloudflare Pages
1. Log in to [dash.cloudflare.com](https://dash.cloudflare.com/).
2. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Authorize GitHub and select your `learnverse` repository.
4. Configure the Vite build settings:
   - **Production branch:** `main`
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

## 3. Configure Environment Variables Securely
In **Cloudflare Pages** → **Settings** → **Environment variables** (for both **Production** and **Preview**):
- `NODE_VERSION` = `22` (or `24`)
- `VITE_SUPABASE_URL` = your Supabase Project URL *(optional until Supabase is connected)*
- `VITE_SUPABASE_ANON_KEY` = your Supabase **anon / public** key *(never `service_role`!)*
- `VITE_AI_API_BASE_URL` = your deployed backend AI URL *(optional; e.g., `https://your-ai-api.onrender.com` — never `localhost` in production)*

**Security Rules:**
- **Never** add `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or database passwords to Cloudflare Pages frontend `VITE_*` variables—anything starting with `VITE_` is embedded into public browser JavaScript.
- Keep `GEMINI_API_KEY` exclusively on your backend server (`server/.env` or your backend host's secret environment variables) and set `ALLOWED_ORIGIN` on the backend to your live `https://your-app.pages.dev` URL.

## 4. Update Supabase Auth Redirect URLs (When Using Supabase)
1. In Supabase Dashboard → **Authentication** → **URL Configuration**:
   - Set **Site URL** to `https://your-app.pages.dev`
   - Add `https://your-app.pages.dev/**` and `https://*.your-app.pages.dev/**` to **Redirect URLs**.

## 5. Final Pre- & Post-Deployment Checklist
- [ ] `npm run lint` passes with 0 errors and 0 warnings
- [ ] `npm run build` produces `dist/` cleanly
- [ ] `.env`, `.env.local`, `server/.env`, `node_modules/`, and `dist/` are excluded from Git
- [ ] No `localhost` URLs are configured in production `VITE_*` variables
- [ ] No `service_role` keys, `GEMINI_API_KEY`, or student records committed to GitHub
- [ ] Live `https://*.pages.dev` site opens cleanly on desktop & mobile with 0 console errors
- [ ] Auth, 3D Concept Explorer, PDF Upload, Virtual Learning Challenges, and Learning Intelligence work on the live URL
