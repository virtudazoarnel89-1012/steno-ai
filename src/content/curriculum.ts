// PROVISIONAL LEARNING FRAMEWORK for BSOA major in Stenography.
// This is NOT an official curriculum. Philippine schools differ in subject offerings, codes and sequencing.
// Students can upload or paste their school's official curriculum in the Curriculum page.
import type { Question, Subject } from '../lib/types'
import { assembleExam, generateBank, passageQuestions } from '../lib/questionGen'
import { geSubjects } from './subjects/ge'
import { oaSubjects1 } from './subjects/oa1'
import { oaSubjects2 } from './subjects/oa2'
import { oaSubjects3 } from './subjects/oa3'
import { stenoSubjects } from './subjects/steno'
import { lessonById } from './steno/lessons'
import { subject } from './helpers'

const review = subject('oa-review', 'OA 498', 'Comprehensive Review (Office Administration and Stenography)', 4, 2, 'core', 3, {
  description: 'Integrative review of all major and professional subjects to prepare for graduation, employment tests and civil service examinations. Its question bank combines every core and major subject.',
  objectives: ['Integrate knowledge from all professional and major subjects.', 'Identify and remedy weak areas through diagnostic and mock examinations.', 'Demonstrate professional-level stenography and office skills.'],
  topics: [
    { id: 'strategy', title: 'Review Strategies and Test-Taking Skills', term: 'midterm', explain: 'Effective review combines spaced repetition (reviewing material over increasing intervals), retrieval practice (testing yourself instead of re-reading) and interleaving (mixing subjects). Begin with a diagnostic exam, list weak topics, study them first, and retake mock exams under timed conditions.\n\nTest-taking: read all instructions, budget time per section, answer easy items first, eliminate wrong choices in multiple-choice items, and review answers if time permits.', notes: ['Start with a diagnostic exam.', 'Use retrieval practice and spaced repetition.', 'Study weak topics first.', 'Practice under timed conditions.'], examples: ['Week plan: Monday diagnostic, Tuesday–Thursday weak topics, Friday timed mock exam, weekend rest and light review.'], exercise: 'Take a 100-item mock examination and list your three weakest topics.' },
    { id: 'integration', title: 'Integrated Office and Stenography Skills', term: 'final', explain: 'A professional stenographer integrates communication, records management, office procedures, technology and shorthand. A typical integrated task: take dictation of a letter, transcribe it in correct format, file a copy using the correct indexing rule, log it in the outgoing register, and protect any personal data it contains.', notes: ['Integrate skills in realistic tasks.', 'Accuracy and confidentiality throughout.'], examples: ['Dictation → transcript → filing → mail register → privacy check.'], exercise: 'Complete an integrated office simulation from dictation to filing.' },
  ],
  assignments: ['Diagnostic exam and remediation plan.', 'Three timed mock examinations.'],
  references: ['All references from previous subjects.'],
})

export const PROVISIONAL_SUBJECTS: Subject[] = [...geSubjects, ...oaSubjects1, ...oaSubjects2, ...oaSubjects3, ...stenoSubjects, review]

export const CATEGORY_LABEL: Record<Subject['category'], string> = {
  ge: 'General Education',
  core: 'Professional / Core',
  major: 'Major (Stenography)',
  elective: 'Elective',
  pe_nstp: 'PATHFit / NSTP',
}

export const YEAR_LABEL = ['', 'First Year', 'Second Year', 'Third Year', 'Fourth Year']
export const SEM_LABEL = ['', 'First Semester', 'Second Semester']

const bankCache = new Map<string, Question[]>()

/** The full question bank for a subject: generated + dictation/transcription (steno) + admin-added questions. */
export function getBank(s: Subject, all: Subject[], extra: Question[] = []): Question[] {
  const key = `${s.id}:${s.content.glossary.length}:${s.content.topics.length}`
  let base = bankCache.get(key)
  if (!base) {
    if (s.id === 'oa-review') {
      base = all.filter((x) => x.id !== 'oa-review' && (x.category === 'core' || x.category === 'major')).flatMap((x) => getBank(x, all))
    } else {
      base = generateBank(s)
      if (s.category === 'major' || s.id === 'stn-402') {
        const passages = s.content.topics
          .map((t) => lessonById(t.id))
          .filter(Boolean)
          .map((l) => ({ id: l!.id, title: l!.dictation.title, text: l!.dictation.text, wpm: l!.dictation.wpm, topicId: l!.id }))
        base = [...base, ...passageQuestions(s.id, passages)]
      }
    }
    bankCache.set(key, base)
  }
  return [...base, ...extra.filter((q) => q.subjectId === s.id)]
}

export { assembleExam }
