import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarCheck, Flame, Keyboard } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { Mascot, type Reaction } from '../components/brand/Mascot'
import { LineChart } from '../components/ui/LineChart'
import { DictationPlayer } from './Exams'
import { AccuracyView } from './StenoLesson'
import { PASSAGES, TYPING_TEXTS } from '../content/steno/passages'
import { STENO_LESSONS } from '../content/steno/lessons'
import { answersMatch, normalizeWords, scoreTranscription, typingSpeed } from '../lib/scoring'
import { mulberry32, shuffle } from '../lib/questionGen'
import { iso } from '../lib/planner'
import { uid } from '../lib/repo'
import type { StenoSession } from '../lib/types'

type Level = 'beginner' | 'intermediate' | 'advanced'
const TABS = [['daily', 'Daily'], ['recognition', 'Stroke recognition'], ['sentence', 'Sentence transcription'], ['dictation', 'Dictation'], ['typing', 'Typing test'], ['vocab', 'Vocabulary'], ['timed', 'Timed exam'], ['tracking', 'Tracking']] as const
type Tab = (typeof TABS)[number][0]
const LEVEL_WPM: Record<Level, number> = { beginner: 40, intermediate: 70, advanced: 100 }

function useRecord() {
  const { profile, recordSteno } = useStore()
  return (kind: StenoSession['kind'], level: Level, wpm: number, accuracy: number, details?: unknown) => recordSteno({ id: uid(), userId: profile!.id, kind, level, wpm, accuracy, createdAt: new Date().toISOString(), details })
}

export default function PracticeLab() {
  const [tab, setTab] = useState<Tab>('daily')
  const [level, setLevel] = useState<Level>('beginner')
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Stenography Practice Lab" subtitle="Daily drills, dictation, typing and accuracy scoring" icon={Keyboard} actions={
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200" role="radiogroup" aria-label="Level">
          {(['beginner', 'intermediate', 'advanced'] as Level[]).map((l) => <button key={l} role="radio" aria-checked={level === l} onClick={() => setLevel(l)} className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${level === l ? 'bg-brand-600 text-white' : 'text-slate-600'}`}>{l}</button>)}
        </div>
      } />
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {TABS.map(([k, v]) => <button key={k} onClick={() => setTab(k)} className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold ${tab === k ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{v}</button>)}
      </div>
      {tab === 'daily' && <Daily go={setTab} level={level} />}
      {tab === 'recognition' && <Recognition key={level} level={level} />}
      {tab === 'sentence' && <SentenceDrill key={level} level={level} />}
      {tab === 'dictation' && <Dictation key={level} level={level} />}
      {tab === 'typing' && <TypingTest key={level} level={level} />}
      {tab === 'vocab' && <Vocab key={level} level={level} />}
      {tab === 'timed' && <TimedExam key={level} level={level} />}
      {tab === 'tracking' && <Tracking />}
    </div>
  )
}

// ───────── Daily exercises & tracking ─────────
const DAILY: { kind: StenoSession['kind']; tab: Tab; label: string }[] = [
  { kind: 'recognition', tab: 'recognition', label: 'Stroke recognition drill' },
  { kind: 'transcription', tab: 'sentence', label: 'Sentence transcription (5 sentences)' },
  { kind: 'dictation', tab: 'dictation', label: 'One dictation passage' },
  { kind: 'typing', tab: 'typing', label: 'One typing test' },
  { kind: 'vocab', tab: 'vocab', label: 'Vocabulary challenge' },
]

function streak(sessions: StenoSession[]) {
  const days = new Set(sessions.map((s) => iso(new Date(s.createdAt))))
  let n = 0
  const d = new Date()
  if (!days.has(iso(d))) d.setDate(d.getDate() - 1)
  while (days.has(iso(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

function Daily({ go, level }: { go: (t: Tab) => void; level: Level }) {
  const { steno } = useStore()
  const today = iso(new Date())
  const todays = steno.filter((s) => iso(new Date(s.createdAt)) === today)
  const done = DAILY.filter((d) => todays.some((s) => s.kind === d.kind))
  const tip = STENO_LESSONS[new Date().getDate() % STENO_LESSONS.length]
  const all = done.length === DAILY.length
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <section className="card">
        <h2 className="mb-1 flex items-center gap-2 font-semibold text-brand-900"><CalendarCheck size={18} /> Today's exercises ({level})</h2>
        <p className="mb-3 text-sm text-slate-500">{done.length} of {DAILY.length} done · about 20 minutes</p>
        <ul className="space-y-2">
          {DAILY.map((d) => {
            const ok = done.includes(d)
            return (
              <li key={d.kind} className="flex items-center justify-between gap-2 rounded-xl p-3 ring-1 ring-slate-200">
                <span className={`text-sm ${ok ? 'text-slate-400 line-through' : 'font-medium'}`}>{ok ? '✅' : '⬜'} {d.label}</span>
                <button className={ok ? 'btn-ghost !py-1' : 'btn-primary !py-1'} onClick={() => go(d.tab)}>{ok ? 'Again' : 'Start'}</button>
              </li>
            )
          })}
        </ul>
        <div className="mt-4 rounded-xl bg-brand-50 p-3 text-sm"><b>Review tip of the day</b> — Lesson {tip.no}, {tip.title}: {tip.keyPoints[0]}</div>
      </section>
      <aside className="card flex flex-col items-center gap-3 text-center">
        <Mascot reaction={all ? 'celebrate' : done.length ? 'happy' : 'wave'} size={150} say={all ? 'Complete! Ang sipag mo!' : 'Konting practice lang araw-araw!'} bubbleSide="top" />
        <p className="flex items-center gap-1 text-2xl font-bold text-brand-900"><Flame className="text-orange-500" /> {streak(steno)} day streak</p>
      </aside>
    </div>
  )
}

function Tracking() {
  const { steno } = useStore()
  const byDay = useMemo(() => {
    const m = new Map<string, StenoSession[]>()
    steno.forEach((s) => {
      const d = iso(new Date(s.createdAt))
      m.set(d, [...(m.get(d) ?? []), s])
    })
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [steno])
  const acc = byDay.slice(0, 14).reverse().map(([d, ss]) => ({ label: d.slice(5), value: Math.round(ss.reduce((a, s) => a + s.accuracy, 0) / ss.length), detail: `${ss.length} session(s)` }))
  const best = (k: StenoSession['kind']) => Math.max(0, ...steno.filter((s) => s.kind === k).map((s) => s.wpm))
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Sessions', String(steno.length)], ['Best dictation', `${best('dictation')} wpm`], ['Best typing (net)', `${best('typing')} wpm`], ['Streak', `${streak(steno)} days`]].map(([l, v]) => <div key={l} className="card !p-4"><p className="text-2xl font-bold tabular-nums text-brand-900">{v}</p><p className="text-xs text-slate-500">{l}</p></div>)}
      </div>
      <section className="card"><h2 className="font-semibold text-brand-900">Average daily accuracy</h2><p className="mb-2 text-xs text-slate-500">Percent, last 14 practice days</p><LineChart data={acc} unit="%" max={100} title="Average daily accuracy" /></section>
      <section className="card overflow-x-auto">
        <h2 className="mb-2 font-semibold text-brand-900">Daily log</h2>
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Date</th><th>Exercise</th><th>Level</th><th>Speed</th><th>Accuracy</th></tr></thead>
          <tbody>{steno.slice(0, 60).map((s) => <tr key={s.id} className="border-t border-slate-100"><td className="py-1">{new Date(s.createdAt).toLocaleString()}</td><td className="capitalize">{s.kind}</td><td className="capitalize">{s.level}</td><td className="tabular-nums">{s.wpm ? `${s.wpm} wpm` : '—'}</td><td className="tabular-nums">{s.accuracy}%</td></tr>)}</tbody>
        </table>
        {!steno.length && <p className="py-4 text-center text-sm text-slate-500">No practice yet.</p>}
      </section>
    </div>
  )
}

// ───────── Stroke recognition (Gregg and Pitman kept separate) ─────────
type Stroke = { sound: string; draw: (c: string) => React.ReactNode }
const line = (x1: number, y1: number, x2: number, y2: number, w: number) => (c: string) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />
const PITMAN: Stroke[] = [
  { sound: 'P', draw: line(40, 15, 55, 65, 2) }, { sound: 'B', draw: line(40, 15, 55, 65, 7) },
  { sound: 'T', draw: line(50, 15, 50, 65, 2) }, { sound: 'D', draw: line(50, 15, 50, 65, 7) },
  { sound: 'CH', draw: line(62, 15, 42, 65, 2) }, { sound: 'J', draw: line(62, 15, 42, 65, 7) },
  { sound: 'K', draw: line(20, 40, 80, 40, 2) }, { sound: 'G', draw: line(20, 40, 80, 40, 7) },
]
const GREGG: Stroke[] = [
  { sound: 'N', draw: line(38, 45, 58, 45, 2.5) }, { sound: 'M', draw: line(18, 45, 82, 45, 2.5) },
  { sound: 'T', draw: line(42, 50, 56, 38, 2.5) }, { sound: 'D', draw: line(30, 62, 68, 24, 2.5) },
  { sound: 'A (circle)', draw: (c) => <circle cx={50} cy={40} r={16} fill="none" stroke={c} strokeWidth={2.5} /> }, { sound: 'E (circle)', draw: (c) => <circle cx={50} cy={44} r={6} fill="none" stroke={c} strokeWidth={2.5} /> },
]

function Recognition({ level }: { level: Level }) {
  const record = useRecord()
  const [system, setSystem] = useState<'gregg' | 'pitman'>('pitman')
  const total = level === 'beginner' ? 8 : level === 'intermediate' ? 12 : 16
  const set = system === 'gregg' ? GREGG : PITMAN
  const [seed, setSeed] = useState(1)
  const items = useMemo(() => { const r = mulberry32(seed * 97 + total); return Array.from({ length: total }, () => set[Math.floor(r() * set.length)]) }, [seed, set, total])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [react, setReact] = useState<Reaction>('thinking')
  const start = useRef(Date.now())
  const restart = () => { setSeed((s) => s + 1); setI(0); setScore(0); setPick(null); setReact('thinking'); start.current = Date.now() }
  const item = items[i]
  const choices = useMemo(() => (item ? shuffle(set.map((s) => s.sound), mulberry32(i * 7 + seed)) : []), [item, set, i, seed])
  const answer = (c: string) => {
    if (pick) return
    setPick(c)
    const ok = c === item.sound
    if (ok) setScore((s) => s + 1)
    setReact(ok ? 'happy' : 'oops')
    setTimeout(() => {
      setPick(null)
      if (i + 1 >= total) {
        const final = score + (ok ? 1 : 0)
        const secs = (Date.now() - start.current) / 1000
        record('recognition', level, Math.round((total / secs) * 60), Math.round((final / total) * 100), { system })
        setReact(final / total >= 0.75 ? 'celebrate' : 'oops')
      }
      setI((x) => x + 1)
    }, level === 'advanced' ? 500 : 900)
  }
  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">{(['pitman', 'gregg'] as const).map((s) => <button key={s} className={system === s ? 'btn-primary' : 'btn-ghost'} onClick={() => { setSystem(s); restart() }}>{s === 'gregg' ? 'Gregg' : 'Pitman'} strokes</button>)}</div>
        <span className={`chip ${system === 'pitman' ? '!bg-amber-50 !text-amber-800 !ring-amber-200' : ''}`}>{system === 'pitman' ? 'Pitman system only: thickness matters' : 'Gregg system only: length matters, no shading'}</span>
      </div>
      {i < total ? (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 100 80" className="h-40 w-52 rounded-2xl bg-[repeating-linear-gradient(transparent,transparent_19px,#dbe9ff_20px)] ring-1 ring-brand-100" role="img" aria-label="Shorthand stroke to identify">{item.draw('#14234d')}</svg>
            <p className="mt-1 text-xs text-slate-500">Item {i + 1} of {total} · Score {score}</p>
          </div>
          <div className="flex-1">
            <p className="mb-2 font-medium">Which sound does this {system === 'gregg' ? 'Gregg' : 'Pitman'} stroke represent?</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{choices.map((c) => <button key={c} onClick={() => answer(c)} className={`btn ring-1 ${pick ? (c === item.sound ? 'bg-emerald-50 text-emerald-800 ring-emerald-300' : c === pick ? 'bg-rose-50 text-rose-700 ring-rose-300' : 'bg-white ring-slate-200') : 'bg-white ring-slate-200 hover:bg-brand-50'}`}>{c}</button>)}</div>
            <p className="mt-3 text-xs text-slate-500">Strokes are shown in isolation for drill. Compare with your textbook's charts; proportions may vary slightly between editions.</p>
          </div>
          <Mascot reaction={react} size={90} interactive={false} showBook={false} />
        </div>
      ) : (
        <Done score={score} total={total} onAgain={restart} />
      )}
    </section>
  )
}

function Done({ score, total, onAgain, extra }: { score: number; total: number; onAgain: () => void; extra?: React.ReactNode }) {
  const pct = Math.round((score / total) * 100)
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <Mascot reaction={pct >= 75 ? 'celebrate' : 'oops'} size={130} say={pct >= 75 ? 'Ang galing!' : 'Kaya mo yan, ulitin natin!'} bubbleSide="top" />
      <p className="text-3xl font-bold tabular-nums text-brand-900">{score}/{total} · {pct}%</p>
      {extra}
      <button className="btn-primary" onClick={onAgain}>Try again</button>
    </div>
  )
}

// ───────── Sentence transcription ─────────
function SentenceDrill({ level }: { level: Level }) {
  const record = useRecord()
  const sentences = useMemo(() => shuffle(PASSAGES.filter((p) => p.level === level).flatMap((p) => p.text.match(/[^.!?]+[.!?]/g) ?? []).map((s) => s.trim()).filter((s) => s.split(' ').length >= 5), mulberry32(Date.now() % 9999)).slice(0, 5), [level])
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState('')
  const [rep, setRep] = useState<ReturnType<typeof scoreTranscription> | null>(null)
  const [results, setResults] = useState<number[]>([])
  const wpm = LEVEL_WPM[level]
  if (i >= sentences.length) {
    const avg = Math.round(results.reduce((a, b) => a + b, 0) / Math.max(1, results.length))
    return <section className="card"><Done score={results.filter((r) => r >= 95).length} total={sentences.length} onAgain={() => { setI(0); setResults([]) }} extra={<p className="text-sm text-slate-600">Average accuracy {avg}%</p>} /></section>
  }
  const check = () => {
    const r = scoreTranscription(sentences[i], typed)
    setRep(r)
    const all = [...results, r.accuracy]
    setResults(all)
    if (all.length === sentences.length) record('transcription', level, wpm, Math.round(all.reduce((a, b) => a + b, 0) / all.length))
  }
  return (
    <section className="card">
      <p className="mb-2 text-sm text-slate-600">Sentence {i + 1} of {sentences.length}. Listen, write it in shorthand, then transcribe.</p>
      <DictationPlayer key={i} text={sentences[i]} wpm={wpm} />
      <textarea className="input mt-2 min-h-20" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!rep} spellCheck={false} placeholder="Transcribe here…" />
      {rep ? <><AccuracyView rep={rep} /><button className="btn-primary mt-2" onClick={() => { setI(i + 1); setTyped(''); setRep(null) }}>Next sentence</button></> : <button className="btn-primary mt-2" disabled={!typed.trim()} onClick={check}>Check</button>}
    </section>
  )
}

// ───────── Dictation (audio) ─────────
function Dictation({ level }: { level: Level }) {
  const record = useRecord()
  const list = PASSAGES.filter((p) => p.level === level)
  const [pid, setPid] = useState(list[0]?.id)
  const p = list.find((x) => x.id === pid) ?? list[0]
  const [wpm, setWpm] = useState(p.wpm)
  const [typed, setTyped] = useState('')
  const [rep, setRep] = useState<ReturnType<typeof scoreTranscription> | null>(null)
  useEffect(() => { setWpm(p.wpm); setTyped(''); setRep(null) }, [p])
  return (
    <section className="card space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="pas">Passage</label><select id="pas" className="input" value={p.id} onChange={(e) => setPid(e.target.value)}>{list.map((x) => <option key={x.id} value={x.id}>{x.title} ({x.category}, {x.wpm} wpm)</option>)}</select></div>
        <div><label className="label" htmlFor="spd">Speed: {wpm} wpm</label><input id="spd" type="range" min={30} max={160} step={10} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} className="w-full accent-brand-600" /></div>
      </div>
      <p className="text-xs text-slate-500">{normalizeWords(p.text).length} words · about {Math.round((normalizeWords(p.text).length / wpm) * 60)} seconds. Take the dictation in shorthand (your class's system), then transcribe.</p>
      <DictationPlayer key={`${p.id}-${wpm}`} text={p.text} wpm={wpm} />
      <textarea className="input min-h-32" value={typed} onChange={(e) => setTyped(e.target.value)} spellCheck={false} placeholder="Transcribe your notes here…" />
      <button className="btn-primary" disabled={!typed.trim()} onClick={() => { const r = scoreTranscription(p.text, typed); setRep(r); record('dictation', level, r.accuracy >= 95 ? wpm : 0, r.accuracy, { passage: p.id, attemptedWpm: wpm }) }}>Score transcript</button>
      {rep && <><AccuracyView rep={rep} /><p className="text-xs text-slate-500">{rep.accuracy >= 95 ? `Passed at ${wpm} wpm. Try ${wpm + 10} wpm next.` : 'Below 95%: speed is not credited. Practice at this speed or slower.'}</p></>}
    </section>
  )
}

// ───────── Typing test ─────────
function TypingTest({ level }: { level: Level }) {
  const record = useRecord()
  const [dur, setDur] = useState(60)
  const [tIdx, setTIdx] = useState(0)
  const text = TYPING_TEXTS[level][tIdx % TYPING_TEXTS[level].length]
  const [typed, setTyped] = useState('')
  const [startAt, setStartAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [res, setRes] = useState<{ gross: number; net: number; accuracy: number; errors: number } | null>(null)
  useEffect(() => {
    if (!startAt || res) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [startAt, res])
  const elapsed = startAt ? (now - startAt) / 1000 : 0
  const finish = () => {
    const secs = Math.max(1, Math.min(dur, startAt ? (Date.now() - startAt) / 1000 : dur))
    const words = normalizeWords(typed).length
    const expected = normalizeWords(text).slice(0, Math.max(words, 1)).join(' ')
    const rep = scoreTranscription(expected, typed)
    const sp = typingSpeed(typed, secs, rep.errors)
    const r = { gross: sp.gross, net: sp.net, accuracy: rep.accuracy, errors: rep.errors }
    setRes(r)
    record('typing', level, sp.net, rep.accuracy, { gross: sp.gross, seconds: Math.round(secs) })
  }
  useEffect(() => { if (startAt && !res && elapsed >= dur) finish() })
  const reset = () => { setTyped(''); setStartAt(null); setRes(null); setTIdx((x) => x + 1) }
  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {[60, 180, 300].map((d) => <button key={d} className={dur === d ? 'btn-primary !py-1' : 'btn-ghost !py-1'} disabled={!!startAt && !res} onClick={() => setDur(d)}>{d / 60} min</button>)}
        <span className="ml-auto font-mono text-lg tabular-nums text-brand-900">{Math.max(0, Math.ceil(dur - elapsed))}s</span>
      </div>
      <p className="select-none rounded-xl bg-slate-50 p-3 font-mono text-sm leading-7" aria-label="Text to type">
        {text.split('').map((ch, i) => <span key={i} className={i < typed.length ? (typed[i] === ch ? 'text-emerald-700' : 'bg-rose-100 text-rose-700') : i === typed.length ? 'bg-brand-100' : 'text-slate-600'}>{ch}</span>)}
      </p>
      <textarea className="input min-h-28 font-mono" value={typed} disabled={!!res} onChange={(e) => { if (!startAt) setStartAt(Date.now()); setTyped(e.target.value) }} onPaste={(e) => e.preventDefault()} spellCheck={false} autoCorrect="off" autoCapitalize="off" placeholder="Start typing to begin the timer…" aria-label="Typing area" />
      {res ? (
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-brand-50 p-3">
          <Stat l="Net speed" v={`${res.net} wpm`} /><Stat l="Gross speed" v={`${res.gross} wpm`} /><Stat l="Accuracy" v={`${res.accuracy}%`} /><Stat l="Errors" v={String(res.errors)} />
          <button className="btn-primary ml-auto" onClick={reset}>New test</button>
        </div>
      ) : startAt && <button className="btn-ghost" onClick={finish}>Finish now</button>}
      <p className="text-xs text-slate-500">Gross wpm = characters ÷ 5 ÷ minutes. Net wpm = gross − errors per minute. Pasting is disabled.</p>
    </section>
  )
}
const Stat = ({ l, v }: { l: string; v: string }) => <div><p className="text-xl font-bold tabular-nums text-brand-900">{v}</p><p className="text-xs text-slate-500">{l}</p></div>

// ───────── Vocabulary challenge ─────────
function vocabPool(level: Level) {
  const lessons = STENO_LESSONS.filter((l) => level === 'advanced' || (level === 'intermediate' ? l.level !== 'advanced' : l.level === 'beginner'))
  return lessons.flatMap((l) => l.glossary.map(([t, d]) => ({ t, d, lesson: l.title })))
}
function Vocab({ level }: { level: Level }) {
  const record = useRecord()
  const [seed, setSeed] = useState(() => Date.now() % 10000)
  const pool = useMemo(() => vocabPool(level), [level])
  const items = useMemo(() => shuffle(pool, mulberry32(seed)).slice(0, 10), [pool, seed])
  const [i, setI] = useState(0)
  const [ans, setAns] = useState('')
  const [fb, setFb] = useState<null | boolean>(null)
  const [score, setScore] = useState(0)
  const mcq = level === 'beginner'
  const it = items[i]
  const choices = useMemo(() => (it ? shuffle([it.t, ...shuffle(pool.filter((p) => p.t !== it.t), mulberry32(seed + i)).slice(0, 3).map((p) => p.t)], mulberry32(seed * 3 + i)) : []), [it, pool, seed, i])
  if (!it) return <section className="card"><Done score={score} total={items.length} onAgain={() => { setSeed(Date.now() % 10000); setI(0); setScore(0) }} /></section>
  const check = (given: string) => {
    const ok = answersMatch(it.t, given)
    setFb(ok)
    const s = score + (ok ? 1 : 0)
    if (ok) setScore(s)
    if (i + 1 === items.length) record('vocab', level, 0, Math.round((s / items.length) * 100))
  }
  return (
    <section className="card">
      <p className="text-xs text-slate-500">Term {i + 1} of {items.length} · Score {score} · from "{it.lesson}"</p>
      <p className="my-3 text-lg font-medium text-brand-900">{it.d}</p>
      {mcq ? (
        <div className="grid gap-2 sm:grid-cols-2">{choices.map((c) => <button key={c} disabled={fb !== null} onClick={() => { setAns(c); check(c) }} className={`btn ring-1 ${fb !== null ? (c === it.t ? 'bg-emerald-50 ring-emerald-300' : c === ans ? 'bg-rose-50 ring-rose-300' : 'bg-white ring-slate-200') : 'bg-white ring-slate-200 hover:bg-brand-50'}`}>{c}</button>)}</div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (fb === null) check(ans) }} className="flex gap-2"><input className="input" value={ans} onChange={(e) => setAns(e.target.value)} disabled={fb !== null} placeholder="Type the term" autoFocus /><button className="btn-primary" disabled={fb !== null || !ans.trim()}>Check</button></form>
      )}
      {fb !== null && <div className="mt-3 flex items-center gap-3"><p className={`text-sm ${fb ? 'text-emerald-700' : 'text-rose-700'}`}>{fb ? '✓ Correct!' : `✗ Answer: ${it.t}`}</p><button className="btn-primary ml-auto" onClick={() => { setI(i + 1); setAns(''); setFb(null) }}>Next</button></div>}
    </section>
  )
}

// ───────── Timed exam (5 minutes, mixed) ─────────
function TimedExam({ level }: { level: Level }) {
  const record = useRecord()
  const [seed, setSeed] = useState(() => Date.now() % 10000)
  const qs = useMemo(() => {
    const r = mulberry32(seed)
    const lessonQs = STENO_LESSONS.filter((l) => level === 'advanced' || (level === 'intermediate' ? l.level !== 'advanced' : l.level === 'beginner')).flatMap((l) => l.quiz.map((q) => ({ q: q.q, choices: q.choices, a: q.answer })))
    const vocab = vocabPool(level).map((v, _i, all) => ({ q: `Which term matches: "${v.d}"`, choices: shuffle([v.t, ...shuffle(all.filter((x) => x.t !== v.t), r).slice(0, 3).map((x) => x.t)], r), a: v.t }))
    return shuffle([...shuffle(lessonQs, r).slice(0, 12), ...shuffle(vocab, r).slice(0, 8)], r)
  }, [seed, level])
  const [ans, setAns] = useState<Record<number, string>>({})
  const [started, setStarted] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [done, setDone] = useState(false)
  const LIMIT = 300
  useEffect(() => { if (!started || done) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [started, done])
  const left = started ? Math.max(0, LIMIT - Math.floor((now - started) / 1000)) : LIMIT
  const score = qs.filter((q, i) => ans[i] === q.a).length
  const submit = () => { setDone(true); record('timed', level, 0, Math.round((score / qs.length) * 100), { score, total: qs.length }) }
  useEffect(() => { if (started && !done && left === 0) submit() })
  if (!started) return <section className="card text-center"><Mascot reaction="surprised" size={120} say="5 minutes, 20 items. Ready?" bubbleSide="top" /><button className="btn-primary mt-3" onClick={() => setStarted(Date.now())}>Start timed exam</button></section>
  if (done) return <section className="card"><Done score={score} total={qs.length} onAgain={() => { setSeed(Date.now() % 10000); setAns({}); setDone(false); setStarted(null) }} extra={<ul className="mt-2 max-w-xl text-left text-xs text-slate-600">{qs.map((q, i) => ans[i] !== q.a && <li key={i}>✗ {q.q} → <b>{q.a}</b></li>)}</ul>} /></section>
  return (
    <section className="card">
      <p className="sticky top-14 z-10 mb-3 rounded-lg bg-brand-900 px-3 py-1.5 text-sm font-semibold tabular-nums text-white lg:top-2">⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} · {Object.keys(ans).length}/{qs.length} answered</p>
      <ol className="space-y-4">{qs.map((q, i) => <li key={i}><p className="mb-1 text-sm font-medium">{i + 1}. {q.q}</p><div className="grid gap-1.5 sm:grid-cols-2">{q.choices.map((c) => <label key={c} className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm ring-1 ${ans[i] === c ? 'bg-brand-50 ring-brand-400' : 'ring-slate-200'}`}><input type="radio" className="accent-brand-600" name={`t${i}`} checked={ans[i] === c} onChange={() => setAns((x) => ({ ...x, [i]: c }))} />{c}</label>)}</div></li>)}</ol>
      <button className="btn-primary mt-4" onClick={submit}>Submit</button>
    </section>
  )
}
