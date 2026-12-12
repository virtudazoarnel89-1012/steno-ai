import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Circle, Eye, EyeOff } from 'lucide-react'
import { useStore } from '../app/store'
import { STENO_LESSONS, lessonById } from '../content/steno/lessons'
import { Visual } from '../components/ui/Visual'
import { Mascot, type Reaction } from '../components/brand/Mascot'
import { DictationPlayer } from './Exams'
import { scoreTranscription, answersMatch, keywordCoverage } from '../lib/scoring'
import { uid } from '../lib/repo'

export default function StenoLessonPage() {
  const { id } = useParams()
  const l = lessonById(id ?? '')
  const { progress, toggleProgress } = useStore()
  const nav = useNavigate()
  if (!l) return <p>Lesson not found. <Link className="text-brand-700" to="/steno">Back</Link></p>
  const prev = STENO_LESSONS[l.no - 2]
  const next = STENO_LESSONS[l.no]
  const key = `steno:${l.id}`
  const sysChip = l.system === 'gregg' ? <span className="chip">Gregg system</span> : l.system === 'pitman' ? <span className="chip !bg-amber-50 !text-amber-800 !ring-amber-200">Pitman system</span> : <span className="chip !bg-slate-50 !text-slate-600 !ring-slate-200">Applies to all systems</span>
  return (
    <div className="space-y-4 pb-20 lg:pb-0" key={l.id}>
      <Link to="/steno" className="text-sm font-semibold text-brand-700">← All lessons</Link>
      <header className="card">
        <p className="text-xs font-semibold uppercase text-brand-600">Lesson {l.no} of 20 · {l.level}</p>
        <h1 className="text-2xl font-bold text-brand-900">{l.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">{sysChip}</div>
      </header>
      <section className="card flex flex-col gap-4 bg-brand-50 sm:flex-row sm:items-center">
        <Mascot reaction="talking" size={110} interactive={false} showBook={false} />
        <div><h2 className="label">Beginner explanation</h2><p className="leading-relaxed">{l.beginner}</p></div>
      </section>
      <section className="card">
        <h2 className="label">Detailed discussion</h2>
        <div className="prose-steno text-sm">{l.detailed.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
        {l.visuals.map((v) => <Visual key={v} id={v} />)}
        <h2 className="label mt-4">Key points</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">{l.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>
        <h2 className="label mt-4">Examples</h2>
        <ul className="space-y-1 rounded-xl bg-brand-50 p-3 text-sm">{l.examples.map((k) => <li key={k}>• {k}</li>)}</ul>
        {l.glossary.length > 0 && <><h2 className="label mt-4">Vocabulary</h2><dl className="grid gap-2 text-sm sm:grid-cols-2">{l.glossary.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl></>}
      </section>
      <Exercises l={l} />
      <DictationBlock title={`Dictation: ${l.dictation.title}`} text={l.dictation.text} wpm={l.dictation.wpm} />
      <DictationBlock title="Speed test" text={l.speedTest.text} wpm={l.speedTest.wpm} speedTest />
      <Quiz l={l} />
      {(l.enumeration || l.essay || l.practical) && (
        <section className="card space-y-3 text-sm">
          <h2 className="font-semibold text-brand-900">More practice</h2>
          {l.enumeration && <Reveal q={l.enumeration.prompt} a={l.enumeration.answers.join(', ')} />}
          {l.essay && <p><b>Essay:</b> {l.essay.prompt} <span className="text-slate-500">(Discuss: {l.essay.keywords.join(', ')})</span></p>}
          {l.practical && <div><b>Practical task:</b> {l.practical.task}<ul className="mt-1 list-disc pl-5 text-slate-600">{l.practical.checklist.map((c) => <li key={c}>{c}</li>)}</ul></div>}
        </section>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className={progress.has(key) ? 'btn bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'btn-primary'} onClick={() => toggleProgress(key)}>{progress.has(key) ? <CheckCircle2 size={16} /> : <Circle size={16} />}{progress.has(key) ? 'Lesson completed' : 'Mark lesson completed'}</button>
        <button className="btn-ghost" onClick={() => nav('/professor', { state: { context: `Stenography lesson ${l.no}: ${l.title}\n${l.beginner}\n${l.detailed}`, prompt: `Can you explain lesson ${l.no}, "${l.title}", in a simple way?` } })}><Bot size={16} /> Ask STENO about this lesson</button>
        <div className="flex gap-2">
          {prev && <Link className="btn-ghost" to={`/steno/${prev.id}`}><ArrowLeft size={16} /> Prev</Link>}
          {next && <Link className="btn-ghost" to={`/steno/${next.id}`}>Next <ArrowRight size={16} /></Link>}
        </div>
      </div>
    </div>
  )
}

function Reveal({ q, a }: { q: string; a: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="rounded-xl p-3 ring-1 ring-slate-200">
      <p className="text-sm font-medium">{q}</p>
      <button className="mt-1 flex items-center gap-1 text-xs font-semibold text-brand-700" onClick={() => setShow((s) => !s)}>{show ? <EyeOff size={14} /> : <Eye size={14} />}{show ? 'Hide answer' : 'Show answer key'}</button>
      {show && <p className="mt-1 text-sm text-emerald-800">{a}</p>}
    </div>
  )
}

function Exercises({ l }: { l: NonNullable<ReturnType<typeof lessonById>> }) {
  const [ans, setAns] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const ok = (i: number) => {
    const given = ans[i] ?? ''
    const key = l.exercises[i].a
    return answersMatch(key.replace(/\.$/, ''), given) || keywordCoverage(key.split(/[,;]| and /).map((s) => s.replace(/[."]/g, '').trim()).filter((s) => s.length > 2), given).coverage >= 0.6
  }
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold text-brand-900">Exercises</h2>
      <ol className="space-y-3">
        {l.exercises.map((e, i) => (
          <li key={i} className="text-sm">
            <p className="font-medium">{i + 1}. {e.q}</p>
            <input className="input mt-1" value={ans[i] ?? ''} onChange={(ev) => setAns((x) => ({ ...x, [i]: ev.target.value }))} aria-label={`Answer ${i + 1}`} />
            {checked && <p className={`mt-1 text-xs ${ok(i) ? 'text-emerald-700' : 'text-rose-700'}`}>{ok(i) ? '✓ Looks right.' : '✗ Check again.'} Answer key: <b>{e.a}</b></p>}
          </li>
        ))}
      </ol>
      <button className="btn-primary mt-3" onClick={() => setChecked(true)}>Check with answer key</button>
    </section>
  )
}

function DictationBlock({ title, text, wpm, speedTest }: { title: string; text: string; wpm: number; speedTest?: boolean }) {
  const { profile, recordSteno } = useStore()
  const [typed, setTyped] = useState('')
  const [rep, setRep] = useState<ReturnType<typeof scoreTranscription> | null>(null)
  const [showText, setShowText] = useState(false)
  const [speed, setSpeed] = useState(wpm)
  const check = async () => {
    const r = scoreTranscription(text, typed)
    setRep(r)
    await recordSteno({ id: uid(), userId: profile!.id, kind: 'dictation', level: speed <= 60 ? 'beginner' : speed <= 90 ? 'intermediate' : 'advanced', wpm: r.accuracy >= 95 ? speed : 0, accuracy: r.accuracy, createdAt: new Date().toISOString(), details: { title } })
  }
  return (
    <section className="card">
      <h2 className="mb-1 font-semibold text-brand-900">{title}</h2>
      <p className="mb-2 text-xs text-slate-500">{speedTest ? 'Take the passage in shorthand, then transcribe it. 95% accuracy or better counts as passing at this speed.' : 'Listen and write in shorthand, then transcribe. Adjust the speed if needed.'}</p>
      <label className="mb-2 flex items-center gap-2 text-sm">Speed <input type="range" min={30} max={160} step={10} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-brand-600" /> <b className="tabular-nums">{speed} wpm</b></label>
      <DictationPlayer key={speed} text={text} wpm={speed} />
      <textarea className="input mt-2 min-h-24" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Transcribe here…" spellCheck={false} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn-primary" disabled={!typed.trim()} onClick={check}>Score my transcript</button>
        <button className="btn-ghost" onClick={() => setShowText((s) => !s)}>{showText ? 'Hide' : 'Show'} dictation script</button>
      </div>
      {showText && <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm">{text}</p>}
      {rep && <AccuracyView rep={rep} />}
    </section>
  )
}

export function AccuracyView({ rep }: { rep: ReturnType<typeof scoreTranscription> }) {
  const pass = rep.accuracy >= 95
  return (
    <div className="mt-3 rounded-xl p-3 ring-1 ring-slate-200">
      <p className="text-sm"><b className={pass ? 'text-emerald-700' : 'text-rose-700'}>{rep.accuracy}% accuracy</b> · {rep.correct}/{rep.expectedWords} words correct · {rep.substitutions} wrong · {rep.omissions} omitted · {rep.insertions} extra</p>
      <p className="mt-2 text-sm leading-7">
        {rep.ops.map((o, i) =>
          o.op === 'ok' ? <span key={i}>{o.expected} </span> : o.op === 'sub' ? <span key={i}><s className="text-rose-600">{o.typed}</s> <span className="rounded bg-emerald-100 px-0.5 text-emerald-800">{o.expected}</span> </span> : o.op === 'del' ? <span key={i} className="rounded bg-amber-100 px-0.5 text-amber-900" title="omitted">[{o.expected}] </span> : <s key={i} className="text-rose-600" title="extra word">{o.typed} </s>,
        )}
      </p>
      <p className="mt-1 text-xs text-slate-500">Legend: <s className="text-rose-600">wrong/extra</s>, <span className="bg-emerald-100">correct word</span>, <span className="bg-amber-100">[omitted]</span></p>
    </div>
  )
}

function Quiz({ l }: { l: NonNullable<ReturnType<typeof lessonById>> }) {
  const { profile, recordAttempt } = useStore()
  const [ans, setAns] = useState<Record<number, string>>({})
  const [done, setDone] = useState(false)
  const [reaction, setReaction] = useState<Reaction>('thinking')
  const score = l.quiz.filter((q, i) => ans[i] === q.answer).length
  const submit = async () => {
    setDone(true)
    const pct = Math.round((score / l.quiz.length) * 100)
    setReaction(pct >= 75 ? 'celebrate' : 'oops')
    await recordAttempt({ id: uid(), userId: profile!.id, subjectId: `steno-${l.id}`, subjectTitle: `Steno L${l.no}: ${l.title}`, kind: 'quiz', score, total: l.quiz.length, percent: pct, weakTopics: pct < 75 ? [{ topicId: l.id, title: l.title, percent: pct }] : [], createdAt: new Date().toISOString() })
  }
  return (
    <section className="card">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold text-brand-900">Lesson quiz</h2>
        <Mascot reaction={reaction} size={80} interactive={false} showBook={false} say={done ? (reaction === 'celebrate' ? 'Galing!' : 'Review ulit tayo!') : null} />
      </div>
      <ol className="space-y-4">
        {l.quiz.map((q, i) => (
          <li key={i}>
            <p className="mb-1 text-sm font-medium">{i + 1}. {q.q}</p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {q.choices.map((c) => {
                const state = done ? (c === q.answer ? 'bg-emerald-50 ring-emerald-400' : ans[i] === c ? 'bg-rose-50 ring-rose-400' : 'ring-slate-200') : ans[i] === c ? 'bg-brand-50 ring-brand-400' : 'ring-slate-200'
                return <label key={c} className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm ring-1 ${state}`}><input type="radio" className="accent-brand-600" name={`q${i}`} disabled={done} checked={ans[i] === c} onChange={() => setAns((x) => ({ ...x, [i]: c }))} />{c}</label>
              })}
            </div>
            {done && <p className="mt-1 text-xs text-slate-600">{q.why}</p>}
          </li>
        ))}
      </ol>
      {done ? <p className="mt-3 font-semibold text-brand-900">Score: {score}/{l.quiz.length}</p> : <button className="btn-primary mt-3" disabled={Object.keys(ans).length < l.quiz.length} onClick={submit}>Submit quiz</button>}
    </section>
  )
}
