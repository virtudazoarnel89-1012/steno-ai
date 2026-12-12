# Development phases

Each phase lists what was built, the main files, how to install or run it, and how to test it.

**Automated tests:** `npm test` (Vitest, 15 tests) and `npm run build` (strict TypeScript and production build).

---

## Phase 1: Foundation, brand and accounts

**Built**
- Vite, React, TypeScript and Tailwind v4 project.
- Soft blue and white design system (`src/index.css`).
- Responsive layout: sidebar on desktop; top bar, drawer and bottom navigation on mobile.
- The STENO mascot (`src/components/brand/Mascot.tsx`):
  - 10 animated reactions: idle, wave, happy, talking, thinking, celebrate, oops, wink, surprised, sleepy.
  - Tap STENO for a random cute reaction and line.
  - Reduced-motion support.
- Brand assets: app icon, assistant avatar, loading animation, chatbot profile, notification icon (see **Meet STENO**, `/brand`) and the favicon.
- Accounts: sign up, sign in, password reset, sign out.
- Data layer `src/lib/repo.ts` with two backends (demo `LocalRepo` / secure `SupabaseRepo`).
- Supabase schema with row-level security, triggers and storage buckets (`supabase/migrations`).

**Install:** `npm install && npm run dev`. For Supabase, follow the README "Full setup" steps 1–3.

**Test**
1. Open the app → **Create an account** → you land on the Dashboard with STENO waving.
2. Resize to phone width: the bottom navigation and menu drawer appear.
3. Open **Meet STENO** and click each reaction button and the mascot itself.
4. With Supabase, sign up a second user. In the SQL editor, run `select * from exam_attempts` as each user through the API: each sees only their own rows. Run `update profiles set role='admin'` from the student account: it is rejected.

## Phase 2: Curriculum framework (Years 1–4) and subject modules

**Built**
- 42 provisional subjects across 8 semesters (`src/content/subjects/*`, `curriculum.ts`), clearly labeled **Provisional**.
- Each subject includes: description, objectives, topics with explanations, notes, examples and exercises, key terms, assignments, practical tasks, essay prompts, quizzes, midterm and final reviewers (PDF), and references.
- Enrollment and lesson completion tracking.
- **Upload my curriculum**:
  - Store the file privately.
  - Paste a list or CSV; the local parser handles headings, free-text lines and CSV. **Read with STENO AI** is available when AI is enabled.
  - Edit the parsed subjects, then save them as personal subjects. Content is borrowed from a matching provisional module where the titles match.
  - Add syllabus topics, then write notes or have STENO draft them.

**Test**
1. **Curriculum** → switch years and enroll or unenroll subjects; the Dashboard updates.
2. Open a subject → mark a lesson complete; the progress bar moves.
3. **Upload my curriculum** → paste:
   ```
   First Year - First Semester
   GE 101 Understanding the Self 3
   STENO 1 Elementary Shorthand 3
   ```
   → **Read subjects** → **Save** → the subjects appear with the **My curriculum** badge.
4. `npm test` runs `curriculum.test.ts` (parser cases).

## Phase 3: Stenography Learning Center

**Built**
- 20 lessons (`src/content/steno/lessons.ts`), each with:
  - beginner explanation and detailed discussion,
  - SVG visuals (`src/components/ui/Visual.tsx`),
  - key points, examples and vocabulary,
  - exercises with a reveal-able answer key and automatic checking,
  - a dictation script with text-to-speech at an adjustable wpm,
  - a speed test and a quiz (STENO celebrates or says oops).
- Gregg and Pitman lessons, diagrams and drills are labeled and never mixed.

**Test**
1. **Steno Center** → Lesson 6 (Pitman) shows only Pitman figures with a Pitman label; Lesson 5 shows only Gregg figures.
2. Play the dictation (needs a browser with speech synthesis, e.g. Chrome or Edge), transcribe it, then **Score**: omissions, substitutions and insertions are highlighted.
3. Answer the quiz → score and explanations; the attempt appears on the Dashboard chart.

## Phase 4: Exam generator

**Built**
- Exam types: 10-item quiz, 50-item practice, 100-item review, 100-item midterm, 100-item final, randomized mock.
- 11 formats and a points split of 30% easy, 40% moderate and 30% difficult.
- General and section instructions, an answer sheet counter, a timer with auto-submit, auto-scoring, the correct answer with an explanation for every item, scores by topic, weak topics, recommended lessons, **Explain with STENO**, an AI rubric review (when AI is on), a **personalized reviewer PDF**, and saved history.
- Every exam states that it is practice only.

**Test**
1. **Exams** → OA 201 Records Management → **100-item midterm**. The header shows `Total: 100 points · Easy 30 / Moderate 40 / Difficult 30`.
2. Answer some items → **Submit** → check the per-item explanations; download the personalized reviewer.
3. `npm test`: `engine.test.ts` checks the midterm is 100 points with buckets ≥ 25/35/25, MCQ answers are among the choices, and grading works.

## Phase 5: Stenography Practice Lab

**Built**
- Levels: beginner, intermediate, advanced.
- Daily exercise checklist with a streak.
- Stroke recognition: Gregg or Pitman, chosen separately.
- Sentence transcription and dictation (audio, adjustable wpm; speed counts only at 95% accuracy or better).
- Typing test (1, 3 or 5 minutes; gross/net wpm; pasting disabled).
- Vocabulary challenge, 5-minute timed exam, and a tracking log with an accuracy chart.

**Test**
1. **Practice Lab** → **Typing test** → type for 1 minute → net/gross wpm and accuracy are shown and logged.
2. **Stroke recognition** → **Pitman**: heavy strokes are voiced sounds (B, D, J, G). **Gregg**: strokes differ only by length.
3. **Tracking** shows each session; **Daily** ticks off completed exercises.
4. `npm test` checks transcription alignment (1 substitution + 1 omission + 1 insertion = 62.5%) and the typing formula (1000 characters, 300 s, 10 errors → gross 40, net 38).

## Phase 6: STENO, your personal AI professor

**Built**
- Chat with language (English, Filipino, Taglish) and mode (Beginner, College, Exam, Practice, Professor) selectors.
- Streaming answers; the mascot thinks, talks and celebrates.
- Lesson context is attached from subject and lesson pages, and chat history is saved.
- Edge Function `steno-professor` (chat, question generation, grading, curriculum parsing) with authentication, a daily limit and refusal fallback.
- Offline fallback answers from the built-in notes.

**Install:** `npx supabase secrets set ANTHROPIC_API_KEY=...` then `npx supabase functions deploy steno-professor`.

**Test**
1. Demo mode: ask "What is the records life cycle?" → an offline answer with key points and terms. Switch to **Practice** mode and type `start` → answer → it is checked.
2. With AI: the header shows "AI professor online", and answers stream. Ask in Taglish mode, and ask "Give me a Pitman vs Gregg comparison": the two systems are kept separate.
3. Unset the secret or block the network: the chat falls back to study notes with a notice instead of failing.

## Phase 7: Digital library, dashboard and study planner

**Built**
- **Library** (`src/content/library.ts`, `src/lib/pdf.ts`):
  - Sections: A (6 books), B (7), C (10), D (year 1–4, midterm, final and major reviewers), E (7 workbooks).
  - Each PDF has a cover, table of contents, objectives, lessons, examples, exercises, review questions, answer keys and references, plus vector shorthand diagrams.
  - Instructor uploads are listed too.
- **Dashboard:** welcome, year and semester, enrolled subjects, today's lessons, upcoming exams, progress, score and speed charts (with a table view), completed modules, focus areas, recommended materials and a calendar.
- **Planner:** subjects with difficulty and exam dates, minutes per weekday, weekly and monthly plans, task check-off, manual tasks, daily goal, recommendations and a calendar.

**Test**
1. **Library** → download **Complete Stenography Handbook** → open the PDF: cover, contents with page numbers, chapters, answer keys and references.
2. **Planner** → **Add enrolled subjects** → set an exam date 3 days away and difficulty 5 → **Generate weekly plan**. That subject gets the most blocks, and the day before the exam is a full review.
3. `npm test`: `library.test.ts` builds every library book; `engine.test.ts` checks the planner rules.

## Phase 8: Admin dashboard, deployment and quality assurance

**Built**
- **Performance:** subject averages and pass rates, the most common weak topics, a student table.
- **Students:** search and roles.
- **Curriculum and subjects:** edit, publish, add new, or revert to built-in.
- **Materials and reviewers:** PDF upload to private storage, notes and links.
- **Question bank:** manual questions and AI-generated questions, with a review list.
- Deployment guide, PWA manifest and SPA redirects.

**Test**
1. Sign in as an admin → **Admin** → **Materials** → upload a PDF for a subject → the student sees it in **Library → From instructors** and on the subject page.
2. **Question bank** → add an MCQ whose answer is not one of the choices: it is rejected. Add a valid one; it appears and is mixed into exams.
3. **Curriculum and subjects** → change a subject title → **Publish**; every student sees the change. **Revert to built-in** restores it.
4. As a student, `/admin` redirects to the Dashboard, and the database rejects admin writes.
5. Release check: `npm test && npm run build`, then test on a phone and a desktop.
