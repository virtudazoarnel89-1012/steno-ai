import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Bot, ClipboardCheck, Download, Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { Mascot } from '../components/brand/Mascot'
import { assembleExam } from '../content/curriculum'
import { personalReviewer } from '../content/library'
import { lessonById } from '../content/steno/lessons'
import { EXAM_TARGET, FORMAT_INSTRUCTIONS, FORMAT_LABEL, FORMAT_ORDER } from '../lib/questionGen'
import { gradeExam, letterRemark, type ExamResult, type Response } from '../lib/grading'
import { downloadBook } from '../lib/pdf'
import { dictate, speechSupported, type DictationHandle } from '../lib/speech'
import { aiJSON, aiStatus } from '../lib/ai'
import { uid } from '../lib/repo'
import type { ExamKind, Question, Subject } from '../lib/types'

const KIND_LABEL: Record<ExamKind, string> = { quiz: '10-item Quiz', practice50: '50-item Practice Test', review100: '100-item Review Exam', midterm: '100-item Midterm Examination', final: '100-item Final Examination', mock: 'Randomized Mock Exam', steno: 'Stenography Speed Exam' }
const MINUTES: Record<ExamKind, number> = { quiz: 10, practice50: 50, review100: 90, midterm: 90, final: 90, mock: 60, steno: 20 }

export default function Exams() {
  const [params, setParams] = useSearchParams()
  const { catalog, enrolled } = useStore()
  const subjectId = params.get('subject')
  const kind = (params.get('kind') ?? 'practice50') as ExamKind
  const topic = params.get('topic') ?? undefined
  const subject = catalog.find((s) => s.id === subjectId)
  const [pick, setPick] = useState(enrolled[0]?.id ?? catalog[0]?.id)
  const [pickKind, setPickKind] = useState<ExamKind>('practice50')

  if (subject) return <ExamRunner key={`${subject.id}-${kind}-${topic}-${params.get('seed')}`} subject={subject} kind={kind} topic={topic} onExit={() => setParams({})} />
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Exam Generator" subtitle="Practice tests, reviews, midterms, finals and mock exams" icon={ClipboardCheck} />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <section className="card space-y-4">
          <div>
            <label className="label" htmlFor="sub">Subject</label>
            <select id="sub" className="input" value={pick} onChange={(e) => setPick(e.target.value)}>
              {enrolled.length > 0 && <optgroup label="Enrolled">{enrolled.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.title}</option>)}</optgroup>}
              <optgroup label="All subjects">{catalog.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.title}</option>)}</optgroup>
            </select>
          </div>
          <div>
            <p className="label">Exam type</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(['quiz', 'practice50', 'review100', 'midterm', 'final', 'mock'] as ExamKind[]).map((k) => (
                <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-xl p-3 text-sm ring-1 ${pickKind === k ? 'bg-brand-50 ring-brand-400' : 'ring-slate-200'}`}>
                  <input type="radio" name="kind" className="accent-brand-600" checked={pickKind === k} onChange={() => setPickKind(k)} />
                  <span><b>{KIND_LABEL[k]}</b><br /><span className="text-xs text-slate-500">{EXAM_TARGET[k]} points · {MINUTES[k]} min</span></span>
                </label>
              ))}
            </div>
          </div>
          <button className="btn-primary" onClick={() => setParams({ subject: pick!, kind: pickKind, seed: String(Date.now()) })}>Generate exam</button>
          <p className="text-xs text-slate-500">Difficulty mix: 30% easy, 40% moderate, 30% difficult. Formats include multiple choice, true/false, identification, matching, fill-in, enumeration, short answer, essay, practical, dictation and shorthand transcription. Generated questions are for practice only and are <b>not actual or guaranteed exam questions</b>.</p>
        </section>
        <aside className="card flex flex-col items-center text-center">
          <Mascot reaction="thinking" size={150} say="Practice makes perfect! Kaya natin 'to." bubbleSide="top" />
        </aside>
      </div>
      <History />
    </div>
  )
}

function History() {
  const { attempts } = useStore()
  if (!attempts.length) return null
  return (
    <section className="card mt-6 overflow-x-auto">
      <h2 className="mb-3 font-semibold text-brand-900">Exam history</h2>
      <table className="w-full min-w-[520px] text-sm">
        <thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Date</th><th>Subject</th><th>Type</th><th>Score</th><th>Remark</th></tr></thead>
        <tbody>{attempts.slice(0, 30).map((a) => <tr key={a.id} className="border-t border-slate-100"><td className="py-1.5">{new Date(a.createdAt).toLocaleDateString()}</td><td>{a.subjectTitle}</td><td>{KIND_LABEL[a.kind]}</td><td className="tabular-nums">{a.score}/{a.total} ({a.percent}%)</td><td>{letterRemark(a.percent)}</td></tr>)}</tbody>
      </table>
    </section>
  )
}

function ExamRunner({ subject, kind, topic, onExit }: { subject: Subject; kind: ExamKind; topic?: string; onExit: () => void }) {
  const { bankFor, recordAttempt, profile, catalog } = useStore()
  const nav = useNavigate()
  const seed = useMemo(() => (kind === 'mock' ? Date.now() : Date.now() % 100000), [kind])
  const exam = useMemo(() => {
    let bank = bankFor(subject)
    if (topic) bank = bank.filter((q) => q.topicId === topic)
    const termOf = (id: string) => subject.content.topics.find((t) => t.id === id)?.term
    return assembleExam(bank, { kind, targetPoints: EXAM_TARGET[kind], seed, topicIds: topic ? [topic] : undefined }, termOf)
  }, [bankFor, subject, kind, topic, seed])
  const sections = useMemo(() => FORMAT_ORDER.map((f) => ({ f, qs: exam.questions.filter((q) => q.format === f) })).filter((s) => s.qs.length), [exam])
  const [resp, setResp] = useState<Record<string, Response>>({})
  const [result, setResult] = useState<ExamResult | null>(null)
  const [left, setLeft] = useState(MINUTES[kind] * 60)
  const set = (id: string, r: Response) => setResp((x) => ({ ...x, [id]: r }))
  useEffect(() => {
    if (result) return
    const t = setInterval(() => setLeft((l) => l - 1), 1000)
    return () => clearInterval(t)
  }, [result])
  useEffect(() => {
    if (left === 0 && !result) submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])
  const answered = exam.questions.filter((q) => resp[q.id] !== undefined && resp[q.id] !== '').length

  async function submit() {
    const r = gradeExam(exam.questions, resp, subject)
    setResult(r)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    await recordAttempt({ id: uid(), userId: profile!.id, subjectId: subject.id, subjectTitle: subject.title, kind, score: r.score, total: r.total, percent: r.percent, weakTopics: r.weakTopics, createdAt: new Date().toISOString(), details: { answered, items: r.items.length } })
  }

  if (!exam.questions.length)
    return (
      <div className="card text-center">
        <Mascot reaction="oops" size={140} say="Wala pang questions dito!" />
        <p className="mt-3 text-sm text-slate-600">This subject has no question bank yet. Add lessons and key terms, or ask an administrator to add questions.</p>
        <button className="btn-ghost mt-3" onClick={onExit}>Back</button>
      </div>
    )

  if (result) return <Results subject={subject} kind={kind} result={result} onRetry={() => nav(`/exams?subject=${subject.id}&kind=${kind}&seed=${Date.now()}`)} onExit={onExit} catalog={catalog} studentName={profile?.fullName ?? ''} />

  const mm = Math.max(0, Math.floor(left / 60))
  const ss = String(Math.max(0, left % 60)).padStart(2, '0')
  let n = 0
  return (
    <div className="pb-24 lg:pb-0">
      <div className="card mb-4">
        <p className="text-xs font-semibold uppercase text-brand-600">{subject.code} · {subject.title}</p>
        <h1 className="text-2xl font-bold text-brand-900">{KIND_LABEL[kind]}</h1>
        <p className="mt-1 text-sm text-slate-600">Total: {exam.totalPoints} points · Easy {exam.distribution.easy} / Moderate {exam.distribution.moderate} / Difficult {exam.distribution.difficult} · Time limit {MINUTES[kind]} minutes</p>
        <div className="mt-3 rounded-xl bg-brand-50 p-3 text-sm">
          <p className="font-semibold text-brand-900">General instructions</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-slate-700">
            <li>Read each section's instructions before answering.</li>
            <li>Answer all items. Unanswered items earn no points.</li>
            <li>The exam is submitted automatically when time runs out.</li>
            <li>This is a practice examination generated by STENO AI. It is not an actual or guaranteed examination.</li>
          </ol>
        </div>
        {exam.note && <p className="mt-2 text-xs text-amber-800">{exam.note}</p>}
      </div>
      {sections.map((sec, si) => (
        <section key={sec.f} className="card mb-4">
          <h2 className="font-semibold text-brand-900">Part {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][si]}. {FORMAT_LABEL[sec.f]}</h2>
          <p className="mb-4 text-sm italic text-slate-500">Directions: {FORMAT_INSTRUCTIONS[sec.f]}</p>
          <ol className="space-y-5">
            {sec.qs.map((q) => {
              n++
              return <li key={q.id}><QuestionInput n={n} q={q} r={resp[q.id]} set={(r) => set(q.id, r)} /></li>
            })}
          </ol>
        </section>
      ))}
      <div className="sticky bottom-16 z-20 flex items-center justify-between gap-3 rounded-2xl bg-brand-900 p-3 text-white shadow-lg lg:bottom-4">
        <span className="flex items-center gap-2 text-sm tabular-nums"><Timer size={16} /> {mm}:{ss} · Answer sheet: {answered}/{exam.questions.length} answered</span>
        <div className="flex gap-2">
          <button className="btn bg-white/10 text-white ring-1 ring-white/30" onClick={() => confirm('Leave this exam? Your answers will be lost.') && onExit()}>Exit</button>
          <button className="btn bg-gold text-brand-900" onClick={() => (answered < exam.questions.length ? confirm(`${exam.questions.length - answered} item(s) unanswered. Submit anyway?`) : true) && submit()}>Submit</button>
        </div>
      </div>
    </div>
  )
}

export function QuestionInput({ n, q, r, set, disabled }: { n: number; q: Question; r: Response; set: (r: Response) => void; disabled?: boolean }) {
  const head = <p className="mb-2 text-sm font-medium text-slate-800"><span className="mr-1 text-brand-600">{n}.</span>{q.prompt} <span className="text-xs font-normal text-slate-400">({q.points} pt{q.points > 1 ? 's' : ''})</span></p>
  switch (q.format) {
    case 'mcq':
      return <div>{head}<div className="grid gap-1.5 sm:grid-cols-2">{q.choices!.map((c, i) => <label key={c} className={`flex cursor-pointer items-start gap-2 rounded-lg p-2 text-sm ring-1 ${r === c ? 'bg-brand-50 ring-brand-400' : 'ring-slate-200'}`}><input type="radio" name={q.id} className="mt-0.5 accent-brand-600" disabled={disabled} checked={r === c} onChange={() => set(c)} /><span><b>{String.fromCharCode(97 + i)}.</b> {c}</span></label>)}</div></div>
    case 'tf':
      return <div>{head}<div className="flex gap-2">{['True', 'False'].map((v) => <button key={v} type="button" disabled={disabled} className={r === v ? 'btn-primary' : 'btn-ghost'} onClick={() => set(v)}>{v.toUpperCase()}</button>)}</div></div>
    case 'identification':
    case 'fill':
      return <div>{head}<input className="input max-w-md" disabled={disabled} value={(r as string) ?? ''} onChange={(e) => set(e.target.value)} aria-label={`Answer to item ${n}`} /></div>
    case 'matching': {
      const map = (r as Record<string, string>) ?? {}
      return (
        <div>{head}
          <div className="space-y-2">{q.pairs!.map((p, i) => (
            <div key={i} className="grid items-center gap-2 sm:grid-cols-2">
              <span className="text-sm"><b>{i + 1}.</b> {p.left}</span>
              <select className="input" disabled={disabled} value={map[String(i)] ?? ''} onChange={(e) => set({ ...map, [String(i)]: e.target.value })} aria-label={`Match for ${p.left}`}>
                <option value="">— choose —</option>
                {q.choices!.map((c, k) => <option key={c} value={c}>{String.fromCharCode(65 + k)}. {c}</option>)}
              </select>
            </div>
          ))}</div>
        </div>
      )
    }
    case 'enumeration':
      return <div>{head}<textarea className="input min-h-24" disabled={disabled} placeholder="One item per line" value={(r as string) ?? ''} onChange={(e) => set(e.target.value)} /></div>
    case 'short':
    case 'essay':
      return <div>{head}<textarea className={`input ${q.format === 'essay' ? 'min-h-48' : 'min-h-24'}`} disabled={disabled} value={(r as string) ?? ''} onChange={(e) => set(e.target.value)} /><p className="mt-1 text-xs text-slate-400">{((r as string) ?? '').split(/\s+/).filter(Boolean).length} words</p></div>
    case 'practical': {
      const checked = (r as { checked: string[] })?.checked ?? []
      return <div>{head}<p className="mb-1 text-xs text-slate-500">Rubric (check what you completed):</p>{(q.keywords ?? []).map((k) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-600" disabled={disabled} checked={checked.includes(k)} onChange={() => set({ checked: checked.includes(k) ? checked.filter((x) => x !== k) : [...checked, k] })} />{k}</label>)}</div>
    }
    case 'dictation':
    case 'transcription':
      return <div>{head}<DictationPlayer text={q.passage!} wpm={q.wpm ?? 60} /><textarea className="input mt-2 min-h-32" disabled={disabled} placeholder={q.format === 'transcription' ? 'Transcribe your shorthand notes here…' : 'Type what you hear…'} value={(r as string) ?? ''} onChange={(e) => set(e.target.value)} spellCheck={false} /></div>
  }
}

export function DictationPlayer({ text, wpm, onDone }: { text: string; wpm: number; onDone?: () => void }) {
  const h = useRef<DictationHandle | null>(null)
  const [state, setState] = useState<'idle' | 'playing' | 'done'>('idle')
  const [prog, setProg] = useState(0)
  useEffect(() => () => h.current?.stop(), [])
  if (!speechSupported()) return <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Your browser has no text-to-speech. Ask a classmate to read the passage aloud at {wpm} wpm (an instructor or admin can view it in the answer key).</p>
  const play = () => {
    h.current?.stop()
    setState('playing')
    h.current = dictate(text, wpm, (s, t) => setProg(s / t))
    h.current.done.then(() => { setState('done'); onDone?.() })
  }
  return (
    <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-2.5">
      {state === 'playing' ? <button type="button" className="btn-ghost !px-3" onClick={() => { h.current?.stop(); setState('done') }}><Pause size={16} /> Stop</button> : <button type="button" className="btn-primary !px-3" onClick={play}>{state === 'done' ? <RotateCcw size={16} /> : <Play size={16} />}{state === 'done' ? 'Replay' : 'Play dictation'}</button>}
      <div className="h-2 flex-1 rounded-full bg-brand-100"><div className="h-2 rounded-full bg-brand-600 transition-all" style={{ width: `${prog * 100}%` }} /></div>
      <span className="text-xs font-semibold text-brand-800">{wpm} wpm</span>
    </div>
  )
}

function Results({ subject, kind, result, onRetry, onExit, catalog, studentName }: { subject: Subject; kind: ExamKind; result: ExamResult; onRetry: () => void; onExit: () => void; catalog: Subject[]; studentName: string }) {
  const nav = useNavigate()
  const { profile } = useStore()
  const [aiFeedback, setAiFeedback] = useState<Record<string, string>>({})
  const passed = result.percent >= 75
  const explain = (q: Question, given: Response) => nav('/professor', { state: { context: `Subject: ${subject.title}\nQuestion: ${q.prompt}\nCorrect answer: ${Array.isArray(q.answer) ? q.answer.join('; ') : q.answer}\nExplanation: ${q.explanation}`, prompt: `I answered "${typeof given === 'string' ? given : JSON.stringify(given ?? '')}" to this question: "${q.prompt}". Why is my answer wrong and what is the correct answer?` } })
  const aiGrade = async (q: Question, ans: string) => {
    setAiFeedback((x) => ({ ...x, [q.id]: 'STENO is reviewing your answer…' }))
    try {
      const r = await aiJSON<{ score: number; feedback: string; strengths: string[]; improvements: string[] }>('grade', { question: q.prompt, keywords: q.keywords, answer: ans, points: q.points, language: profile?.language })
      setAiFeedback((x) => ({ ...x, [q.id]: `STENO score: ${r.score}/${q.points}. ${r.feedback}${r.improvements.length ? ` Improve: ${r.improvements.join('; ')}` : ''}` }))
    } catch (e) {
      setAiFeedback((x) => ({ ...x, [q.id]: (e as Error).message }))
    }
  }
  const recs = result.weakTopics.map((w) => {
    const lesson = lessonById(w.topicId)
    return lesson ? { label: `Steno Lesson ${lesson.no}: ${lesson.title}`, to: `/steno/${lesson.id}` } : { label: w.title, to: `/subjects/${subject.id}#${w.topicId}` }
  })
  return (
    <div className="space-y-4 pb-20 lg:pb-0">
      <section className="card flex flex-col items-center gap-4 sm:flex-row">
        <Mascot reaction={passed ? 'celebrate' : 'oops'} size={150} say={passed ? (result.percent >= 90 ? 'Ang galing mo! Excellent!' : 'Pasado! Great job!') : 'Okay lang! Let’s review together.'} bubbleSide="top" />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase text-brand-600">{subject.title} · {KIND_LABEL[kind]}</p>
          <p className="text-4xl font-bold tabular-nums text-brand-900">{result.score} / {result.total}</p>
          <p className="text-lg font-semibold text-slate-700">{result.percent}% · {letterRemark(result.percent)}</p>
          <p className="mt-1 text-xs text-slate-500">Remarks use a common 75% passing mark; your school's grading scale may differ. Essays and practical items are provisional rubric scores.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={onRetry}><RotateCcw size={16} /> New exam</button>
            {result.weakTopics.length > 0 && <button className="btn-ghost" onClick={() => downloadBook(personalReviewer(subject, catalog, result.weakTopics, studentName), `Personalized_Reviewer_${subject.code}.pdf`)}><Download size={16} /> Personalized reviewer (PDF)</button>}
            <button className="btn-ghost" onClick={onExit}>Done</button>
          </div>
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-2 font-semibold text-brand-900">Score by topic</h2>
          <ul className="space-y-1.5 text-sm">{result.topicStats.sort((a, b) => a.percent - b.percent).map((t) => <li key={t.topicId} className="flex justify-between gap-2"><span>{t.title}</span><span className={`tabular-nums font-semibold ${t.percent < 75 ? 'text-rose-700' : 'text-emerald-700'}`}>{t.percent}%</span></li>)}</ul>
        </section>
        <section className="card">
          <h2 className="mb-2 font-semibold text-brand-900">Recommended lessons</h2>
          {recs.length === 0 ? <p className="text-sm text-slate-500">No weak topics. Try a harder exam type next!</p> : <ul className="list-disc space-y-1 pl-5 text-sm">{recs.map((r) => <li key={r.to}><Link className="text-brand-700 hover:underline" to={r.to}>{r.label}</Link></li>)}</ul>}
        </section>
      </div>
      <section className="card">
        <h2 className="mb-3 font-semibold text-brand-900">Answers and explanations</h2>
        <ol className="space-y-4">
          {result.items.map((it, i) => (
            <li key={it.question.id} className={`rounded-xl p-3 ring-1 ${it.correct ? 'ring-emerald-200' : it.earned > 0 ? 'ring-amber-200' : 'ring-rose-200'}`}>
              <p className="text-sm font-medium"><span className="text-brand-600">{i + 1}.</span> {it.question.prompt}</p>
              <p className="mt-1 text-xs"><span className="chip mr-1">{FORMAT_LABEL[it.question.format]}</span><span className="chip mr-1">{it.question.difficulty}</span><b className="tabular-nums">{it.earned}/{it.possible}</b>{it.provisional && ' (provisional)'}</p>
              {it.question.format === 'matching' ? <ul className="mt-1 text-sm text-slate-700">{it.question.pairs!.map((p) => <li key={p.left}>{p.left} → <b>{p.right}</b></li>)}</ul> : ['dictation', 'transcription'].includes(it.question.format) ? <details className="mt-1 text-sm"><summary className="cursor-pointer text-brand-700">Show original passage</summary><p className="mt-1 text-slate-700">{it.question.passage}</p></details> : <p className="mt-1 text-sm"><span className="text-slate-500">Correct answer:</span> <b>{Array.isArray(it.question.answer) ? it.question.answer.join('; ') : it.question.answer}</b></p>}
              {!/^Correct/.test(it.feedback) && <p className="mt-1 text-sm text-slate-600">{it.feedback}</p>}
              <p className="mt-1 text-sm text-slate-600"><span className="text-slate-500">Why:</span> {it.question.explanation}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {!it.correct && <button className="btn-ghost !py-1 !text-xs" onClick={() => explain(it.question, it.response)}><Bot size={14} /> Explain with STENO</button>}
                {['essay', 'short'].includes(it.question.format) && aiStatus().available && typeof it.response === 'string' && it.response.trim() && <button className="btn-ghost !py-1 !text-xs" onClick={() => aiGrade(it.question, it.response as string)}>Review with STENO AI</button>}
              </div>
              {aiFeedback[it.question.id] && <p className="mt-2 rounded-lg bg-brand-50 p-2 text-sm">{aiFeedback[it.question.id]}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
