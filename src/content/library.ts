// DIGITAL LIBRARY — every entry builds an original PDF on demand (works offline, no server needed).
import type { BookChapter, BookSpec } from '../lib/pdf'
import type { Subject } from '../lib/types'
import { STENO_LESSONS, lessonById } from './steno/lessons'
import { PASSAGES, TYPING_TEXTS } from './steno/passages'
import { assembleExam, getBank } from './curriculum'
import { FORMAT_LABEL } from '../lib/questionGen'

export type LibrarySection = 'A' | 'B' | 'C' | 'D' | 'E'
export const SECTION_LABEL: Record<LibrarySection, string> = {
  A: 'College Fundamentals',
  B: 'Office Administration',
  C: 'Stenography',
  D: 'Examination Reviewers',
  E: 'Practical Workbooks',
}

export interface LibraryItem {
  id: string
  section: LibrarySection
  title: string
  description: string
  /** Optional: needs a subject choice (midterm/final reviewers). */
  needsSubject?: boolean
  build(catalog: Subject[], subjectId?: string): BookSpec
}

// ───────── helpers ─────────
function topicChapters(subjects: Subject[], catalog: Subject[], reviewPerTopic = 4): BookChapter[] {
  const out: BookChapter[] = []
  for (const s of subjects) {
    const bank = getBank(s, catalog).filter((q) => q.format === 'mcq' && q.difficulty !== 'easy')
    for (const t of s.content.topics) {
      const terms = s.content.glossary.filter((g) => g[2] === t.id)
      out.push({
        title: t.title,
        objectives: [`Explain the key ideas of ${t.title.toLowerCase()}.`, 'Define and use the related terms correctly.', 'Apply the concepts in an office or stenography situation.'],
        sections: [
          { heading: 'Discussion', paras: t.explain.split('\n\n') },
          { heading: 'Study Notes', bullets: t.notes },
          ...(terms.length ? [{ heading: 'Key Terms', bullets: terms.map(([a, b]) => `${a} - ${b}`) }] : []),
          ...(lessonById(t.id)?.visuals.map((v) => ({ visual: v })) ?? []),
        ],
        examples: t.examples,
        exercises: t.exercise.split('\n').filter(Boolean),
        review: bank.filter((q) => q.topicId === t.id).slice(0, reviewPerTopic).map((q) => ({ q: q.prompt, choices: q.choices, a: String(q.answer) })),
      })
    }
  }
  return out
}

function subjectBook(ids: string[], title: string, subtitle: string, catalog: Subject[]): BookSpec {
  const subs = ids.map((id) => catalog.find((s) => s.id === id)).filter(Boolean) as Subject[]
  return {
    title,
    subtitle,
    category: 'Office Administration',
    objectives: subs.flatMap((s) => s.content.objectives),
    chapters: topicChapters(subs, catalog),
    references: [...new Set(subs.flatMap((s) => s.content.references))],
  }
}

function lessonChapters(ids: string[], opts: { workbook?: boolean } = {}): BookChapter[] {
  return ids.map((id) => {
    const l = lessonById(id)!
    const sys = l.system === 'gregg' ? ' (Gregg)' : l.system === 'pitman' ? ' (Pitman)' : ''
    return {
      title: `${l.title}${sys}`,
      objectives: l.keyPoints.slice(0, 3),
      sections: [
        { heading: 'Beginner Explanation', paras: [l.beginner] },
        ...(opts.workbook ? [] : [{ heading: 'Detailed Discussion', paras: l.detailed.split('\n\n') }]),
        ...l.visuals.map((v) => ({ visual: v })),
        { heading: 'Key Points', bullets: l.keyPoints },
        { heading: 'Dictation Script', paras: [`"${l.dictation.title}" - suggested speed ${l.dictation.wpm} wpm (${l.dictation.text.split(/\s+/).length} words).`, l.dictation.text] },
        { heading: 'Speed Test', paras: [`Target: ${l.speedTest.wpm} wpm.`, l.speedTest.text] },
      ],
      examples: l.examples,
      exercises: [...l.exercises.map((e) => e.q), ...(l.practical ? [l.practical.task] : [])],
      review: [...l.exercises.map((e) => ({ q: e.q, a: e.a })), ...l.quiz.map((q) => ({ q: q.q, choices: q.choices, a: q.answer }))],
    }
  })
}

const STENO_REFS = [
  'Gregg Shorthand, Diamond Jubilee Series and Centennial Edition (McGraw-Hill).',
  'Pitman Shorthand / Pitman 2000 course materials (Pitman Publishing).',
  'Sabin, W. A. The Gregg Reference Manual (McGraw-Hill).',
  'Robert, H. M. Robert\'s Rules of Order Newly Revised.',
  'Your school\'s official stenography syllabus and adopted textbook edition.',
]

function reviewerBook(title: string, subtitle: string, subs: Subject[], catalog: Subject[], kind: 'midterm' | 'final' | 'review100', perSubject: number): BookSpec {
  const chapters: BookChapter[] = subs.map((s, i) => {
    const topics = s.content.topics.filter((t) => kind === 'review100' || t.term === kind)
    const termOf = (id: string) => s.content.topics.find((t) => t.id === id)?.term
    const exam = assembleExam(getBank(s, catalog).filter((q) => ['mcq', 'tf', 'identification', 'fill', 'enumeration'].includes(q.format)), { kind: kind === 'review100' ? 'review100' : kind, targetPoints: perSubject, seed: 1000 + i }, termOf)
    return {
      title: `${s.code} - ${s.title}`,
      objectives: s.content.objectives.slice(0, 3),
      sections: [
        ...topics.map((t) => ({ heading: t.title, bullets: [...t.notes, ...s.content.glossary.filter((g) => g[2] === t.id).map(([a, b]) => `${a}: ${b}`)] })),
        { heading: 'Test Instructions', paras: ['Answer each item. For multiple choice, choose the letter of the best answer. For true or false, write TRUE or FALSE. For identification and fill-in, write the exact term. For enumeration, list all items. These are practice questions only and are not actual or guaranteed examination questions.'] },
      ],
      review: exam.questions.map((q) => ({
        q: `[${FORMAT_LABEL[q.format]} - ${q.difficulty}] ${q.prompt}${q.format === 'tf' ? ' (True/False)' : ''}`,
        choices: q.format === 'mcq' ? q.choices : undefined,
        a: Array.isArray(q.answer) ? q.answer.join('; ') : String(q.answer),
      })),
    }
  })
  return { title, subtitle, category: 'Examination Reviewer', objectives: ['Review the key concepts of each subject.', 'Practice with mixed-format questions at easy, moderate and difficult levels.', 'Check answers against the answer key and identify weak topics.'], chapters, references: [...new Set(subs.flatMap((s) => s.content.references))].slice(0, 15), notice: 'Practice reviewer generated by STENO AI from the provisional learning framework. These are practice questions, not actual or guaranteed examination questions. Align your review with your instructor\'s syllabus.' }
}

// ───────── A. College Fundamentals (original content) ─────────
const C = (title: string, objectives: string[], sections: BookChapter['sections'], examples: string[], exercises: string[], review: { q: string; a: string }[]): BookChapter => ({ title, objectives, sections, examples, exercises, review })

const FUNDAMENTALS: LibraryItem[] = [
  {
    id: 'a-survival', section: 'A', title: 'College Survival Guide', description: 'Adjusting to college life, academic policies, wellness and support systems.',
    build: () => ({ title: 'College Survival Guide', subtitle: 'Thriving from your first semester to graduation', category: 'College Fundamentals', objectives: ['Understand how college differs from senior high school.', 'Navigate academic policies such as grading, attendance and prerequisites.', 'Build habits for wellness and resilience.', 'Use campus support services.'], references: ['Your school\'s Student Handbook.', 'CHED Student Affairs and Services guidelines.', 'Newport, C. How to Become a Straight-A Student.'],
      chapters: [
        C('Welcome to College', ['Describe key differences between senior high school and college.'], [{ heading: 'What changes in college', paras: ['College gives you more freedom and more responsibility. Classes meet less often, but you are expected to study about two hours outside class for every hour in class. Instructors provide a syllabus that lists requirements, grading and deadlines — treat it as a contract.', 'You will also meet classmates from different places and backgrounds. Building good relationships early creates a support network for group work and review sessions.'] }, { heading: 'Your first-week checklist', bullets: ['Get the syllabus of every subject and note all deadlines.', 'Find your classrooms, library, registrar, guidance and clinic.', 'Join a study group or a class group chat.', 'Set up a planner (STENO AI Planner works too).', 'Know your adviser and how to contact instructors professionally.'] }], ['A student who reads every syllabus in week one avoids missing the first major requirement.'], ['List every deadline from your syllabi in one calendar.', 'Write down the office hours and email addresses of your instructors.'], [{ q: 'What document lists a subject\'s requirements, grading and deadlines?', a: 'The syllabus.' }, { q: 'How many hours of outside study per class hour are commonly recommended?', a: 'About two hours.' }]),
        C('Academic Policies You Must Know', ['Explain grading, attendance, prerequisites and academic integrity rules.'], [{ heading: 'Common policies', paras: ['Policies differ by school, so always check your Student Handbook. Typical topics include the grading system (many Philippine colleges use 1.0 as the highest grade and 3.0 or 75% as passing, but this varies), attendance rules (excessive absences may lead to a failing or dropped grade), prerequisites (subjects that must be passed first), and academic integrity.'], bullets: ['Grading system and passing grade.', 'Maximum allowable absences.', 'Prerequisites and retention policies.', 'Dropping and withdrawal deadlines.', 'Academic honesty and penalties for cheating or plagiarism.'] }], ['Failing a prerequisite such as Stenography 1 can delay enrollment in Stenography 2.'], ['Find your school\'s passing grade and attendance rule in the handbook.'], [{ q: 'What is a prerequisite?', a: 'A subject that must be passed before taking another subject.' }, { q: 'Where should you verify your school\'s grading system?', a: 'In the Student Handbook or registrar\'s office.' }]),
        C('Wellness and Resilience', ['Apply strategies to manage stress and maintain health.'], [{ heading: 'Taking care of yourself', paras: ['Sleep, nutrition, movement and social connection directly affect memory and focus. Stress is normal, but chronic stress harms learning. Use healthy coping: break tasks into small steps, talk to friends or a guidance counselor, and keep regular sleep.'], bullets: ['Aim for consistent sleep (most young adults need about 7–9 hours).', 'Take short movement breaks during long typing or shorthand practice.', 'Reach out to your guidance office when you feel overwhelmed.', 'Limit late-night scrolling before exams.'] }], ['A student who sleeps before an exam usually recalls more than one who studies all night.'], ['Track your sleep and study hours for one week and reflect on your energy levels.'], [{ q: 'Name two healthy ways to cope with academic stress.', a: 'Any two: breaking tasks into steps, talking to friends or a counselor, exercise, regular sleep.' }]),
      ] }),
  },
  {
    id: 'a-study', section: 'A', title: 'Effective Study Techniques', description: 'Evidence-based methods: retrieval practice, spaced repetition, interleaving and note-taking.',
    build: () => ({ title: 'Effective Study Techniques', subtitle: 'Study less, remember more — methods that work', category: 'College Fundamentals', objectives: ['Use retrieval practice and spaced repetition.', 'Take effective notes using the Cornell method.', 'Plan focused study sessions.', 'Apply these techniques to shorthand practice.'], references: ['Brown, P. C., Roediger, H. L., & McDaniel, M. A. Make It Stick: The Science of Successful Learning.', 'Dunlosky, J., et al. (2013). Improving students\' learning with effective learning techniques. Psychological Science in the Public Interest.'],
      chapters: [
        C('Retrieval Practice and Spaced Repetition', ['Explain why testing yourself beats rereading.'], [{ heading: 'Retrieval practice', paras: ['Retrieval practice means recalling information from memory — answering practice questions, using flash cards, or explaining a topic without notes. Research consistently shows it produces stronger long-term memory than rereading or highlighting.'] }, { heading: 'Spaced repetition', paras: ['Spacing means reviewing material over increasing intervals (for example, after 1 day, 3 days, 1 week, 2 weeks) instead of cramming. Each review just before you forget strengthens memory.'] }], ['Drilling Gregg brief forms with flash cards every day for a week is more effective than one 3-hour session.'], ['Make 20 flash cards for one subject and review them using 1-3-7 day spacing.'], [{ q: 'What is retrieval practice?', a: 'Recalling information from memory, such as self-testing.' }, { q: 'Why is spacing better than cramming?', a: 'Reviewing over increasing intervals strengthens long-term memory.' }]),
        C('Note-Taking and Active Reading', ['Use the Cornell method and SQ3R.'], [{ heading: 'Cornell notes', paras: ['Divide the page into a narrow left cue column, a wide right notes column and a summary area at the bottom. Take notes on the right, write questions or keywords on the left after class, and summarize at the bottom. Cover the right side and answer the cues to self-test.'] }, { heading: 'SQ3R', bullets: ['Survey: skim headings and summaries.', 'Question: turn headings into questions.', 'Read: read to answer the questions.', 'Recite: answer from memory.', 'Review: revisit regularly.'] }], ['Stenography students can take lecture notes partly in shorthand to practice daily.'], ['Take Cornell notes for one lecture this week.'], [{ q: 'What are the five steps of SQ3R?', a: 'Survey, Question, Read, Recite, Review.' }]),
        C('Focused Study Sessions', ['Plan sessions that maximize concentration.'], [{ heading: 'Designing a session', paras: ['Choose one clear goal, remove distractions (phone away), study in focused blocks (for example 25–45 minutes) followed by short breaks, and end by testing yourself. Interleaving — mixing related topics or problem types — helps you learn to choose the right method on exams.'] }], ['Block: 30 minutes on Records Management indexing rules, 5-minute break, 30 minutes of mixed practice questions.'], ['Plan three focused sessions for your hardest subject using STENO AI\'s planner.'], [{ q: 'What is interleaving?', a: 'Mixing different topics or problem types within a study session.' }]),
      ] }),
  },
  {
    id: 'a-writing', section: 'A', title: 'Academic Writing Guide', description: 'Paragraphs, essays, citations (APA 7) and avoiding plagiarism.',
    build: () => ({ title: 'Academic Writing Guide', subtitle: 'Clear paragraphs, strong essays and honest citations', category: 'College Fundamentals', objectives: ['Write unified, coherent paragraphs.', 'Organize essays with a thesis.', 'Cite sources in APA 7th edition style.', 'Avoid plagiarism through proper paraphrasing.'], references: ['American Psychological Association. Publication Manual of the APA (7th ed.).', 'Purdue Online Writing Lab (owl.purdue.edu).'],
      chapters: [
        C('Paragraphs and Essays', ['Write a paragraph with a topic sentence, support and conclusion.'], [{ heading: 'The paragraph', paras: ['A good paragraph has one main idea stated in a topic sentence, supporting sentences with evidence and examples, and a concluding or transition sentence. Unity means every sentence supports the main idea; coherence means ideas flow logically using transitions (first, however, therefore).'] }, { heading: 'The essay', paras: ['An academic essay has an introduction ending with a thesis statement (your main claim), body paragraphs that each support the thesis, and a conclusion that restates the thesis in new words and shows its significance.'] }], ['Thesis: "Daily dictation practice is the most important factor in building shorthand speed."'], ['Write a 5-paragraph essay outline on the value of stenography today.'], [{ q: 'What is a thesis statement?', a: 'The main claim of an essay, usually at the end of the introduction.' }, { q: 'Define coherence.', a: 'The logical flow of ideas, supported by transitions.' }]),
        C('Citing Sources (APA 7)', ['Format in-text citations and reference entries.'], [{ heading: 'In-text citations', paras: ['APA uses author–date citations: (Santos, 2023) or Santos (2023) states… For direct quotes add the page: (Santos, 2023, p. 15).'] }, { heading: 'Reference list', bullets: ['Book: Author, A. A. (Year). Title of work in italics. Publisher.', 'Journal article: Author, A. A. (Year). Title of article. Journal Name, volume(issue), pages. https://doi.org/...', 'Webpage: Author or Organization. (Year, Month Day). Title. Site Name. URL'] }], ['(National Privacy Commission, 2024)'], ['Create APA references for three sources you used in a recent assignment.'], [{ q: 'What two elements appear in an APA in-text citation?', a: 'Author and year.' }]),
        C('Avoiding Plagiarism', ['Paraphrase and summarize correctly.'], [{ heading: 'Plagiarism and how to avoid it', paras: ['Plagiarism is presenting someone else\'s words or ideas as your own. Avoid it by quoting exactly with quotation marks and citation, paraphrasing (rewriting the idea fully in your own words and structure) with citation, and summarizing main points with citation. AI tools can help you understand topics, but follow your instructor\'s rules and never submit AI-generated work as your own.'] }], ['Original: "Records must be retained according to an approved schedule." Paraphrase: "Organizations should keep each record only as long as their approved retention schedule requires (Author, Year)."'], ['Paraphrase two paragraphs from a textbook and cite them.'], [{ q: 'Does a paraphrase need a citation?', a: 'Yes. Paraphrased ideas must still be cited.' }]),
      ] }),
  },
  {
    id: 'a-research', section: 'A', title: 'Research Fundamentals', description: 'The research process, finding credible sources, and data basics.',
    build: (cat) => ({ ...subjectBook(['oa-research'], 'Research Fundamentals', 'From research questions to credible sources and sound methods', cat), category: 'College Fundamentals' }),
  },
  {
    id: 'a-comm', section: 'A', title: 'Communication Skills', description: 'Communication process, listening, speaking and workplace communication.',
    build: (cat) => {
      const b = subjectBook(['ge-pc'], 'Communication Skills', 'Speaking, listening and writing with purpose', cat)
      b.chapters.push(C('Active Listening — the Stenographer\'s Superpower', ['Apply active listening techniques.'], [{ heading: 'Active listening', paras: ['Active listening means giving full attention, understanding the message, and responding appropriately. For stenographers, listening is a professional skill: you must hear every word accurately, recognize names and terms, and notice changes in the speaker\'s instructions.'], bullets: ['Remove distractions and face the speaker.', 'Listen for structure: main points, lists, instructions.', 'Note unfamiliar names or terms for clarification later.', 'Paraphrase to confirm understanding when appropriate.'] }], ['Confirming: "So the meeting is moved to Thursday at 2 PM in Room 301 — is that right?"'], ['Listen to a 3-minute news clip and write a five-sentence summary.'], [{ q: 'Give two active listening techniques.', a: 'Any two: remove distractions, listen for structure, note unfamiliar terms, paraphrase to confirm.' }]))
      return { ...b, category: 'College Fundamentals' }
    },
  },
  {
    id: 'a-time', section: 'A', title: 'Time Management', description: 'Prioritizing with the Eisenhower matrix, planning weeks, and beating procrastination.',
    build: () => ({ title: 'Time Management', subtitle: 'Plan your week, protect your focus, meet every deadline', category: 'College Fundamentals', objectives: ['Prioritize tasks using the Eisenhower matrix.', 'Create weekly and daily plans.', 'Use strategies to overcome procrastination.'], references: ['Covey, S. R. The 7 Habits of Highly Effective People.', 'Allen, D. Getting Things Done.'],
      chapters: [
        C('Prioritizing', ['Classify tasks by urgency and importance.'], [{ heading: 'Eisenhower matrix', bullets: ['Urgent and important: do now (exam tomorrow).', 'Important, not urgent: schedule (daily shorthand practice).', 'Urgent, not important: limit or delegate (some messages).', 'Neither: eliminate (endless scrolling).'], paras: ['Most long-term success comes from the "important, not urgent" box — regular practice and review that prevent last-minute crises.'] }], ['Daily 20-minute dictation practice belongs in "important, not urgent."'], ['Sort this week\'s tasks into the four boxes.'], [{ q: 'Which quadrant should receive scheduled time every week?', a: 'Important but not urgent.' }]),
        C('Weekly and Daily Planning', ['Build a realistic weekly plan.'], [{ heading: 'Weekly planning routine', bullets: ['Every Sunday, list deadlines and exams for the next two weeks.', 'Block class hours, travel, meals and rest first.', 'Schedule study blocks, starting with difficult subjects and nearest exams.', 'Each evening, choose the top three tasks for tomorrow.'] }], ['STENO AI\'s planner automatically prioritizes difficult subjects and upcoming exams.'], ['Create next week\'s plan in the STENO AI Planner.'], [{ q: 'What should be blocked first in a weekly plan?', a: 'Fixed commitments such as class hours, travel, meals and rest.' }]),
        C('Beating Procrastination', ['Apply practical anti-procrastination strategies.'], [{ heading: 'Strategies', bullets: ['Two-minute start: begin with a tiny step.', 'Timeboxing: work for a fixed short period, then break.', 'Remove friction: prepare materials the night before.', 'Accountability: study with a partner or share goals.', 'Reward progress, not just results.'] }], ['"I will only open my steno notebook and write one line" often leads to a full session.'], ['Pick one task you have been delaying and use a two-minute start today.'], [{ q: 'What is timeboxing?', a: 'Working on a task for a fixed, short period followed by a break.' }]),
      ] }),
  },
]

// ───────── B. Office Administration ─────────
const OA: LibraryItem[] = [
  { id: 'b-office-mgmt', section: 'B', title: 'Office Management Handbook', description: 'Office functions, personnel, management, leadership, 5S and budgeting.', build: (c) => subjectBook(['oa-intro', 'oa-aom'], 'Office Management Handbook', 'Principles and practice of managing the modern office', c) },
  { id: 'b-records', section: 'B', title: 'Records Management', description: 'Life cycle, ARMA-based indexing, filing systems, retention and data privacy.', build: (c) => subjectBook(['oa-records'], 'Records Management', 'Creating, filing, protecting and disposing of records', c) },
  { id: 'b-corr', section: 'B', title: 'Business Correspondence', description: 'The 7 Cs, letter parts and formats, routine, bad-news and persuasive messages.', build: (c) => subjectBook(['oa-corr'], 'Business Correspondence', 'Letters, memos and emails that get results', c) },
  { id: 'b-procedures', section: 'B', title: 'Administrative Procedures', description: 'Mail, reception, scheduling, meetings, travel and customer service.', build: (c) => subjectBook(['oa-proc'], 'Administrative Procedures', 'Routine office procedures done right', c) },
  { id: 'b-hr', section: 'B', title: 'Human Resource Administration', description: 'Job analysis, recruitment, appraisal, 201 files and labor standards.', build: (c) => subjectBook(['oa-hr'], 'Human Resource Administration', 'HR support functions for office professionals', c) },
  { id: 'b-tech', section: 'B', title: 'Office Technology', description: 'Productivity tools, spreadsheets, cloud collaboration, cybersecurity, documents.', build: (c) => subjectBook(['oa-tech', 'kb-2'], 'Office Technology', 'Tools and skills for the digital office', c) },
  { id: 'b-buscomm', section: 'B', title: 'Business Communication', description: 'Communication models, workplace writing and business reports.', build: (c) => subjectBook(['ge-pc', 'oa-report'], 'Business Communication', 'Communicating clearly in professional settings', c) },
  { id: 'b-report', section: 'B', title: 'Business Report Writing', description: 'Planning, organizing and formatting business reports, with visuals and documentation.', build: (c) => subjectBook(['oa-report'], 'Business Report Writing', 'Clear, well-organized reports for decision makers', c) },
  { id: 'b-buslaw', section: 'B', title: 'Business Law', description: 'Obligations and contracts, sales and agency, business organizations, negotiable instruments, consumer protection.', build: (c) => subjectBook(['oa-buslaw'], 'Business Law', 'Philippine laws every office professional should know', c) },
  { id: 'b-legalproc', section: 'B', title: 'Legal Office Procedures', description: 'Courts and legal terms, legal and notarial documents, pleadings, case files and deadlines.', build: (c) => subjectBook(['oa-legalproc'], 'Legal Office Procedures', 'Working accurately in law offices and courts', c) },
  { id: 'b-entrep', section: 'B', title: 'Entrepreneurial Behavior and Competency', description: 'The 10 PECs, business ideas, Business Model Canvas, break-even and business registration.', build: (c) => subjectBook(['oa-entrep'], 'Entrepreneurial Behavior and Competency', 'Thinking and acting like an entrepreneur', c) },
  { id: 'b-internet', section: 'B', title: 'Internet Research', description: 'Search operators, scholarly sources, the CRAAP test, fact-checking and citation.', build: (c) => subjectBook(['oa-internet'], 'Internet Research', 'Finding and using reliable information online', c) },
]

// ───────── C. Stenography ─────────
const ALL_IDS = STENO_LESSONS.map((l) => l.id)
const steno = (id: string, title: string, description: string, subtitle: string, ids: string[], workbook = false, section: LibrarySection = 'C'): LibraryItem => ({
  id,
  section,
  title,
  description,
  build: () => ({ title, subtitle, category: 'Stenography', objectives: [...new Set(ids.flatMap((i) => lessonById(i)!.keyPoints.slice(0, 1)))].slice(0, 10), chapters: lessonChapters(ids, { workbook }), references: STENO_REFS }),
})

const STENO: LibraryItem[] = [
  steno('c-handbook', 'Complete Stenography Handbook', 'All 20 lessons of the Stenography Learning Center in one book.', 'From the first stroke to the courtroom', ALL_IDS),
  steno('c-fundamentals', 'Shorthand Fundamentals', 'Principles, phonetics, symbols, word construction, phrasing and sentences.', 'The foundation of every shorthand system', ['intro', 'principles', 'phonetics', 'symbols', 'words', 'phrasing', 'sentences']),
  {
    id: 'c-gregg', section: 'C', title: 'Gregg Shorthand Workbook', description: 'Gregg-only principles with drills and self-check keys. No Pitman content.',
    build: () => ({ title: 'Gregg Shorthand Workbook', subtitle: 'Gregg system only - drills, word building and dictation', category: 'Stenography', objectives: ['Apply Gregg principles: no shading, no position writing, joined vowels.', 'Write Gregg straight strokes and vowel circles with correct proportions.', 'Build and phrase words by Gregg rules.'], references: STENO_REFS.slice(0, 1).concat(STENO_REFS.slice(2)),
      notice: 'GREGG SYSTEM ONLY. This workbook does not use Pitman symbols or rules. Check outlines against the Gregg edition your class uses.',
      chapters: [...lessonChapters(['gregg']), C('Gregg Drill Pages', ['Build automatic, well-proportioned strokes.'], [{ heading: 'Daily drill routine (15 minutes)', bullets: ['Line 1–2: N and M alternating (short vs long) - check that M is clearly longer.', 'Line 3–4: T and D upward strokes - same slant, different length.', 'Line 5: Large A circle and small E circle - clearly different sizes.', 'Line 6–8: Sound-spell then write: me, need, aid, made, day, team, mean, aim.', 'Line 9–10: Read every outline aloud; circle any you hesitated on and rewrite them five times.'] }, { heading: 'Self-check', bullets: ['Uniform light pressure throughout (no shading).', 'Consistent forward slant.', 'Vowel circles written in sound order.', 'Outlines written on the line (no position writing).'] }], [], ['Write the eight practice words ten times each.', 'Take the lesson dictation at 50 wpm and transcribe it.'], [{ q: 'Does Gregg indicate vowels by writing the outline above or through the line?', a: 'No. Gregg does not use position writing.' }, { q: 'In Gregg, which circle is larger: A or E?', a: 'A.' }])] }),
  },
  {
    id: 'c-pitman', section: 'C', title: 'Pitman Shorthand Workbook', description: 'Pitman-only principles: light/heavy strokes, vowel places and positions.',
    build: () => ({ title: 'Pitman Shorthand Workbook', subtitle: 'Pitman system only - strokes, vowels and position writing', category: 'Stenography', objectives: ['Distinguish light and heavy strokes for paired sounds.', 'Place vowel signs in first, second and third places.', 'Write outlines in the correct position.'], references: STENO_REFS.slice(1, 2).concat(STENO_REFS.slice(2)),
      notice: 'PITMAN SYSTEM ONLY. This workbook does not use Gregg symbols or rules. Check outlines against the Pitman edition your class uses.',
      chapters: [...lessonChapters(['pitman']), C('Pitman Drill Pages', ['Build accurate pressure control and vowel placement.'], [{ heading: 'Daily drill routine (15 minutes)', bullets: ['Line 1–2: P B P B ... - light then heavy, same slope.', 'Line 3–4: T D T D ... - vertical downstrokes.', 'Line 5: CH J CH J ... - same angle, light vs heavy.', 'Line 6: K G K G ... - horizontal, left to right.', 'Line 7–8: T stroke with each of the 12 vowel signs in its correct place.', 'Line 9–10: Write T stroke outlines in 1st, 2nd and 3rd positions.'] }, { heading: 'Self-check', bullets: ['Light and heavy strokes clearly different.', 'Correct angle for each stroke.', 'Vowel signs at the beginning, middle or end as required.', 'Correct position according to the first vowel.'] }], [], ['Write each stroke pair across two full lines.', 'Take the lesson dictation at 50 wpm and transcribe it.'], [{ q: 'In Pitman, how is a voiced consonant shown compared with its voiceless partner?', a: 'With a heavy (thick) stroke of the same shape.' }, { q: 'What does third position mean for a downstroke?', a: 'The outline is written through the line.' }])] }),
  },
  {
    id: 'c-vocab', section: 'C', title: 'Stenography Vocabulary', description: 'An A–Z glossary of every term from the stenography lessons and major subjects.',
    build: (cat) => {
      const terms = new Map<string, string>()
      STENO_LESSONS.forEach((l) => l.glossary.forEach(([t, d]) => terms.set(t, d)))
      cat.filter((s) => s.category === 'major').forEach((s) => s.content.glossary.forEach(([t, d]) => terms.set(t, d)))
      const sorted = [...terms.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      const groups = new Map<string, [string, string][]>()
      sorted.forEach(([t, d]) => {
        const k = t[0].toUpperCase().replace(/[^A-Z]/, '#')
        groups.set(k, [...(groups.get(k) ?? []), [t, d]])
      })
      return { title: 'Stenography Vocabulary', subtitle: `${sorted.length} terms for stenography, business, legal and medical transcription`, category: 'Stenography', objectives: ['Define and spell stenography and transcription terms.', 'Use legal, medical and business vocabulary correctly.'], references: STENO_REFS,
        chapters: [{ title: 'Glossary A-Z', sections: [...groups.entries()].map(([k, items]) => ({ heading: k, bullets: items.map(([t, d]) => `${t} - ${d}`) })), exercises: ['Choose 20 terms and make flash cards (term / definition / shorthand outline).', 'Use the Vocabulary Challenge in the STENO AI Practice Lab.'], review: sorted.slice(0, 15).map(([t, d]) => ({ q: d, a: t })) }] }
    },
  },
  {
    id: 'c-dictation', section: 'C', title: 'Dictation Practice Book', description: 'Original dictation passages with word counts and quarter-minute marks.',
    build: () => ({ title: 'Dictation Practice Book', subtitle: 'Graded passages from 40 to 120 words per minute', category: 'Stenography', objectives: ['Take dictation at graded speeds.', 'Use quarter-minute marks to pace dictation for a partner.', 'Build speed with reach and control practice.'], references: STENO_REFS,
      chapters: (['beginner', 'intermediate', 'advanced'] as const).map((lv) => ({
        title: `${lv[0].toUpperCase()}${lv.slice(1)} Passages`,
        objectives: [`Write ${lv} passages accurately at the stated speed.`],
        sections: PASSAGES.filter((p) => p.level === lv).map((p) => {
          const words = p.text.split(/\s+/)
          const q = Math.max(1, Math.round(p.wpm / 4))
          const marked = words.map((w, i) => ((i + 1) % q === 0 ? `${w} /` : w)).join(' ')
          return { heading: `${p.title} - ${p.wpm} wpm, ${words.length} words`, paras: [marked, `Pacing: each "/" marks a quarter minute (${q} words).`] }
        }),
        exercises: ['Take each passage once at reach speed (+10 wpm) and once at control speed.', 'Transcribe and compute your accuracy.'],
      })) }),
  },
  {
    id: 'c-transcription', section: 'C', title: 'Transcription Workbook', description: 'Transcription techniques plus exercises with full-text answer keys.',
    build: () => ({ title: 'Transcription Workbook', subtitle: 'From notes to mailable copy', category: 'Stenography', objectives: ['Transcribe notes into correctly formatted documents.', 'Proofread and compute accuracy.'], references: STENO_REFS,
      chapters: [...lessonChapters(['transcription', 'biz-transcription'], { workbook: true }), { title: 'Transcription Exercises', sections: [{ heading: 'Instructions', paras: ['Have a partner (or the STENO AI Practice Lab) dictate each passage. Take it in shorthand, transcribe it in the required format, then compare with the answer key and compute accuracy: (words - errors) / words x 100.'] }], exercises: PASSAGES.filter((p) => p.category !== 'general').slice(0, 10).map((p) => `${p.title} (${p.wpm} wpm) - transcribe as a ${p.category === 'meeting' ? 'minutes excerpt' : p.category === 'legal' ? 'Q-and-A transcript' : p.category === 'medical' ? 'clinic note' : 'business letter or memo'}.`), review: PASSAGES.filter((p) => p.category !== 'general').slice(0, 10).map((p) => ({ q: `Answer key: ${p.title}`, a: p.text })) }] }),
  },
  steno('c-speed', 'Speed Development Exercises', 'Reach/control method, speed tests and a 6-week speed plan.', 'Systematic speed building', ['dictation', 'speedwriting']),
  steno('c-legal', 'Legal Stenography Guide', 'Legal terminology, Philippine court procedures and transcript format.', 'Terminology and transcripts for courts and law offices', ['legal', 'court']),
  steno('c-business', 'Business Stenography Guide', 'Business dictation, transcription and meeting minutes.', 'Shorthand for the corporate office', ['business', 'biz-transcription', 'meeting', 'documentation']),
]

// ───────── D. Examination Reviewers ─────────
const yearReviewer = (y: 1 | 2 | 3 | 4): LibraryItem => ({
  id: `d-year${y}`,
  section: 'D',
  title: `${['', 'First', 'Second', 'Third', 'Fourth'][y]}-Year Reviewer`,
  description: `Notes and 20 practice items with answer keys for every year-${y} subject.`,
  build: (cat) => reviewerBook(`${['', 'First', 'Second', 'Third', 'Fourth'][y]}-Year Reviewer`, 'All subjects of the year, both semesters', cat.filter((s) => s.year === y), cat, 'review100', 20),
})
const REVIEWERS: LibraryItem[] = [
  yearReviewer(1),
  yearReviewer(2),
  yearReviewer(3),
  yearReviewer(4),
  { id: 'd-midterm', section: 'D', title: 'Midterm Examination Reviewer', description: 'Midterm-coverage notes and a 50-item practice set for a subject you choose.', needsSubject: true, build: (cat, sid) => { const s = cat.find((x) => x.id === sid)!; return reviewerBook(`Midterm Reviewer: ${s.title}`, `${s.code} - midterm coverage`, [s], cat, 'midterm', 50) } },
  { id: 'd-final', section: 'D', title: 'Final Examination Reviewer', description: 'Final-coverage notes and a 50-item practice set for a subject you choose.', needsSubject: true, build: (cat, sid) => { const s = cat.find((x) => x.id === sid)!; return reviewerBook(`Final Reviewer: ${s.title}`, `${s.code} - final coverage`, [s], cat, 'final', 50) } },
  { id: 'd-major', section: 'D', title: 'Major Subject Reviewer (Stenography)', description: 'All stenography major subjects with 15 practice items each.', build: (cat) => reviewerBook('Major Subject Reviewer', 'Stenography major subjects, Years 1-4', cat.filter((s) => s.category === 'major'), cat, 'review100', 15) },
]

// ───────── E. Practical Workbooks ─────────
const WORKBOOKS: LibraryItem[] = [
  {
    id: 'e-daily', section: 'E', title: 'Daily Shorthand Exercises', description: 'A 30-day plan of 20-minute shorthand sessions.',
    build: () => ({ title: 'Daily Shorthand Exercises', subtitle: '30 days x 20 minutes - works for Gregg or Pitman', category: 'Practical Workbook', objectives: ['Practice shorthand every day for 30 days.', 'Track speed and accuracy daily.'], references: STENO_REFS,
      chapters: [0, 1, 2, 3].map((wk) => ({ title: `Week ${wk + 1}`, sections: Array.from({ length: wk === 3 ? 9 : 7 }, (_, d) => { const day = wk * 7 + d + 1; const l = STENO_LESSONS[(day - 1) % STENO_LESSONS.length]; return { heading: `Day ${day}`, bullets: [`Warm-up (3 min): alphabet strokes / brief forms or short forms of your system.`, `Review (5 min): ${l.title} key points.`, `Dictation (7 min): "${l.dictation.title}" at ${Math.max(40, l.dictation.wpm - 10)} wpm (control), then ${l.dictation.wpm} wpm (reach).`, 'Transcribe (5 min) and record accuracy: ____ %   Speed: ____ wpm'] } }) })) }),
  },
  {
    id: 'e-typing', section: 'E', title: 'Typing Speed Exercises', description: 'Home-row drills, graded timed writings and a progress log.',
    build: () => ({ title: 'Typing Speed Exercises', subtitle: 'From home row to production speed', category: 'Practical Workbook', objectives: ['Type by touch with correct technique.', 'Increase net wpm while keeping accuracy above 95%.'], references: ['VanHuss, S. et al. College Keyboarding (Cengage).'],
      chapters: [
        { title: 'Technique Drills', sections: [{ heading: 'Home row', bullets: ['asdf jkl; asdf jkl; fjdk sla; fjdk sla;', 'a sad lad; a fall; ask dad; alas a flask', 'jj ff kk dd ll ss ;; aa fjfj dkdk slsl a;a;'] }, { heading: 'Reaches', bullets: ['frf juj ded kik sws lol aqa ;p;', 'the then there their them they', 'office record letter memo minutes transcript'] }], exercises: ['Type each line three times without looking at the keyboard.'] },
        ...(['beginner', 'intermediate', 'advanced'] as const).map((lv) => ({ title: `${lv[0].toUpperCase()}${lv.slice(1)} Timed Writings`, sections: TYPING_TEXTS[lv].map((t, i) => ({ heading: `Timed Writing ${i + 1} (${t.length} characters = ${Math.round(t.length / 5)} standard words)`, paras: [t] })), exercises: ['Take 1-minute and 3-minute timings. Gross wpm = characters / 5 / minutes; Net wpm = gross - errors / minutes.'] })),
      ] }),
  },
  { id: 'e-dictation', section: 'E', title: 'Dictation Practice Workbook', description: 'Passages organized by business, legal, medical and meeting categories.', build: () => { const cats = ['business', 'legal', 'medical', 'meeting'] as const; return { title: 'Dictation Practice Workbook', subtitle: 'Category-based dictation practice', category: 'Practical Workbook', objectives: ['Take specialized dictation.', 'Recognize vocabulary of each field.'], references: STENO_REFS, chapters: cats.map((c) => ({ title: `${c[0].toUpperCase()}${c.slice(1)} Dictation`, sections: PASSAGES.filter((p) => p.category === c).map((p) => ({ heading: `${p.title} (${p.wpm} wpm)`, paras: [p.text] })), exercises: ['Take each passage in shorthand, transcribe, and score your accuracy.'] })) } } },
  steno('e-transcription', 'Transcription Exercises', 'Exercises for verbatim, clean verbatim and business transcripts.', 'Practice turning notes into mailable copy', ['transcription', 'biz-transcription', 'documentation'], true, 'E'),
  {
    id: 'e-letters', section: 'E', title: 'Business Letter Writing', description: 'Templates and 10 writing tasks with model answers.',
    build: (cat) => ({ ...subjectBook(['oa-corr'], 'Business Letter Writing', 'Templates, tasks and model letters', cat), category: 'Practical Workbook', chapters: [{ title: 'Full Block Letter Template', sections: [{ heading: 'Template', paras: ['[Letterhead]', '[Date: March 15, 2026]', '[Inside address: Mr. Juan Dela Cruz / Purchasing Manager / ABC Trading Corporation / 123 Rizal Avenue, Manila]', '[Salutation: Dear Mr. Dela Cruz:]', '[Body: opening - main message - closing/action]', '[Complimentary close: Sincerely yours,]', '[Signature block: name and title]', '[Reference initials: MCR:jdl]  [Enclosure]  [cc: ...]'] }], exercises: ['Inquiry about prices of office chairs.', 'Order letter for printer toner.', 'Claim letter for damaged delivery.', 'Favorable adjustment letter.', 'Refusal of a request (indirect approach).', 'Collection letter - reminder stage.', 'Collection letter - appeal stage.', 'Acknowledgment of a job application.', 'Thank-you letter to a seminar speaker.', 'Application letter for a stenographer position.'] }, ...topicChapters([cat.find((s) => s.id === 'oa-corr')!], cat)] }),
  },
  {
    id: 'e-minutes', section: 'E', title: 'Meeting Minutes Preparation', description: 'Minutes template, a complete sample and practice scenarios.',
    build: () => ({ title: 'Meeting Minutes Preparation', subtitle: 'Templates, sample minutes and practice scenarios', category: 'Practical Workbook', objectives: ['Prepare complete and accurate minutes.', 'Record motions correctly.'], references: ['Robert, H. M. Robert\'s Rules of Order Newly Revised.'],
      chapters: [...lessonChapters(['meeting'], { workbook: true }), { title: 'Sample Minutes', sections: [{ heading: 'BSOA Student Association - Minutes of the Regular Meeting', paras: ['Date: August 20, 2026 | Time: 2:00 PM | Venue: Room 204, Business Building', 'Present: Ana Reyes (President, presiding), Ben Cruz, Carla Diaz, Dan Lim, Ella Tan (Secretary). Absent: Fe Ong (excused). Quorum: present.', '1. Call to order. The President called the meeting to order at 2:05 PM.', '2. Approval of minutes. The minutes of the August 6 meeting were approved as read.', '3. Treasurer\'s report. Mr. Cruz reported a balance of PHP 12,500.00.', '4. New business. Ms. Diaz moved that the association hold a shorthand speed contest on September 18. Mr. Lim seconded the motion. The motion was carried unanimously.', 'Action items: Ms. Diaz - contest mechanics by September 1; Mr. Cruz - budget by September 1.', '5. Adjournment. There being no other business, the meeting was adjourned at 3:10 PM.', 'Prepared by: Ella Tan, Secretary      Noted by: Ana Reyes, President'] }], exercises: ['Prepare minutes from the STENO AI "Committee Meeting" and "Board Meeting Excerpt" dictations.', 'Attend a club meeting and prepare action minutes.'] }] }),
  },
  {
    id: 'e-docs', section: 'E', title: 'Office Documentation', description: 'Templates: memo, incident report, transmittal, telephone message, request forms.',
    build: () => ({ title: 'Office Documentation', subtitle: 'Ready-to-use templates with practice tasks', category: 'Practical Workbook', objectives: ['Prepare common office documents correctly.', 'Apply file naming and version control.'], references: ['Sabin, W. A. The Gregg Reference Manual.', 'Republic Act No. 10173 (Data Privacy Act).'],
      chapters: [
        { title: 'Memorandum', sections: [{ heading: 'Template', paras: ['MEMORANDUM', 'TO: All Department Heads', 'FROM: Office of the Vice President for Administration', 'DATE: June 3, 2026', 'SUBJECT: Submission of Annual Inventory Reports', '[Body: purpose in the first sentence; details; action required with deadline; contact person.]'] }], exercises: ['Write a memo announcing a change in office hours.'] },
        { title: 'Incident Report', sections: [{ heading: 'Template', bullets: ['Name of reporting person, position, date and time of report', 'Date, time and exact location of the incident', 'Persons involved and witnesses', 'Objective description of what happened (facts only)', 'Immediate actions taken', 'Recommendations', 'Signature'] }], exercises: ['Write an incident report about a misplaced confidential folder.'] },
        { title: 'Telephone Message and Transmittal Slip', sections: [{ heading: 'Telephone message', bullets: ['For / Date / Time', 'Caller name and organization', 'Phone number', 'Message', 'Action: please call / will call again / returned your call', 'Taken by'] }, { heading: 'Transmittal slip', bullets: ['To / From / Date', 'Documents transmitted (list with number of copies)', 'Purpose: for signature / for information / for action / for filing', 'Received by and date received'] }], exercises: ['Complete five telephone messages from a role-play.'] },
        lessonChapters(['documentation'], { workbook: true })[0],
      ] }),
  },
]

export const LIBRARY: LibraryItem[] = [...FUNDAMENTALS, ...OA, ...STENO, ...REVIEWERS, ...WORKBOOKS]

/** Personalized reviewer PDF built from a student's weak topics (after an exam). */
export function personalReviewer(subject: Subject, catalog: Subject[], weak: { topicId: string; title: string; percent: number }[], studentName: string): BookSpec {
  const ids = new Set(weak.map((w) => w.topicId))
  const topics = subject.content.topics.filter((t) => ids.has(t.id))
  const focus: Subject = { ...subject, content: { ...subject.content, topics: topics.length ? topics : subject.content.topics } }
  const chapters = topicChapters([focus], catalog, 6)
  const lessons = weak.map((w) => lessonById(w.topicId)).filter(Boolean).map((l) => l!.id)
  if (!topics.length && lessons.length) chapters.splice(0, chapters.length, ...lessonChapters(lessons))
  return {
    title: `Personalized Reviewer: ${subject.title}`,
    subtitle: `Prepared for ${studentName || 'you'} - focus on ${weak.length} weak topic(s)`,
    category: 'Personalized Reviewer',
    objectives: weak.map((w) => `Raise your score in "${w.title}" (last result ${w.percent}%) to at least 85%.`),
    chapters,
    references: subject.content.references,
    notice: 'Built from your latest exam results. Practice questions only - not actual or guaranteed examination questions.',
  }
}
