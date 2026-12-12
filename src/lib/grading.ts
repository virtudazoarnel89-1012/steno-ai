import type { Question, Subject } from './types'
import { answersMatch, keywordCoverage, scoreTranscription } from './scoring'

export type Response = string | string[] | Record<string, string> | { checked: string[] } | undefined

export interface GradedItem {
  question: Question
  response: Response
  earned: number
  possible: number
  correct: boolean
  feedback: string
  /** Essays/practicals are scored by rubric and should be reviewed by an instructor or STENO. */
  provisional?: boolean
}

export function gradeQuestion(q: Question, r: Response): GradedItem {
  const possible = q.points
  const done = (earned: number, feedback: string, provisional = false): GradedItem => ({
    question: q,
    response: r,
    earned: Math.round(earned * 10) / 10,
    possible,
    correct: earned >= possible,
    feedback,
    provisional,
  })
  switch (q.format) {
    case 'mcq':
    case 'tf': {
      const ok = typeof r === 'string' && r === q.answer
      return done(ok ? possible : 0, ok ? 'Correct.' : `Correct answer: ${q.answer}`)
    }
    case 'identification':
    case 'fill': {
      const ok = typeof r === 'string' && answersMatch(String(q.answer), r)
      return done(ok ? possible : 0, ok ? 'Correct.' : `Correct answer: ${q.answer}`)
    }
    case 'matching': {
      const map = (r && typeof r === 'object' && !Array.isArray(r) ? r : {}) as Record<string, string>
      let earned = 0
      q.pairs!.forEach((p, i) => {
        if (map[String(i)] === p.right) earned++
      })
      return done(earned, earned === q.pairs!.length ? 'All pairs correct.' : `${earned}/${q.pairs!.length} pairs correct.`)
    }
    case 'enumeration': {
      const expected = q.answer as string[]
      const given = (Array.isArray(r) ? r : typeof r === 'string' ? r.split(/\n|;|,/) : []).map((s) => s.trim()).filter(Boolean)
      const remaining = expected.slice()
      let hits = 0
      for (const gv of given) {
        const idx = remaining.findIndex((e) => answersMatch(e, gv) || keywordCoverage([e], gv).coverage === 1)
        if (idx >= 0) {
          hits++
          remaining.splice(idx, 1)
        }
      }
      const earned = Math.min(possible, (hits / expected.length) * possible)
      return done(earned, remaining.length ? `Missing: ${remaining.join('; ')}` : 'Complete list.')
    }
    case 'short':
    case 'essay': {
      const text = typeof r === 'string' ? r : ''
      const minWords = q.format === 'essay' ? 80 : 15
      const words = text.split(/\s+/).filter(Boolean).length
      const { coverage, missing } = keywordCoverage(q.keywords ?? [], text)
      const lengthFactor = Math.min(1, words / minWords)
      const earned = possible * (0.7 * coverage + 0.3 * lengthFactor)
      const fb = `Rubric coverage ${Math.round(coverage * 100)}%, ${words} words.` + (missing.length ? ` Consider discussing: ${missing.join(', ')}.` : '')
      return done(earned, fb, q.format === 'essay')
    }
    case 'practical': {
      const checked = r && typeof r === 'object' && 'checked' in r ? (r as { checked: string[] }).checked : []
      const list = q.keywords ?? []
      const earned = list.length ? (checked.length / list.length) * possible : 0
      return done(earned, `${checked.length}/${list.length} checklist items completed (self-assessed).`, true)
    }
    case 'dictation':
    case 'transcription': {
      const rep = scoreTranscription(q.passage ?? '', typeof r === 'string' ? r : '')
      // 95%+ accuracy earns full points; scale down linearly to 0 at 70%.
      const earned = rep.accuracy >= 95 ? possible : Math.max(0, ((rep.accuracy - 70) / 25) * possible)
      return done(earned, `Accuracy ${rep.accuracy}% — ${rep.omissions} omitted, ${rep.substitutions} wrong, ${rep.insertions} extra words.`)
    }
  }
}

export interface ExamResult {
  items: GradedItem[]
  score: number
  total: number
  percent: number
  topicStats: { topicId: string; title: string; earned: number; possible: number; percent: number }[]
  weakTopics: { topicId: string; title: string; percent: number }[]
}

export function gradeExam(questions: Question[], responses: Record<string, Response>, subject?: Subject): ExamResult {
  const items = questions.map((q) => gradeQuestion(q, responses[q.id]))
  const score = Math.round(items.reduce((s, i) => s + i.earned, 0) * 10) / 10
  const total = items.reduce((s, i) => s + i.possible, 0)
  const byTopic = new Map<string, { earned: number; possible: number }>()
  items.forEach((i) => {
    const t = byTopic.get(i.question.topicId) ?? { earned: 0, possible: 0 }
    t.earned += i.earned
    t.possible += i.possible
    byTopic.set(i.question.topicId, t)
  })
  const title = (id: string) => subject?.content.topics.find((t) => t.id === id)?.title ?? id.replace(/[-_]/g, ' ')
  const topicStats = [...byTopic.entries()].map(([topicId, v]) => ({ topicId, title: title(topicId), ...v, percent: Math.round((v.earned / Math.max(v.possible, 1)) * 100) }))
  const weakTopics = topicStats.filter((t) => t.percent < 75).sort((a, b) => a.percent - b.percent).map(({ topicId, title, percent }) => ({ topicId, title, percent }))
  return { items, score, total, percent: total ? Math.round((score / total) * 100) : 0, topicStats, weakTopics }
}

/** Philippine-style transmutation commonly used in colleges (75 = passing). Schools differ; this is a guide. */
export function letterRemark(percent: number): string {
  if (percent >= 90) return 'Excellent'
  if (percent >= 85) return 'Very Good'
  if (percent >= 80) return 'Good'
  if (percent >= 75) return 'Passed'
  return 'Needs Improvement'
}
