// Core domain types for STENO AI.

export type Category = 'ge' | 'core' | 'major' | 'elective' | 'pe_nstp'
export type Semester = 1 | 2
export type YearLevel = 1 | 2 | 3 | 4
export type Language = 'en' | 'fil' | 'taglish'
export type TeachingMode = 'beginner' | 'college' | 'exam' | 'practice' | 'professor'
export type Difficulty = 'easy' | 'moderate' | 'difficult'
export type Role = 'student' | 'admin'

export interface Topic {
  id: string
  title: string
  /** Detailed explanation (paragraphs separated by \n\n). */
  explain: string
  /** Study notes (bullet points). */
  notes: string[]
  /** Examples and applications. */
  examples: string[]
  /** Practical exercise instructions. */
  exercise: string
  /** Which half of the semester (midterm or final coverage). */
  term: 'midterm' | 'final'
}

/** A term/definition pair that powers the automatic question generator. */
export type GlossaryEntry = [term: string, definition: string, topicId: string]

export interface EnumerationItem {
  prompt: string
  answers: string[]
  topicId: string
}

export interface SubjectContent {
  description: string
  objectives: string[]
  topics: Topic[]
  glossary: GlossaryEntry[]
  enumerations: EnumerationItem[]
  /** Essay prompts with rubric keywords. */
  essays: { prompt: string; keywords: string[]; topicId: string }[]
  /** Practical exam tasks with a checklist rubric. */
  practicals: { task: string; checklist: string[]; topicId: string }[]
  assignments: string[]
  references: string[]
}

export interface Subject {
  id: string
  code: string
  title: string
  year: YearLevel
  semester: Semester
  category: Category
  units: number
  content: SubjectContent
  /** true when supplied by the built-in provisional framework */
  provisional?: boolean
  /** Set when a student-uploaded curriculum created the entry. */
  customOwner?: string
}

export type QuestionFormat =
  | 'mcq'
  | 'tf'
  | 'identification'
  | 'matching'
  | 'fill'
  | 'enumeration'
  | 'short'
  | 'essay'
  | 'practical'
  | 'dictation'
  | 'transcription'

export interface Question {
  id: string
  subjectId: string
  topicId: string
  format: QuestionFormat
  difficulty: Difficulty
  prompt: string
  /** MCQ choices; matching right-column options. */
  choices?: string[]
  /** Matching: left-column items. */
  pairs?: { left: string; right: string }[]
  /** Correct answer(s). MCQ: the choice text. TF: 'True' | 'False'. Enumeration: list. */
  answer: string | string[]
  /** Keywords for short answer / essay rubric. */
  keywords?: string[]
  /** For dictation / transcription: the passage text. */
  passage?: string
  wpm?: number
  explanation: string
  points: number
  source?: 'generated' | 'admin' | 'ai'
}

export type ExamKind = 'practice50' | 'review100' | 'midterm' | 'final' | 'mock' | 'quiz' | 'steno'

export interface ExamAttempt {
  id: string
  userId: string
  subjectId: string
  subjectTitle: string
  kind: ExamKind
  score: number
  total: number
  percent: number
  weakTopics: { topicId: string; title: string; percent: number }[]
  createdAt: string
  details?: unknown
}

export interface Profile {
  id: string
  email: string
  fullName: string
  school: string
  yearLevel: YearLevel
  semester: Semester
  language: Language
  mode: TeachingMode
  role: Role
  dailyGoalMinutes: number
  createdAt: string
}

export interface StenoSession {
  id: string
  userId: string
  kind: 'typing' | 'dictation' | 'recognition' | 'vocab' | 'timed' | 'transcription'
  level: 'beginner' | 'intermediate' | 'advanced'
  wpm: number
  accuracy: number
  createdAt: string
  details?: unknown
}

export interface PlannerSubject {
  id: string
  userId: string
  name: string
  subjectId?: string
  difficulty: number // 1..5
  examDate?: string // ISO date
  examLabel?: string
}

export interface StudyTask {
  id: string
  userId: string
  date: string // YYYY-MM-DD
  subjectName: string
  subjectId?: string
  title: string
  minutes: number
  done: boolean
  source: 'auto' | 'manual'
}

export interface Material {
  id: string
  subjectId: string | null
  title: string
  kind: 'pdf' | 'note' | 'link'
  url?: string
  storagePath?: string
  body?: string
  createdAt: string
}
