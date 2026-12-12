// AI Study Planner engine (deterministic, works offline).
// Prioritizes difficult subjects and upcoming examinations, then spreads review sessions.
import type { PlannerSubject, StudyTask, Subject } from './types'
import { uid } from './repo'

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export const daysBetween = (a: Date, b: Date) => Math.round((parseISO(iso(b)).getTime() - parseISO(iso(a)).getTime()) / 86400000)

export interface PlanOptions {
  start: Date
  days: number // 7 for weekly, 30 for monthly
  /** Minutes available per weekday, index 0 = Sunday. */
  minutesByWeekday: number[]
  sessionLength: number // minutes per study block, e.g. 30
  completedTopicKeys: Set<string> // `${subjectId}:${topicId}`
  catalog: Subject[]
  userId: string
}

/** Priority score: harder subjects and nearer exams get more time. */
export function priority(s: PlannerSubject, day: Date): number {
  const diff = Math.min(5, Math.max(1, s.difficulty))
  let urgency = 0.6
  if (s.examDate) {
    const d = daysBetween(day, parseISO(s.examDate))
    if (d < 0) urgency = 0.15 // exam already passed: light maintenance only
    else if (d === 0) urgency = 0 // exam day: no new study blocks
    else urgency = 1 + 6 / (d + 1)
  }
  return diff * urgency
}

export function generatePlan(subjects: PlannerSubject[], opts: PlanOptions): StudyTask[] {
  const tasks: StudyTask[] = []
  if (!subjects.length) return tasks
  const nextTopic = new Map<string, number>()
  const topicFor = (s: PlannerSubject): string => {
    const subj = s.subjectId ? opts.catalog.find((c) => c.id === s.subjectId) : undefined
    if (!subj) return `Review notes and practice questions for ${s.name}`
    const pending = subj.content.topics.filter((t) => !opts.completedTopicKeys.has(`${subj.id}:${t.id}`))
    if (!pending.length) return `Mixed review: practice exam for ${subj.title}`
    const i = nextTopic.get(s.id) ?? 0
    nextTopic.set(s.id, i + 1)
    const t = pending[i % pending.length]
    return `Study: ${t.title}`
  }
  for (let k = 0; k < opts.days; k++) {
    const day = addDays(opts.start, k)
    const date = iso(day)
    let budget = opts.minutesByWeekday[day.getDay()] ?? 0
    if (budget <= 0) continue
    // Exam-eve rule: the day before an exam is a full review for that subject.
    const eve = subjects.filter((s) => s.examDate && daysBetween(day, parseISO(s.examDate)) === 1)
    for (const s of eve) {
      const m = Math.min(budget, Math.max(opts.sessionLength, Math.round(budget * 0.6)))
      tasks.push(mk(opts.userId, date, s, `Exam-eve review: take a mock exam and re-read weak topics (${s.examLabel ?? 'exam'} tomorrow)`, m))
      budget -= m
    }
    const blocks = Math.floor(budget / opts.sessionLength)
    if (blocks <= 0) continue
    const scored = subjects
      .filter((s) => !eve.includes(s))
      .map((s) => ({ s, p: priority(s, day) }))
      .filter((x) => x.p > 0)
      .sort((a, b) => b.p - a.p)
    if (!scored.length) continue
    // Allocate blocks proportionally to priority (largest remainder), at least one block for the top subject.
    const totalP = scored.reduce((a, b) => a + b.p, 0)
    const raw = scored.map((x) => (x.p / totalP) * blocks)
    const alloc = raw.map(Math.floor)
    let left = blocks - alloc.reduce((a, b) => a + b, 0)
    raw.map((r, i) => ({ i, f: r - Math.floor(r) }))
      .sort((a, b) => b.f - a.f)
      .forEach(({ i }) => {
        if (left > 0) {
          alloc[i]++
          left--
        }
      })
    scored.forEach((x, i) => {
      for (let b = 0; b < alloc[i]; b++) {
        // Every third block of a subject is spaced retrieval practice instead of new material.
        const title = b % 3 === 2 ? `Practice quiz & flashcards: ${x.s.name}` : topicFor(x.s)
        tasks.push(mk(opts.userId, date, x.s, title, opts.sessionLength))
      }
    })
  }
  return tasks
}

function mk(userId: string, date: string, s: PlannerSubject, title: string, minutes: number): StudyTask {
  return { id: uid(), userId, date, subjectName: s.name, subjectId: s.subjectId, title, minutes, done: false, source: 'auto' }
}

export function recommendations(subjects: PlannerSubject[], weak: { subjectTitle: string; topic: string; percent: number }[], today: Date): string[] {
  const recs: string[] = []
  const upcoming = subjects.filter((s) => s.examDate && daysBetween(today, parseISO(s.examDate)) >= 0).sort((a, b) => a.examDate!.localeCompare(b.examDate!))
  upcoming.slice(0, 3).forEach((s) => {
    const d = daysBetween(today, parseISO(s.examDate!))
    recs.push(d === 0 ? `Today is your ${s.name} ${s.examLabel ?? 'exam'}. Rest well, review summaries only, and arrive early.` : d <= 3 ? `${s.name} ${s.examLabel ?? 'exam'} is in ${d} day(s): do one timed mock exam per day and focus on weak topics.` : `${s.name} ${s.examLabel ?? 'exam'} is in ${d} days: finish new lessons first, then switch to review in the last 3 days.`)
  })
  const hard = subjects.filter((s) => s.difficulty >= 4)
  if (hard.length) recs.push(`Schedule ${hard.map((h) => h.name).join(', ')} at your most alert time of day; they are marked as difficult.`)
  weak.slice(0, 3).forEach((w) => recs.push(`Re-study "${w.topic}" in ${w.subjectTitle} (last score ${w.percent}%). Read the notes, then retake a 10-item quiz.`))
  if (!recs.length) recs.push('Add your subjects and exam dates so STENO can build a schedule for you.')
  return recs
}
