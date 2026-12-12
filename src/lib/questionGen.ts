// Automated examination generator.
// Builds a question bank from a subject's glossary, enumerations, topics, essays and practicals,
// then assembles exams that follow the 30% easy / 40% moderate / 30% difficult distribution.
import type { Difficulty, ExamKind, Question, QuestionFormat, Subject } from './types'

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const STOP = new Set(['which', 'their', 'there', 'about', 'these', 'those', 'where', 'within', 'without', 'through', 'between', 'usually', 'because', 'should', 'other', 'being', 'using', 'used', 'that', 'with', 'from', 'into', 'such', 'when', 'while', 'person', 'something', 'process', 'written', 'writing'])

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const trimDot = (s: string) => s.replace(/\.\s*$/, '')

function pickDistractors<T>(pool: T[], exclude: T, n: number, rnd: () => number): T[] {
  return shuffle(pool.filter((x) => x !== exclude), rnd).slice(0, n)
}

/** Generate the full question bank for one subject (deterministic). */
export function generateBank(subject: Subject): Question[] {
  const rnd = mulberry32(hash(subject.id))
  const c = subject.content
  const out: Question[] = []
  const g = c.glossary
  const terms = g.map((x) => x[0])
  const defs = g.map((x) => x[1])
  const topicTitle = (id: string) => c.topics.find((t) => t.id === id)?.title ?? 'General'
  let n = 0
  const id = (f: string) => `${subject.id}-${f}-${n++}`
  const base = (topicId: string, format: QuestionFormat, difficulty: Difficulty) => ({ subjectId: subject.id, topicId, format, difficulty, source: 'generated' as const })

  g.forEach(([term, def, topicId], idx) => {
    const t = topicTitle(topicId)
    // 1) MCQ: definition → term (moderate)
    if (terms.length >= 4) {
      const ds = pickDistractors(terms, term, 3, rnd)
      out.push({
        ...base(topicId, 'mcq', 'moderate'),
        id: id('mcqd'),
        prompt: `Which term is described by the following? "${trimDot(def)}."`,
        choices: shuffle([term, ...ds], rnd),
        answer: term,
        explanation: `"${term}" is correct: ${trimDot(def)}. ` + ds.map((d) => `"${d}" is different — ${lc(trimDot(defs[terms.indexOf(d)]))}.`).join(' ') + ` (Topic: ${t})`,
        points: 1,
      })
      // 2) MCQ: term → definition (easy)
      const dd = pickDistractors(defs, def, 3, rnd)
      out.push({
        ...base(topicId, 'mcq', 'easy'),
        id: id('mcqt'),
        prompt: `What best describes "${term}"?`,
        choices: shuffle([def, ...dd], rnd),
        answer: def,
        explanation: `${term}: ${def} The other choices describe ${dd.map((d) => `"${terms[defs.indexOf(d)]}"`).join(', ')}. (Topic: ${t})`,
        points: 1,
      })
    }
    // 3) True statement (easy)
    out.push({
      ...base(topicId, 'tf', 'easy'),
      id: id('tft'),
      prompt: `${term} — ${lc(trimDot(def))}.`,
      answer: 'True',
      explanation: `True. This is the accepted description of ${term}. (Topic: ${t})`,
      points: 1,
    })
    // 4) False statement: swap with another definition (moderate)
    if (g.length > 1) {
      const other = g[(idx + 1 + Math.floor(rnd() * (g.length - 1))) % g.length]
      if (other[0] !== term) {
        out.push({
          ...base(topicId, 'tf', 'moderate'),
          id: id('tff'),
          prompt: `${term} — ${lc(trimDot(other[1]))}.`,
          answer: 'False',
          explanation: `False. That statement describes "${other[0]}". ${term} actually refers to: ${lc(trimDot(def))}. (Topic: ${t})`,
          points: 1,
        })
      }
    }
    // 5) Identification (difficult)
    out.push({
      ...base(topicId, 'identification', 'difficult'),
      id: id('idn'),
      prompt: `${trimDot(def)}.`,
      answer: term,
      explanation: `The answer is "${term}". ${term}: ${def} (Topic: ${t})`,
      points: 1,
    })
    // 6) Fill in the blank: blank a key word of the definition (difficult)
    const words = def.split(/\s+/)
    let best = -1
    words.forEach((w, i) => {
      const clean = w.replace(/[^A-Za-zñÑ-]/g, '')
      if (clean.length >= 6 && !STOP.has(clean.toLowerCase()) && (best < 0 || clean.length > words[best].replace(/[^A-Za-z-]/g, '').length)) best = i
    })
    if (best >= 0) {
      const ans = words[best].replace(/[^A-Za-zñÑ-]/g, '')
      const blanked = words.map((w, i) => (i === best ? w.replace(ans, '________') : w)).join(' ')
      out.push({
        ...base(topicId, 'fill', 'difficult'),
        id: id('fil'),
        prompt: `${term}: ${blanked}`,
        answer: ans,
        explanation: `Complete statement — ${term}: ${def} (Topic: ${t})`,
        points: 1,
      })
    }
  })

  // 7) Matching type: groups of 5 (moderate)
  const groups: (typeof g)[] = []
  const shuffled = shuffle(g, rnd)
  for (let i = 0; i + 5 <= shuffled.length; i += 5) groups.push(shuffled.slice(i, i + 5))
  groups.forEach((grp) => {
    const pairs = grp.map(([term, def]) => ({ left: trimDot(def), right: term }))
    out.push({
      ...base(grp[0][2], 'matching', 'moderate'),
      id: id('mat'),
      prompt: 'Match each description in Column A with the correct term in Column B.',
      pairs,
      choices: shuffle(pairs.map((p) => p.right), rnd),
      answer: pairs.map((p) => p.right),
      explanation: pairs.map((p) => `${p.right} → ${p.left}`).join('; '),
      points: pairs.length,
    })
  })

  // 8) Enumeration (difficult)
  c.enumerations.forEach((e) => {
    out.push({
      ...base(e.topicId, 'enumeration', 'difficult'),
      id: id('enu'),
      prompt: e.prompt,
      answer: e.answers,
      explanation: `Expected items (any order): ${e.answers.join('; ')}. (Topic: ${topicTitle(e.topicId)})`,
      points: Math.min(e.answers.length, 5),
    })
  })

  // 9) Short answer per topic (moderate) — rubric from topic glossary terms + notes
  c.topics.forEach((tp) => {
    const kw = g.filter((x) => x[2] === tp.id).map((x) => x[0]).slice(0, 4)
    if (kw.length < 2) return
    out.push({
      ...base(tp.id, 'short', 'moderate'),
      id: id('sho'),
      prompt: `In 2–4 sentences, explain the key ideas of "${tp.title}". Use the correct terms.`,
      answer: tp.notes.slice(0, 3).join(' '),
      keywords: kw,
      explanation: `A strong answer mentions: ${kw.join(', ')}. Model answer: ${tp.notes.slice(0, 3).join(' ')}`,
      points: 2,
    })
  })

  // 10) Essay (difficult)
  c.essays.forEach((e) =>
    out.push({
      ...base(e.topicId, 'essay', 'difficult'),
      id: id('ess'),
      prompt: e.prompt,
      answer: '',
      keywords: e.keywords,
      explanation: `Rubric — a complete essay discusses: ${e.keywords.join(', ')}. Organize it with an introduction, body with examples, and conclusion.`,
      points: 5,
    }),
  )

  // 11) Practical (difficult)
  c.practicals.forEach((p) =>
    out.push({
      ...base(p.topicId, 'practical', 'difficult'),
      id: id('pra'),
      prompt: p.task,
      answer: '',
      keywords: p.checklist,
      explanation: `Checklist: ${p.checklist.join('; ')}.`,
      points: 5,
    }),
  )
  return out
}

/** Dictation / shorthand transcription items built from passages (stenography subjects). */
export function passageQuestions(subjectId: string, passages: { id: string; title: string; text: string; wpm: number; topicId?: string }[]): Question[] {
  const out: Question[] = []
  passages.forEach((p) => {
    out.push({
      id: `${subjectId}-dict-${p.id}`,
      subjectId,
      topicId: p.topicId ?? 'dictation',
      format: 'dictation',
      difficulty: 'difficult',
      prompt: `Dictation Examination — "${p.title}" at ${p.wpm} wpm. Press Play, listen, and type exactly what you hear.`,
      passage: p.text,
      wpm: p.wpm,
      answer: p.text,
      explanation: 'Scored by word-level transcription accuracy (omissions, substitutions and insertions count as errors).',
      points: 5,
      source: 'generated',
    })
    out.push({
      id: `${subjectId}-tran-${p.id}`,
      subjectId,
      topicId: p.topicId ?? 'transcription',
      format: 'transcription',
      difficulty: 'difficult',
      prompt: `Shorthand Transcription Examination — "${p.title}" at ${p.wpm} wpm. Write the dictation in shorthand on paper (Gregg or Pitman, the system your class uses). When it ends, transcribe your notes into the box.`,
      passage: p.text,
      wpm: p.wpm,
      answer: p.text,
      explanation: 'Your transcript is compared with the original passage. Most schools require 95% or higher accuracy for a passing transcript.',
      points: 5,
      source: 'generated',
    })
  })
  return out
}

export const FORMAT_LABEL: Record<QuestionFormat, string> = {
  mcq: 'Multiple Choice',
  tf: 'True or False',
  identification: 'Identification',
  matching: 'Matching Type',
  fill: 'Fill in the Blanks',
  enumeration: 'Enumeration',
  short: 'Short Answer',
  essay: 'Essay',
  practical: 'Practical Examination',
  dictation: 'Dictation Examination',
  transcription: 'Shorthand Transcription Examination',
}

export const FORMAT_INSTRUCTIONS: Record<QuestionFormat, string> = {
  mcq: 'Choose the letter of the best answer.',
  tf: 'Write TRUE if the statement is correct and FALSE if it is not.',
  identification: 'Identify the term described by each statement.',
  matching: 'Match Column A with Column B. Each correct pair earns one point.',
  fill: 'Supply the missing word to complete each statement.',
  enumeration: 'List the items asked. Order does not matter. One point per correct item.',
  short: 'Answer briefly in 2–4 sentences using the correct terms.',
  essay: 'Write a well-organized essay (introduction, body, conclusion). Scored with a keyword rubric; review with your instructor or STENO.',
  practical: 'Perform the task and check each rubric item you completed honestly.',
  dictation: 'Listen to the dictation and type exactly what you hear.',
  transcription: 'Take the dictation in shorthand on paper, then transcribe your notes.',
}

export const FORMAT_ORDER: QuestionFormat[] = ['mcq', 'tf', 'identification', 'fill', 'matching', 'enumeration', 'short', 'essay', 'practical', 'dictation', 'transcription']

export interface ExamSpec {
  kind: ExamKind
  targetPoints: number
  seed: number
  /** Restrict to these topics (personalized reviewer). */
  topicIds?: string[]
}

export const EXAM_TARGET: Record<ExamKind, number> = {
  practice50: 50,
  review100: 100,
  midterm: 100,
  final: 100,
  mock: 60,
  quiz: 10,
  steno: 20,
}

const MAX_PER_FORMAT: Partial<Record<QuestionFormat, number>> = { essay: 1, practical: 1, enumeration: 2, matching: 2, short: 3, dictation: 1, transcription: 1 }

/**
 * Assemble an exam from a bank.
 * - Difficulty split: 30% easy, 40% moderate, 30% difficult (by points), as closely as the bank allows.
 * - Midterm favors midterm-coverage topics, final favors final-coverage topics (70/30).
 * - Avoids asking about the same glossary term twice when possible.
 */
export function assembleExam(bank: Question[], spec: ExamSpec, termOf?: (topicId: string) => 'midterm' | 'final' | undefined): { questions: Question[]; totalPoints: number; distribution: Record<Difficulty, number>; note?: string } {
  const rnd = mulberry32(spec.seed)
  let pool = bank.slice()
  if (spec.topicIds?.length) pool = pool.filter((q) => spec.topicIds!.includes(q.topicId))
  if (spec.kind === 'quiz' || spec.kind === 'steno') pool = pool.filter((q) => !['essay', 'practical', 'dictation', 'transcription', 'matching'].includes(q.format))
  if (spec.kind === 'practice50' || spec.kind === 'mock') pool = pool.filter((q) => !['dictation', 'transcription'].includes(q.format) || spec.kind === 'mock')

  const preferred = (q: Question) => {
    if (!termOf || (spec.kind !== 'midterm' && spec.kind !== 'final')) return 0
    return termOf(q.topicId) === spec.kind ? 0 : 1
  }
  // shuffle then stable-sort by preference so midterm/final coverage comes first, with a 30% admixture
  const rank = new Map(pool.map((q) => [q.id, preferred(q) === 0 ? 0 : rnd() < 0.3 ? 0 : 1]))
  pool = shuffle(pool, rnd).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!)

  const target = spec.targetPoints
  const want: Record<Difficulty, number> = { easy: Math.round(target * 0.3), moderate: Math.round(target * 0.4), difficult: 0 }
  want.difficult = target - want.easy - want.moderate

  const chosen: Question[] = []
  const usedKey = new Set<string>()
  const fmtCount: Partial<Record<QuestionFormat, number>> = {}
  const got: Record<Difficulty, number> = { easy: 0, moderate: 0, difficult: 0 }
  const keyOf = (q: Question) => (['mcq', 'tf', 'identification', 'fill'].includes(q.format) ? `${q.format}:${typeof q.answer === 'string' ? q.answer : ''}:${q.prompt.slice(0, 12)}` : q.id)
  const termKey = (q: Question) => (['mcq', 'tf', 'identification', 'fill'].includes(q.format) ? q.explanation.slice(0, 40) : q.id)
  const usedTerm = new Set<string>()

  const tryAdd = (q: Question, strict: boolean, cap: number) => {
    if (chosen.includes(q)) return false
    if (usedKey.has(keyOf(q))) return false
    if (strict && usedTerm.has(termKey(q))) return false
    const max = MAX_PER_FORMAT[q.format]
    if (max !== undefined && (fmtCount[q.format] ?? 0) >= max) return false
    if (q.points > cap) return false
    chosen.push(q)
    usedKey.add(keyOf(q))
    usedTerm.add(termKey(q))
    fmtCount[q.format] = (fmtCount[q.format] ?? 0) + 1
    got[q.difficulty] += q.points
    return true
  }

  const fill = (d: Difficulty, strict: boolean) => {
    // round-robin across formats for variety
    const byFormat = new Map<QuestionFormat, Question[]>()
    pool.filter((q) => q.difficulty === d).forEach((q) => {
      if (!byFormat.has(q.format)) byFormat.set(q.format, [])
      byFormat.get(q.format)!.push(q)
    })
    const queues = [...byFormat.values()]
    let progress = true
    while (got[d] < want[d] && progress) {
      progress = false
      for (const qq of queues) {
        while (qq.length) {
          const q = qq.shift()!
          if (tryAdd(q, strict, want[d] - got[d])) {
            progress = true
            break
          }
        }
        if (got[d] >= want[d]) break
      }
    }
  }
  for (const strict of [true, false]) for (const d of ['easy', 'moderate', 'difficult'] as Difficulty[]) fill(d, strict)

  // Overflow: if one bucket ran out, fill the remaining points from any difficulty.
  let total = chosen.reduce((s, q) => s + q.points, 0)
  if (total < target) {
    for (const q of pool) {
      if (total >= target) break
      if (tryAdd(q, false, target - total)) total += q.points
    }
  }
  total = chosen.reduce((s, q) => s + q.points, 0)
  chosen.sort((a, b) => FORMAT_ORDER.indexOf(a.format) - FORMAT_ORDER.indexOf(b.format))
  const note = total < target ? `This subject's question bank currently supports ${total} of the requested ${target} items. Administrators can add questions, or STENO can generate more when AI is enabled.` : undefined
  return { questions: chosen, totalPoints: total, distribution: got, note }
}
