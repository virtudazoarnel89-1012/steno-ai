// Transcription / typing accuracy scoring and answer normalization.

export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9ñ'\s-]/g, ' ')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

export type DiffOp =
  | { op: 'ok'; expected: string; typed: string }
  | { op: 'sub'; expected: string; typed: string }
  | { op: 'del'; expected: string } // omitted by the student
  | { op: 'ins'; typed: string } // extra word inserted by the student

/** Word-level Levenshtein alignment (standard transcription scoring). */
export function alignWords(expectedText: string, typedText: string): DiffOp[] {
  const a = normalizeWords(expectedText)
  const b = normalizeWords(typedText)
  const n = a.length
  const m = b.length
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = 0; i <= n; i++) dp[i][0] = i
  for (let j = 0; j <= m; j++) dp[0][j] = j
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  const ops: DiffOp[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      ops.push({ op: 'ok', expected: a[i - 1], typed: b[j - 1] })
      i--
      j--
    } else if (j > 0 && dp[i][j] === dp[i][j - 1] + 1) {
      ops.push({ op: 'ins', typed: b[j - 1] })
      j--
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.push({ op: 'del', expected: a[i - 1] })
      i--
    } else {
      ops.push({ op: 'sub', expected: a[i - 1], typed: b[j - 1] })
      i--
      j--
    }
  }
  return ops.reverse()
}

export interface AccuracyReport {
  expectedWords: number
  typedWords: number
  correct: number
  substitutions: number
  omissions: number
  insertions: number
  errors: number
  /** 0..100, (N - errors) / N, floored at 0. */
  accuracy: number
  ops: DiffOp[]
}

export function scoreTranscription(expected: string, typed: string): AccuracyReport {
  const ops = alignWords(expected, typed)
  const expectedWords = normalizeWords(expected).length
  const typedWords = normalizeWords(typed).length
  let correct = 0
  let substitutions = 0
  let omissions = 0
  let insertions = 0
  for (const o of ops) {
    if (o.op === 'ok') correct++
    else if (o.op === 'sub') substitutions++
    else if (o.op === 'del') omissions++
    else insertions++
  }
  const errors = substitutions + omissions + insertions
  const accuracy = expectedWords === 0 ? 0 : Math.max(0, Math.round(((expectedWords - errors) / expectedWords) * 1000) / 10)
  return { expectedWords, typedWords, correct, substitutions, omissions, insertions, errors, accuracy, ops }
}

/** Typing speed. Gross WPM = (characters / 5) / minutes. Net WPM = gross − (errors / minutes). */
export function typingSpeed(typed: string, seconds: number, errors: number) {
  const minutes = Math.max(seconds, 1) / 60
  const gross = typed.length / 5 / minutes
  const net = Math.max(0, gross - errors / minutes)
  return { gross: Math.round(gross), net: Math.round(net) }
}

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[b.length]
}

export function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^(the|a|an)\s+/, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Lenient match for identification / fill-in answers: tolerates small spelling slips. */
export function answersMatch(expected: string, given: string): boolean {
  const e = normalizeAnswer(expected)
  const g = normalizeAnswer(given)
  if (!g) return false
  if (e === g) return true
  // accept answers given without a parenthetical, e.g. "Records Management (RM)" vs "records management"
  const eCore = normalizeAnswer(expected.replace(/\(.*?\)/g, ''))
  if (eCore === g) return true
  const abbrev = expected.match(/\(([^)]+)\)/)?.[1]
  if (abbrev && normalizeAnswer(abbrev) === g) return true
  const tolerance = e.length <= 5 ? 0 : e.length <= 10 ? 1 : 2
  return levenshtein(eCore || e, g) <= tolerance
}

/** Keyword coverage for short answers and essays (0..1). */
export function keywordCoverage(keywords: string[], text: string): { coverage: number; found: string[]; missing: string[] } {
  const t = normalizeAnswer(text)
  const found: string[] = []
  const missing: string[] = []
  for (const k of keywords) {
    const nk = normalizeAnswer(k)
    const stem = nk.length > 5 ? nk.slice(0, nk.length - 2) : nk
    if (t.includes(stem)) found.push(k)
    else missing.push(k)
  }
  return { coverage: keywords.length ? found.length / keywords.length : 0, found, missing }
}
