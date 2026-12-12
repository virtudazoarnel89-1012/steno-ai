// AI Professor client. Calls the Supabase Edge Function (the API key stays on the server).
// When AI is unavailable (demo mode, no key, offline, or daily limit), STENO answers from built-in study notes.
import { repo } from './repo'
import type { Language, Profile, Subject, TeachingMode } from './types'
import { STENO_LESSONS } from '../content/steno/lessons'
import { answersMatch, normalizeAnswer } from './scoring'

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

let aiDisabledReason: string | null = repo.mode === 'demo' ? 'Demo mode (no server). STENO is answering from built-in study notes.' : null

export const aiStatus = () => ({ available: !aiDisabledReason, reason: aiDisabledReason })

async function endpoint() {
  const url = import.meta.env.VITE_SUPABASE_URL as string
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string
  const { data } = await repo.supabase!.auth.getSession()
  return { url: `${url}/functions/v1/steno-professor`, headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${data.session?.access_token ?? key}` } }
}

export async function streamChat(
  args: { messages: ChatTurn[]; language: Language; mode: TeachingMode; context?: string; profile?: Partial<Profile> },
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<'ai' | 'offline'> {
  if (!aiDisabledReason && repo.mode === 'supabase') {
    try {
      const { url, headers } = await endpoint()
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ action: 'chat', ...args }), signal })
      if (res.ok && res.body) {
        const reader = res.body.getReader()
        const dec = new TextDecoder()
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          onText(dec.decode(value, { stream: true }))
        }
        return 'ai'
      }
      const err = await res.json().catch(() => ({ error: res.statusText }))
      if (res.status === 503 || res.status === 404) aiDisabledReason = 'AI is not configured on the server yet. STENO is answering from built-in study notes.'
      if (res.status === 429) onText(`_${err.error}_\n\n`)
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'ai'
      onText('_Could not reach the AI service. Answering from built-in study notes._\n\n')
    }
  }
  onText(offlineAnswer(args.messages, args.language, args.mode))
  return 'offline'
}

export async function aiJSON<T>(action: 'generate_questions' | 'grade' | 'parse_curriculum', payload: Record<string, unknown>): Promise<T> {
  if (repo.mode !== 'supabase') throw new Error('AI features need the Supabase backend with an Anthropic API key configured on the server.')
  const { url, headers } = await endpoint()
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ action, ...payload }) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'AI request failed')
  return data as T
}

// ───────────────────────── Offline professor ─────────────────────────
interface Doc {
  title: string
  source: string
  text: string
  notes: string[]
  examples: string[]
  terms: [string, string][]
}
let catalogDocs: Doc[] = []

export function indexForOffline(subjects: Subject[]) {
  const docs: Doc[] = []
  for (const s of subjects)
    for (const t of s.content.topics)
      docs.push({ title: t.title, source: `${s.code} ${s.title}`, text: t.explain, notes: t.notes, examples: t.examples, terms: s.content.glossary.filter((g) => g[2] === t.id).map(([a, b]) => [a, b]) })
  for (const l of STENO_LESSONS) docs.push({ title: `Lesson ${l.no}: ${l.title}`, source: 'Stenography Learning Center', text: `${l.beginner}\n\n${l.detailed}`, notes: l.keyPoints, examples: l.examples, terms: l.glossary })
  catalogDocs = docs
}

const STOP = new Set('what is the a an of to in and or for on with how why does do explain define meaning describe ano ang ng sa mga ba po paano bakit kahulugan please about can you me give tell'.split(' '))
const tokens = (s: string) => normalizeAnswer(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w))

function search(q: string) {
  const qt = tokens(q)
  if (!qt.length) return []
  return catalogDocs
    .map((d) => {
      const title = normalizeAnswer(d.title)
      const body = normalizeAnswer(d.text + ' ' + d.terms.map((t) => t.join(' ')).join(' '))
      let score = 0
      for (const w of qt) {
        if (title.includes(w)) score += 4
        if (body.includes(w)) score += 1
        for (const [term] of d.terms) if (normalizeAnswer(term).includes(w)) score += 3
      }
      return { d, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
}

const PHRASE: Record<Language, { intro: string; notes: string; example: string; terms: string; more: string; none: string; practice: string; right: string; wrong: string }> = {
  en: { intro: 'Here is what our study notes say', notes: 'Key points', example: 'Example', terms: 'Key terms', more: 'Related lessons you can open', none: "I couldn't find that in the built-in notes. Try another keyword (for example: \"Pitman vowels\", \"records life cycle\", \"minutes\"), or connect the AI server for full answers.", practice: 'Practice question', right: 'Correct! Great job.', wrong: 'Not quite.' },
  fil: { intro: 'Narito ang paliwanag mula sa ating study notes', notes: 'Mahahalagang punto', example: 'Halimbawa', terms: 'Mahahalagang termino', more: 'Mga kaugnay na aralin', none: 'Hindi ko ito nakita sa built-in notes. Subukan ang ibang keyword (hal. "Pitman vowels", "records life cycle", "minutes"), o ikonekta ang AI server para sa buong sagot.', practice: 'Tanong para sa pagsasanay', right: 'Tama! Magaling.', wrong: 'Hindi pa tama.' },
  taglish: { intro: 'Ito ang sinasabi ng ating study notes', notes: 'Key points na dapat tandaan', example: 'Example', terms: 'Key terms', more: 'Related lessons na pwede mong buksan', none: 'Wala ito sa built-in notes natin. Try ng ibang keyword (e.g., "Pitman vowels", "records life cycle", "minutes"), o i-connect ang AI server para sa full answers.', practice: 'Practice question', right: 'Tama! Ang galing mo.', wrong: 'Medyo mali pa.' },
}

let pendingPractice: { q: string; a: string; why: string } | null = null

function practiceQuestion(lang: Language, topic?: Doc): string {
  const pool = topic ? [topic] : catalogDocs
  const d = pool[Math.floor(Math.random() * pool.length)]
  if (!d || !d.terms.length) return PHRASE[lang].none
  const [term, def] = d.terms[Math.floor(Math.random() * d.terms.length)]
  pendingPractice = { q: def, a: term, why: `${term}: ${def}` }
  return `**${PHRASE[lang].practice}** _(${d.title})_\n\nIdentify the term: "${def}"\n\n_Type your answer below._`
}

export function offlineAnswer(messages: ChatTurn[], lang: Language, mode: TeachingMode): string {
  const P = PHRASE[lang]
  const last = messages[messages.length - 1]?.content ?? ''
  if (mode === 'practice' && pendingPractice) {
    const p = pendingPractice
    pendingPractice = null
    const ok = answersMatch(p.a, last)
    return `${ok ? `✅ ${P.right}` : `❌ ${P.wrong} The answer is **${p.a}**.`}\n\n${p.why}\n\n---\n${practiceQuestion(lang)}`
  }
  const hits = search(last)
  if (mode === 'practice') return practiceQuestion(lang, hits[0]?.d)
  if (!hits.length) return P.none
  const d = hits[0].d
  const paras = d.text.split('\n\n')
  const body = mode === 'beginner' ? paras.slice(0, 1) : mode === 'exam' ? [] : paras
  let out = `### ${d.title}\n_${P.intro} — ${d.source}_\n\n${body.join('\n\n')}\n\n**${P.notes}:**\n${d.notes.map((n) => `- ${n}`).join('\n')}\n`
  if (d.examples.length && mode !== 'exam') out += `\n**${P.example}:** ${d.examples[0]}\n`
  if (d.terms.length && (mode === 'exam' || mode === 'professor' || mode === 'college')) out += `\n**${P.terms}:**\n${d.terms.slice(0, 8).map(([t, x]) => `- **${t}** — ${x}`).join('\n')}\n`
  if (mode === 'exam') {
    const qs = d.terms.slice(0, 3)
    out += `\n**Practice questions** (practice only, not actual exam items):\n${qs.map(([, x], i) => `${i + 1}. ${x} → ______`).join('\n')}\n\n**Answer key** (try first, then check)\n${qs.map(([t], i) => `${i + 1}. ${t}`).join('\n')}\n`
  }
  if (hits.length > 1) out += `\n**${P.more}:** ${hits.slice(1, 4).map((h) => h.d.title).join(' · ')}\n`
  return out
}
