import { describe, expect, it } from 'vitest'
import { PROVISIONAL_SUBJECTS, getBank } from '../../content/curriculum'
import { assembleExam } from '../questionGen'
import { gradeExam, gradeQuestion } from '../grading'
import { answersMatch, scoreTranscription, typingSpeed } from '../scoring'
import { generatePlan } from '../planner'
import { STENO_LESSONS } from '../../content/steno/lessons'

const termOf = (s: (typeof PROVISIONAL_SUBJECTS)[number]) => (id: string) => s.content.topics.find((t) => t.id === id)?.term

describe('curriculum content', () => {
  it('covers 4 years x 2 semesters', () => {
    for (const y of [1, 2, 3, 4]) for (const sem of [1, 2]) expect(PROVISIONAL_SUBJECTS.some((s) => s.year === y && s.semester === sem)).toBe(true)
  })
  it('has unique subject ids and every glossary topic exists', () => {
    const ids = new Set<string>()
    for (const s of PROVISIONAL_SUBJECTS) {
      expect(ids.has(s.id)).toBe(false)
      ids.add(s.id)
      const topicIds = new Set(s.content.topics.map((t) => t.id))
      for (const [, , tid] of s.content.glossary) expect(topicIds.has(tid), `${s.id}:${tid}`).toBe(true)
      for (const e of s.content.enumerations) expect(topicIds.has(e.topicId), `${s.id}:${e.topicId}`).toBe(true)
    }
  })
  it('has 20 steno lessons with dictation and quiz', () => {
    expect(STENO_LESSONS).toHaveLength(20)
    for (const l of STENO_LESSONS) {
      expect(l.dictation.text.length).toBeGreaterThan(50)
      expect(l.quiz.length).toBeGreaterThan(0)
      for (const q of l.quiz) expect(q.choices).toContain(q.answer)
    }
  })
})

describe('question bank and exam assembly', () => {
  it('reports bank sizes (points)', () => {
    const rows = PROVISIONAL_SUBJECTS.map((s) => {
      const bank = getBank(s, PROVISIONAL_SUBJECTS)
      const mid = assembleExam(bank, { kind: 'midterm', targetPoints: 100, seed: 1 }, termOf(s))
      return `${s.id.padEnd(18)} bank=${String(bank.length).padStart(4)} pts=${String(bank.reduce((a, q) => a + q.points, 0)).padStart(4)} midterm=${mid.totalPoints} dist=${JSON.stringify(mid.distribution)}`
    })
    console.log(rows.join('\n'))
  })
  it('core subject midterm reaches 100 points with ~30/40/30', () => {
    const s = PROVISIONAL_SUBJECTS.find((x) => x.id === 'oa-records')!
    const exam = assembleExam(getBank(s, PROVISIONAL_SUBJECTS), { kind: 'midterm', targetPoints: 100, seed: 7 }, termOf(s))
    expect(exam.totalPoints).toBe(100)
    expect(exam.distribution.easy).toBeGreaterThanOrEqual(25)
    expect(exam.distribution.moderate).toBeGreaterThanOrEqual(35)
    expect(exam.distribution.difficult).toBeGreaterThanOrEqual(25)
  })
  it('MCQ answers are always among choices and grading works', () => {
    const s = PROVISIONAL_SUBJECTS.find((x) => x.id === 'stn-1')!
    const bank = getBank(s, PROVISIONAL_SUBJECTS)
    for (const q of bank.filter((q) => q.format === 'mcq')) expect(q.choices).toContain(q.answer)
    const q = bank.find((q) => q.format === 'mcq')!
    expect(gradeQuestion(q, q.answer as string).correct).toBe(true)
    const exam = assembleExam(bank, { kind: 'quiz', targetPoints: 10, seed: 3 })
    const res = gradeExam(exam.questions, {}, s)
    expect(res.percent).toBe(0)
    expect(res.weakTopics.length).toBeGreaterThan(0)
  })
})

describe('scoring', () => {
  it('scores transcription accuracy', () => {
    const r = scoreTranscription('The office opens at eight in the morning.', 'The office open at eight in morning today')
    expect(r.errors).toBe(3)
    expect(r.substitutions).toBe(1)
    expect(r.omissions).toBe(1)
    expect(r.insertions).toBe(1)
    expect(r.accuracy).toBeCloseTo(62.5)
  })
  it('lenient identification matching', () => {
    expect(answersMatch('Subpoena duces tecum', 'subpena duces tecum')).toBe(true)
    expect(answersMatch('Kaizen', 'Seiri')).toBe(false)
    expect(answersMatch('Kaizen', 'Kaizan')).toBe(true)
    expect(answersMatch('Data Privacy Act', 'data privacy act')).toBe(true)
  })
  it('typing speed', () => {
    expect(typingSpeed('x'.repeat(1000), 300, 10)).toEqual({ gross: 40, net: 38 })
  })
})

describe('planner', () => {
  it('prioritizes nearer exam and adds exam-eve review', () => {
    const start = new Date(2026, 0, 5)
    const tasks = generatePlan(
      [
        { id: 'a', userId: 'u', name: 'Records', difficulty: 3, examDate: '2026-01-08' },
        { id: 'b', userId: 'u', name: 'Ethics', difficulty: 3, examDate: '2026-02-20' },
      ],
      { start, days: 7, minutesByWeekday: [0, 120, 120, 120, 120, 120, 60], sessionLength: 30, completedTopicKeys: new Set(), catalog: PROVISIONAL_SUBJECTS, userId: 'u' },
    )
    const mon = tasks.filter((t) => t.date === '2026-01-05')
    expect(mon.filter((t) => t.subjectName === 'Records').length).toBeGreaterThan(mon.filter((t) => t.subjectName === 'Ethics').length)
    expect(tasks.some((t) => t.date === '2026-01-07' && t.title.startsWith('Exam-eve'))).toBe(true)
    expect(tasks.some((t) => t.date === '2026-01-08' && t.subjectName === 'Records')).toBe(false)
  })
})
