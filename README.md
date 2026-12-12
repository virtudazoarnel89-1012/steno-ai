# STENO AI – Personal College Study Companion

**Learn Smarter. Write Faster. Achieve More.**

STENO AI is a study app for Filipino college students taking the **Bachelor of Science in Office Administration (BSOA), major in Stenography**. It includes:

- a curriculum for Years 1–4,
- a Stenography Learning Center with 20 lessons,
- a downloadable PDF library,
- an exam generator with auto-scoring,
- a stenography practice lab (dictation, typing, recognition),
- an AI professor named **STENO**,
- a study planner and an admin dashboard.

> **Curriculum notice.** The built-in subjects are a **provisional learning framework** modeled on common BSOA programs. They are **not** an official CHED or school curriculum. Students can upload their school's official curriculum and syllabus, and administrators can publish the official versions.

## Quick start (demo mode, about 2 minutes)

Requirements: Node.js 20+.

```bash
npm install
npm run dev          # open the URL shown (usually http://localhost:5173)
```

With no Supabase keys, the app runs in **demo mode**:

- Any email signs you in, and data is stored in your browser.
- The first account is an administrator, so you can try the admin dashboard.
- STENO answers from built-in study notes (the AI-disabled fallback).

## Full setup: secure accounts and the Claude-powered professor

1. Create a Supabase project, then copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Apply the database schema and deploy the AI function (Supabase CLI):
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push                                    # tables, row-level security, storage buckets
   npx supabase secrets set ANTHROPIC_API_KEY=<your key>   # server-side only, never in .env
   npx supabase functions deploy steno-professor
   ```
   Optional secrets:
   - `STENO_DAILY_LIMIT`: AI requests per student per day (default 150).
   - `ALLOWED_ORIGIN`: your site URL, for CORS.
3. Sign up in the app, then make yourself an administrator in the Supabase SQL editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@school.edu.ph';
   ```
4. Build and deploy the frontend:
   - Run `npm run build` and upload `dist/` to Netlify, Vercel or any static host.
   - `public/_redirects` handles SPA routes on Netlify. On Vercel, add a rewrite to `/index.html`.

Get an Anthropic API key from the Claude Console (console.anthropic.com).

The key is stored only as a Supabase secret and used by the Edge Function. **It is never shipped to the browser.** If the key is missing, the function is unreachable or the daily limit is reached, STENO automatically falls back to offline study-notes mode.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Unit tests (scoring, exam assembly, grading, planner, curriculum parser, every library PDF) |
| `npm run build` | Type-check and production build |
| `npm run lint` | Oxlint |

## Documentation

- [docs/PHASES.md](docs/PHASES.md): the 8 development phases, each with its features, files, installation and testing procedure.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): architecture, database schema, security model, AI design and content accuracy rules.

## Content and integrity rules built into the app

- **Gregg and Pitman are always kept separate.** Lessons, diagrams and drills are labeled by system. Only well-established strokes are drawn; everything else is described in words with advice to check the class's textbook edition.
- **Original materials.** The library PDFs are original summaries that cite recommended textbooks. They do not reproduce copyrighted books.
- **Generated exams are practice only.** They are never presented as actual or guaranteed exam questions.
- **Rubric scores are provisional.** Essays and practical items are scored by rubric and marked provisional; students can ask STENO AI or their instructor for a review.
