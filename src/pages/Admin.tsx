import { useEffect, useMemo, useState } from 'react'
import { BarChart3, BookCopy, FileUp, HelpCircle, Shield, Users } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { CATEGORY_LABEL, PROVISIONAL_SUBJECTS } from '../content/curriculum'
import { FORMAT_LABEL } from '../lib/questionGen'
import { aiJSON, aiStatus } from '../lib/ai'
import { repo, uid } from '../lib/repo'
import type { Difficulty, ExamAttempt, Material, Profile, Question, QuestionFormat, StenoSession, Subject } from '../lib/types'

const TABS = [['perf', 'Performance', BarChart3], ['students', 'Students', Users], ['subjects', 'Curriculum & subjects', BookCopy], ['materials', 'Materials & reviewers', FileUp], ['questions', 'Question bank', HelpCircle]] as const
type Tab = (typeof TABS)[number][0]

export default function Admin() {
  const [tab, setTab] = useState<Tab>('perf')
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Admin Dashboard" subtitle={repo.mode === 'demo' ? 'Demo mode: changes affect this browser only' : 'Changes apply to all students'} icon={Shield} />
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {TABS.map(([k, v, Icon]) => <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold ${tab === k ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}><Icon size={15} />{v}</button>)}
      </div>
      {tab === 'perf' && <Performance />}
      {tab === 'students' && <Students />}
      {tab === 'subjects' && <Subjects />}
      {tab === 'materials' && <Materials />}
      {tab === 'questions' && <Questions />}
    </div>
  )
}

function Performance() {
  const [att, setAtt] = useState<ExamAttempt[]>([])
  const [st, setSt] = useState<StenoSession[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  useEffect(() => { repo.listAllAttempts().then(setAtt); repo.listAllSteno().then(setSt); repo.listProfiles().then(setProfiles) }, [])
  const bySubject = useMemo(() => {
    const m = new Map<string, { title: string; n: number; sum: number; pass: number }>()
    att.forEach((a) => { const x = m.get(a.subjectId) ?? { title: a.subjectTitle, n: 0, sum: 0, pass: 0 }; x.n++; x.sum += a.percent; if (a.percent >= 75) x.pass++; m.set(a.subjectId, x) })
    return [...m.values()].sort((a, b) => a.sum / a.n - b.sum / b.n)
  }, [att])
  const weak = useMemo(() => {
    const m = new Map<string, { n: number; sum: number }>()
    att.forEach((a) => a.weakTopics.forEach((w) => { const k = `${a.subjectTitle} — ${w.title}`; const x = m.get(k) ?? { n: 0, sum: 0 }; x.n++; x.sum += w.percent; m.set(k, x) }))
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10)
  }, [att])
  const name = (id: string) => profiles.find((p) => p.id === id)?.fullName ?? id.slice(0, 8)
  const byStudent = useMemo(() => {
    const m = new Map<string, { n: number; sum: number; wpm: number }>()
    att.forEach((a) => { const x = m.get(a.userId) ?? { n: 0, sum: 0, wpm: 0 }; x.n++; x.sum += a.percent; m.set(a.userId, x) })
    st.forEach((s) => { const x = m.get(s.userId) ?? { n: 0, sum: 0, wpm: 0 }; x.wpm = Math.max(x.wpm, s.wpm); m.set(s.userId, x) })
    return [...m.entries()]
  }, [att, st])
  const avg = att.length ? Math.round(att.reduce((a, b) => a + b.percent, 0) / att.length) : 0
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[['Students', profiles.length], ['Exams taken', att.length], ['Average score', `${avg}%`], ['Practice sessions', st.length]].map(([l, v]) => <div key={l} className="card !p-4"><p className="text-2xl font-bold tabular-nums text-brand-900">{v}</p><p className="text-xs text-slate-500">{l}</p></div>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card overflow-x-auto"><h2 className="mb-2 font-semibold text-brand-900">By subject (lowest average first)</h2><table className="w-full text-sm"><thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Subject</th><th>Attempts</th><th>Average</th><th>Pass rate</th></tr></thead><tbody>{bySubject.map((s) => <tr key={s.title} className="border-t border-slate-100"><td className="py-1">{s.title}</td><td className="tabular-nums">{s.n}</td><td className="tabular-nums">{Math.round(s.sum / s.n)}%</td><td className="tabular-nums">{Math.round((s.pass / s.n) * 100)}%</td></tr>)}</tbody></table>{!bySubject.length && <p className="py-3 text-sm text-slate-500">No attempts yet.</p>}</section>
        <section className="card"><h2 className="mb-2 font-semibold text-brand-900">Most common weak topics</h2><ul className="space-y-1 text-sm">{weak.map(([k, v]) => <li key={k} className="flex justify-between gap-2"><span>{k}</span><span className="tabular-nums text-slate-500">{v.n} student result(s), avg {Math.round(v.sum / v.n)}%</span></li>)}</ul>{!weak.length && <p className="text-sm text-slate-500">None yet.</p>}</section>
      </div>
      <section className="card overflow-x-auto"><h2 className="mb-2 font-semibold text-brand-900">Students</h2><table className="w-full min-w-[420px] text-sm"><thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Student</th><th>Exams</th><th>Average</th><th>Best steno speed</th></tr></thead><tbody>{byStudent.map(([id, v]) => <tr key={id} className="border-t border-slate-100"><td className="py-1">{name(id)}</td><td className="tabular-nums">{v.n}</td><td className="tabular-nums">{v.n ? `${Math.round(v.sum / v.n)}%` : '—'}</td><td className="tabular-nums">{v.wpm ? `${v.wpm} wpm` : '—'}</td></tr>)}</tbody></table></section>
    </div>
  )
}

function Students() {
  const { profile } = useStore()
  const [list, setList] = useState<Profile[]>([])
  const [q, setQ] = useState('')
  useEffect(() => { repo.listProfiles().then(setList) }, [])
  const shown = list.filter((p) => `${p.fullName} ${p.email} ${p.school}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="card overflow-x-auto">
      <input className="input mb-3 max-w-sm" placeholder="Search students…" value={q} onChange={(e) => setQ(e.target.value)} />
      <table className="w-full min-w-[560px] text-sm">
        <thead className="text-left text-xs text-slate-500"><tr><th className="py-1">Name</th><th>Email</th><th>Year/Sem</th><th>School</th><th>Role</th></tr></thead>
        <tbody>{shown.map((p) => (
          <tr key={p.id} className="border-t border-slate-100">
            <td className="py-1.5">{p.fullName}</td><td>{p.email}</td><td>Y{p.yearLevel} S{p.semester}</td><td>{p.school || '—'}</td>
            <td><select className="input !w-auto !py-1" value={p.role} disabled={p.id === profile?.id} title={p.id === profile?.id ? 'You cannot change your own role' : ''} onChange={async (e) => { await repo.setRole(p.id, e.target.value as 'admin'); setList((x) => x.map((y) => (y.id === p.id ? { ...y, role: e.target.value as 'admin' } : y))) }}><option value="student">Student</option><option value="admin">Admin</option></select></td>
          </tr>
        ))}</tbody>
      </table>
      <p className="mt-3 text-xs text-slate-500">Students create their own accounts. Role changes are enforced by the database (only administrators may change roles).</p>
    </section>
  )
}

function Subjects() {
  const { catalog, globalOverrides, refresh } = useStore()
  const [sel, setSel] = useState(catalog.find((s) => !s.customOwner)?.id ?? '')
  const subject = catalog.find((s) => s.id === sel)
  const [json, setJson] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')
  useEffect(() => { if (subject) setJson(JSON.stringify(subject, null, 2)); setErr(''); setOk('') }, [subject])
  const publish = async () => {
    try {
      const s = JSON.parse(json) as Subject
      if (!s.id || !s.title || !s.content?.topics) throw new Error('A subject needs id, title and content.topics.')
      if (![1, 2, 3, 4].includes(s.year) || ![1, 2].includes(s.semester)) throw new Error('year must be 1–4 and semester 1–2.')
      delete s.customOwner
      await repo.saveSubject(s, 'global')
      await refresh()
      setSel(s.id)
      setOk('Published for all students.')
      setErr('')
    } catch (e) { setErr((e as Error).message) }
  }
  const newSubject = () => {
    const s: Subject = { id: `sub-${Date.now().toString(36)}`, code: 'NEW 101', title: 'New subject', year: 1, semester: 1, category: 'core', units: 3, provisional: false, content: { description: '', objectives: [], topics: [{ id: 't1', title: 'Topic 1', term: 'midterm', explain: 'Explanation…', notes: [], examples: [], exercise: '' }], glossary: [['Term', 'Definition', 't1']], enumerations: [], essays: [], practicals: [], assignments: [], references: [] } }
    setSel('')
    setJson(JSON.stringify(s, null, 2))
  }
  const isOverride = globalOverrides.some((g) => g.id === sel)
  return (
    <section className="card space-y-3">
      <p className="text-sm text-slate-600">Edit any subject's learning materials (description, objectives, topics with explanations/notes/examples, glossary for question generation, assignments, references) and publish it. Publishing your school's official version removes the "Provisional" label for students (set <code>"provisional": false</code>).</p>
      <div className="flex flex-wrap gap-2">
        <select className="input max-w-md" value={sel} onChange={(e) => setSel(e.target.value)}>{catalog.filter((s) => !s.customOwner).map((s) => <option key={s.id} value={s.id}>Y{s.year}S{s.semester} · {s.code} — {s.title}{globalOverrides.some((g) => g.id === s.id) ? ' (published edit)' : ''}</option>)}</select>
        <button className="btn-ghost" onClick={newSubject}>New subject</button>
      </div>
      <textarea className="input min-h-[420px] font-mono text-xs" value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} aria-label="Subject JSON" />
      {err && <p className="text-sm text-rose-700">{err}</p>}
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" onClick={publish}>Publish</button>
        {isOverride && <button className="btn-danger" onClick={async () => { await repo.deleteSubject(sel, 'global'); await refresh(); setOk(PROVISIONAL_SUBJECTS.some((p) => p.id === sel) ? 'Reverted to the built-in provisional version.' : 'Subject removed.') }}>{PROVISIONAL_SUBJECTS.some((p) => p.id === sel) ? 'Revert to built-in' : 'Delete subject'}</button>}
      </div>
    </section>
  )
}

function Materials() {
  const { materials, catalog, refresh } = useStore()
  const [m, setM] = useState<{ title: string; subjectId: string; kind: Material['kind']; url: string; body: string }>({ title: '', subjectId: '', kind: 'pdf', url: '', body: '' })
  const [file, setFile] = useState<File | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    try {
      if (m.kind === 'pdf' && !file) throw new Error('Choose a PDF file.')
      if (file && file.type && file.type !== 'application/pdf') throw new Error('Only PDF files are accepted.')
      await repo.saveMaterial({ id: uid(), subjectId: m.subjectId || null, title: m.title, kind: m.kind, url: m.kind === 'link' ? m.url : undefined, body: m.kind === 'note' ? m.body : undefined, createdAt: new Date().toISOString() }, file ?? undefined)
      setM({ title: '', subjectId: '', kind: 'pdf', url: '', body: '' })
      setFile(null)
      setMsg('Saved.')
      await refresh()
    } catch (er) { setMsg((er as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={save} className="card space-y-3">
        <h2 className="font-semibold text-brand-900">Add material or reviewer</h2>
        <input className="input" required placeholder="Title, e.g. Midterm Reviewer – Records Management" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} />
        <select className="input" value={m.subjectId} onChange={(e) => setM({ ...m, subjectId: e.target.value })}><option value="">General (no subject)</option>{catalog.filter((s) => !s.customOwner).map((s) => <option key={s.id} value={s.id}>{s.code} — {s.title}</option>)}</select>
        <div className="flex gap-2">{(['pdf', 'note', 'link'] as const).map((k) => <label key={k} className="flex items-center gap-1 text-sm"><input type="radio" className="accent-brand-600" checked={m.kind === k} onChange={() => setM({ ...m, kind: k })} />{k.toUpperCase()}</label>)}</div>
        {m.kind === 'pdf' && <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />}
        {m.kind === 'link' && <input className="input" type="url" required placeholder="https://…" value={m.url} onChange={(e) => setM({ ...m, url: e.target.value })} />}
        {m.kind === 'note' && <textarea className="input min-h-32" required value={m.body} onChange={(e) => setM({ ...m, body: e.target.value })} placeholder="Reviewer notes, announcements…" />}
        <button className="btn-primary" disabled={busy}>{busy ? 'Uploading…' : 'Save'}</button>
        {msg && <p className="text-sm text-slate-600">{msg}</p>}
        <p className="text-xs text-slate-500">Upload only materials you have the right to share. PDFs are stored in the private "library" bucket and opened with short-lived signed links.</p>
      </form>
      <section className="card">
        <h2 className="mb-2 font-semibold text-brand-900">Uploaded ({materials.length})</h2>
        <ul className="divide-y divide-slate-100 text-sm">{materials.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 py-2"><span><b>{x.title}</b><br /><span className="text-xs text-slate-500">{x.kind.toUpperCase()} · {catalog.find((s) => s.id === x.subjectId)?.title ?? 'General'}</span></span><button className="btn-danger !py-1" onClick={async () => { if (confirm(`Delete "${x.title}"?`)) { await repo.deleteMaterial(x); refresh() } }}>Delete</button></li>)}</ul>
      </section>
    </div>
  )
}

function Questions() {
  const { catalog, adminQuestions, refresh, bankFor } = useStore()
  const subjects = catalog.filter((s) => !s.customOwner)
  const [sid, setSid] = useState(subjects[0]?.id)
  const s = catalog.find((x) => x.id === sid)!
  const [form, setForm] = useState<{ format: QuestionFormat; difficulty: Difficulty; topicId: string; prompt: string; choices: string; answer: string; explanation: string }>({ format: 'mcq', difficulty: 'moderate', topicId: s?.content.topics[0]?.id ?? '', prompt: '', choices: '', answer: '', explanation: '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(20)
  const mine = adminQuestions.filter((q) => q.subjectId === sid)
  useEffect(() => {
    setForm((f) => ({ ...f, topicId: s?.content.topics[0]?.id ?? '' }))
  }, [s])
  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    const choices = form.format === 'tf' ? ['True', 'False'] : form.choices.split('\n').map((c) => c.trim()).filter(Boolean)
    if (form.format === 'mcq' && (choices.length < 3 || !choices.includes(form.answer.trim()))) return setMsg('Multiple choice needs at least 3 choices (one per line) and the answer must match one exactly.')
    if (form.format === 'tf' && !['True', 'False'].includes(form.answer)) return setMsg('True/False answer must be True or False.')
    const answer = form.format === 'enumeration' ? form.answer.split('\n').map((a) => a.trim()).filter(Boolean) : form.answer.trim()
    const q: Question = { id: uid(), subjectId: sid!, topicId: form.topicId, format: form.format, difficulty: form.difficulty, prompt: form.prompt.trim(), choices: ['mcq', 'tf'].includes(form.format) ? choices : undefined, answer, explanation: form.explanation.trim() || 'Added by your instructor.', points: form.format === 'enumeration' ? (answer as string[]).length : 1, source: 'admin' }
    await repo.saveQuestions([q])
    setForm({ ...form, prompt: '', choices: '', answer: '', explanation: '' })
    setMsg('Question added.')
    refresh()
  }
  const generate = async () => {
    setBusy(true)
    setMsg('')
    try {
      const r = await aiJSON<{ questions: { format: QuestionFormat; difficulty: Difficulty; topicId: string; prompt: string; choices: string[]; answer: string; explanation: string }[] }>('generate_questions', { subjectTitle: s.title, count, topics: s.content.topics.map((t) => ({ topicId: t.id, title: t.title, explain: t.explain, notes: t.notes })) })
      const qs: Question[] = r.questions.map((q) => ({ id: uid(), subjectId: s.id, topicId: s.content.topics.some((t) => t.id === q.topicId) ? q.topicId : s.content.topics[0]?.id ?? 'general', format: q.format, difficulty: q.difficulty, prompt: q.prompt, choices: ['mcq', 'tf'].includes(q.format) ? q.choices : undefined, answer: q.answer, explanation: q.explanation, points: 1, source: 'ai' }))
      await repo.saveQuestions(qs)
      setMsg(`Added ${qs.length} AI-generated questions. Review them below and delete any you do not want.`)
      refresh()
    } catch (e) { setMsg((e as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-1"><label className="label">Subject</label><select className="input" value={sid} onChange={(e) => setSid(e.target.value)}>{subjects.map((x) => <option key={x.id} value={x.id}>{x.code} — {x.title}</option>)}</select></div>
        <p className="text-sm text-slate-600">Bank: <b>{bankFor(s).length}</b> questions ({mine.length} added by admins) · {CATEGORY_LABEL[s.category]}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={add} className="card space-y-2">
          <h2 className="font-semibold text-brand-900">Add a question</h2>
          <div className="grid grid-cols-3 gap-2">
            <select className="input" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as QuestionFormat })}>{(['mcq', 'tf', 'identification', 'fill', 'enumeration'] as QuestionFormat[]).map((f) => <option key={f} value={f}>{FORMAT_LABEL[f]}</option>)}</select>
            <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}>{['easy', 'moderate', 'difficult'].map((d) => <option key={d}>{d}</option>)}</select>
            <select className="input" value={form.topicId} onChange={(e) => setForm({ ...form, topicId: e.target.value })}>{s.content.topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select>
          </div>
          <textarea className="input" required placeholder="Question" value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} />
          {form.format === 'mcq' && <textarea className="input" placeholder="Choices, one per line" value={form.choices} onChange={(e) => setForm({ ...form, choices: e.target.value })} />}
          {form.format === 'enumeration' ? <textarea className="input" required placeholder="Answers, one per line" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} /> : <input className="input" required placeholder={form.format === 'tf' ? 'True or False' : 'Correct answer'} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />}
          <textarea className="input" placeholder="Explanation (shown after the exam)" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
          <button className="btn-primary">Add question</button>
        </form>
        <section className="card space-y-3">
          <h2 className="font-semibold text-brand-900">Generate with STENO AI</h2>
          <p className="text-sm text-slate-600">STENO writes original practice questions from this subject's lessons (30/40/30 difficulty). Review before students use them.</p>
          <label className="flex items-center gap-2 text-sm">Count <input type="number" min={5} max={50} className="input !w-20" value={count} onChange={(e) => setCount(Number(e.target.value))} /></label>
          <button className="btn-primary" disabled={busy || !aiStatus().available} onClick={generate}>{busy ? 'Generating…' : 'Generate questions'}</button>
          {!aiStatus().available && <p className="text-xs text-amber-800">{aiStatus().reason} You can still add questions by hand.</p>}
          {msg && <p className="text-sm text-slate-700">{msg}</p>}
        </section>
      </div>
      <section className="card">
        <h2 className="mb-2 font-semibold text-brand-900">Admin & AI questions for this subject ({mine.length})</h2>
        <ul className="divide-y divide-slate-100 text-sm">{mine.map((q) => <li key={q.id} className="flex items-start justify-between gap-3 py-2"><span><span className="chip mr-1">{FORMAT_LABEL[q.format]}</span><span className="chip mr-1">{q.difficulty}</span><span className="chip mr-1">{q.source}</span>{q.prompt}<br /><span className="text-xs text-emerald-700">Answer: {Array.isArray(q.answer) ? q.answer.join('; ') : q.answer}</span></span><button className="btn-danger !py-1" onClick={async () => { await repo.deleteQuestion(q.id); refresh() }}>Delete</button></li>)}</ul>
        {!mine.length && <p className="text-sm text-slate-500">The generated bank from lesson content is always available; questions you add here are mixed into exams.</p>}
      </section>
    </div>
  )
}
