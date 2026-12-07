# LEARNVERSE — AI Spatial Education Platform

LEARNVERSE is a futuristic AI education platform built with **React**, **Vite**, **Three.js / React Three Fiber**, **PDF.js**, **Recharts**, **Supabase**, and an optional **Node.js AI backend** for Google Gemini.

## Core Modules

1. **Authentication & Student Profile** — Login, registration, password visibility toggle, form validation, and Supabase Auth / safe local dev mode.
2. **3D Concept Explorer** — Interactive Three.js + React Three Fiber scenes across Human Anatomy, Solar System, Physics, Chemistry, and Engineering.
3. **Upload-to-Learning AI** — Local PDF.js extraction, summaries, important topics, structured lessons, practice questions, flashcards, and AI Learning Tutor chat.
4. **Virtual Learning Challenges** — One-question-at-a-time quizzes, explanations, scoring, levels, badges, lesson unlocks, and quiz history.
5. **Learning Intelligence Dashboard** — Recharts analytics for lessons completed, quiz performance, learning time, improvement over time, and focus recommendations.

## Local Development

```bash
npm install
npm run dev
```

Optional secure AI backend (in a second terminal):

```bash
# Copy server/.env.example to server/.env and add GEMINI_API_KEY
npm run server
```

## Production Build & Cloudflare Pages Settings

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version environment variable:** `NODE_VERSION` = `22` (or `24`)

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) and [supabase/SETUP_GUIDE.md](./supabase/SETUP_GUIDE.md) for complete GitHub, Cloudflare Pages, and Supabase production setup steps.
