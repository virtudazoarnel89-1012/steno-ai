# Architecture

```
Browser (React 19 + TypeScript + Tailwind v4, Vite)
 ├─ src/content/*      original learning content (provisional curriculum, 20 steno lessons, passages, library specs)
 ├─ src/lib/*          engines: question generator, exam assembly, grading, transcription scoring,
 │                      planner, curriculum parser, PDF generator (jsPDF), speech (Web Speech API), AI client
 ├─ src/app/*          global store (profile, catalog, progress, records) and layout
 └─ src/pages/*        Dashboard, Curriculum, Subject, Steno Center/Lesson, Practice Lab, Exams,
                        Library, Professor, Planner, Admin, Settings, Brand
        │  repo.ts: one interface, two backends
        ├─ LocalRepo     (demo mode: localStorage)
        └─ SupabaseRepo  (Postgres + Auth + Storage, protected by row-level security)
                 │
                 └─ Edge Function "steno-professor" (Deno) ── Claude API (key stored as a server secret)
```

## Database (supabase/migrations/20261212000000_init.sql)

| Table | Purpose | Access (RLS) |
|---|---|---|
| `profiles` | Name, school, year/semester, language, teaching mode, role, daily goal | Owner or admin. Role changes are blocked by the `protect_role` trigger unless made by an admin or the SQL editor. |
| `subjects` | Published or overridden global subjects (`owner` null) and students' uploaded subjects (`owner` = user) | Read: published global, own, or admin. Write: admin (global), owner (personal). |
| `questions` | Admin- and AI-added questions (generated banks are computed in the client) | Read: signed in. Write: admin. |
| `materials` | PDFs, notes and links; files in the private `library` bucket | Read: signed in. Write: admin. |
| `curriculum_uploads` | Students' uploaded curriculum files (`curricula` bucket, a folder per user) | Owner and admin |
| `enrollments`, `lesson_progress`, `exam_attempts`, `steno_sessions`, `planner_subjects`, `study_tasks`, `chat_messages` | Per-student records | "owner all" plus "admin read" |
| `ai_usage` | Per-day AI request counter | Service role only (no policies) |

Signup creates a `profiles` row through the `handle_new_user` trigger. `is_admin()` is a `security definer` helper used by policies.

## Security

- **API key.** `ANTHROPIC_API_KEY` exists only as a Supabase secret. The browser calls the Edge Function with the user's session JWT.
- **Edge Function checks.** Before any Claude call, the function:
  - verifies the user (`auth.getUser`),
  - enforces a per-user daily limit,
  - caps the size of the input (history ≤ 20 messages, each clipped).
- **Storage.** Both buckets are private. Library files open through 1-hour signed URLs; curriculum files are readable only by their owner and admins.
- **Rendering.** Chat Markdown is rendered by a small React renderer, so model output never becomes raw HTML.

## AI design (supabase/functions/steno-professor/index.ts)

- **Model.** `claude-opus-5-5` with adaptive thinking and an explicit `effort: "medium"`.
- **Refusal fallback.** The server-side refusal fallback is enabled (`server-side-fallback-2026-07-01`, `fallbacks: "default"`). `stop_reason` values `refusal` and `max_tokens` are handled.
- **Actions:**
  - `chat`: streamed text. The system prompt has Gregg/Pitman separation rules, no invented facts, a practice-only disclaimer and academic integrity guidance. The language (English, Filipino, Taglish) and mode (Beginner, College, Exam, Practice, Professor) are added as instructions. The system prompt is cached with `cache_control`.
  - `generate_questions`: structured JSON output with server-side validation (each MCQ answer must be one of its choices).
  - `grade`: rubric scoring with feedback for essays and short answers.
  - `parse_curriculum`: extracts subjects from pasted curriculum text.
- **AI-disabled fallback** (`src/lib/ai.ts`). The offline professor:
  - answers from the built-in notes with keyword search,
  - supports all three languages and the mode-specific formats,
  - runs Practice mode with automatic checking.
  
  The curriculum parser, exam generator and grading never depend on AI.

## Key algorithms

- **Question bank** (`questionGen.ts`). Built from each subject's glossary, enumerations, essays and practicals with a seeded RNG. There are 11 formats, and each is mapped to a difficulty.
- **Exam assembly.**
  - Targets a points split of 30% easy, 40% moderate and 30% difficult.
  - Rotates through formats and caps long items.
  - Midterms and finals weight topics by their coverage period.
  - If the bank is too small for the requested size, the exam reports that instead of padding.
- **Transcription scoring.** Word-level Levenshtein alignment gives accuracy = (words − errors) / words, where errors are substitutions, omissions and insertions. Typing speed: gross wpm = characters ÷ 5 ÷ minutes; net wpm = gross − errors per minute.
- **Dictation.** Speech synthesis reads 4-word phrases scheduled on a clock to hit the target words per minute.
- **Planner.** Priority = difficulty × urgency, with urgency = 1 + 6/(days to exam + 1). Time blocks are allocated by largest remainder, the day before an exam is a full review, and every third block is a practice quiz.
