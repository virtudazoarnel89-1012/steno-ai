import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BookOpen, Bot, CheckCircle2, Circle, Download, FileText, ListChecks } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { CATEGORY_LABEL, SEM_LABEL, YEAR_LABEL } from '../content/curriculum'
import { LIBRARY } from '../content/library'
import { downloadBook } from '../lib/pdf'
import { Meter } from '../components/ui/LineChart'
import { Markdown } from '../components/ui/Markdown'
import { syllabusTopics } from '../lib/curriculumParse'
import { repo } from '../lib/repo'
import { aiStatus, streamChat } from '../lib/ai'
import type { Subject, Topic } from '../lib/types'

const TABS = ['Overview', 'Lessons', 'Key terms', 'Assignments', 'Quizzes & exams', 'Reviewers', 'References'] as const

export default function SubjectView() {
  const { id } = useParams()
  const { catalog, progress, toggleProgress, materials } = useStore()
  const s = catalog.find((x) => x.id === id)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
  const nav = useNavigate()
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1))
    if (h && s?.content.topics.some((t) => t.id === h)) {
      setTab('Lessons')
      setTimeout(() => document.getElementById(`t-${h}`)?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }, [s])
  if (!s) return <p>Subject not found. <Link to="/curriculum" className="text-brand-700">Back to curriculum</Link></p>
  const done = s.content.topics.filter((t) => progress.has(`${s.id}:${t.id}`)).length
  const ask = (t?: Topic) => nav('/professor', { state: { context: t ? `${s.title} — ${t.title}\n${t.explain}\n${t.notes.join('\n')}` : `${s.title}: ${s.content.description}`, prompt: t ? `Please explain "${t.title}" from ${s.title}.` : `Give me an overview of ${s.title}.` } })
  const subjectMaterials = materials.filter((m) => m.subjectId === s.id)

  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title={s.title} subtitle={`${s.code} · ${YEAR_LABEL[s.year]}, ${SEM_LABEL[s.semester]} · ${s.units} units · ${CATEGORY_LABEL[s.category]}`} icon={BookOpen} actions={<button className="btn-ghost" onClick={() => ask()}><Bot size={16} /> Ask STENO</button>} />
      {s.provisional && <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2 text-xs text-amber-900 ring-1 ring-amber-200">Provisional study module — not an official syllabus. Follow your instructor's syllabus where they differ.</p>}
      <div className="card mb-4 !p-4"><Meter value={s.content.topics.length ? (done / s.content.topics.length) * 100 : 0} label={`${done} of ${s.content.topics.length} lessons completed`} /></div>
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1" role="tablist">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold ${tab === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{t}</button>)}
      </div>

      {tab === 'Overview' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card"><h2 className="mb-2 font-semibold text-brand-900">Course description</h2><div className="whitespace-pre-line text-sm leading-relaxed">{s.content.description}</div></section>
          <section className="card"><h2 className="mb-2 font-semibold text-brand-900">Learning objectives</h2><ul className="list-disc space-y-1 pl-5 text-sm">{s.content.objectives.map((o) => <li key={o}>{o}</li>)}</ul>{!s.content.objectives.length && <p className="text-sm text-slate-500">Add objectives from your syllabus.</p>}</section>
          <section className="card lg:col-span-2">
            <h2 className="mb-2 font-semibold text-brand-900">Topics</h2>
            <ol className="grid gap-1 text-sm sm:grid-cols-2">{s.content.topics.map((t, i) => <li key={t.id}><button className="text-left hover:text-brand-700" onClick={() => { setTab('Lessons'); setTimeout(() => document.getElementById(`t-${t.id}`)?.scrollIntoView(), 50) }}>{i + 1}. {t.title} <span className="text-xs text-slate-400">({t.term})</span></button></li>)}</ol>
            {s.customOwner && <SyllabusEditor s={s} />}
          </section>
          {subjectMaterials.length > 0 && <section className="card lg:col-span-2"><h2 className="mb-2 font-semibold text-brand-900">Materials from your instructor</h2><ul className="space-y-1 text-sm">{subjectMaterials.map((m) => <li key={m.id}><MaterialLink m={m} /></li>)}</ul></section>}
        </div>
      )}

      {tab === 'Lessons' && (
        <div className="space-y-4">
          {s.content.topics.length === 0 && <div className="card text-sm text-slate-500">No lessons yet. Add your syllabus topics in the Overview tab.</div>}
          {s.content.topics.map((t, i) => {
            const key = `${s.id}:${t.id}`
            const isDone = progress.has(key)
            return (
              <article key={t.id} id={`t-${t.id}`} className="card scroll-mt-20">
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-brand-900">Lesson {i + 1}. {t.title}</h2>
                  <span className="chip">{t.term === 'midterm' ? 'Midterm coverage' : 'Final coverage'}</span>
                </div>
                <h3 className="label mt-3">Explanation</h3>
                <TopicBody s={s} t={t} />
                {t.notes.length > 0 && <><h3 className="label mt-4">Study notes</h3><ul className="list-disc space-y-1 pl-5 text-sm">{t.notes.map((n) => <li key={n}>{n}</li>)}</ul></>}
                {t.examples.length > 0 && <><h3 className="label mt-4">Examples</h3><ul className="space-y-1 rounded-xl bg-brand-50 p-3 text-sm">{t.examples.map((n) => <li key={n}>• {n}</li>)}</ul></>}
                {t.exercise && <><h3 className="label mt-4">Exercise</h3><p className="whitespace-pre-line text-sm">{t.exercise}</p></>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className={isDone ? 'btn bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'btn-ghost'} onClick={() => toggleProgress(key)}>{isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}{isDone ? 'Completed' : 'Mark as completed'}</button>
                  <button className="btn-ghost" onClick={() => ask(t)}><Bot size={16} /> Explain with STENO</button>
                  <Link className="btn-ghost" to={`/exams?subject=${s.id}&kind=quiz&topic=${t.id}`}><ListChecks size={16} /> 10-item quiz</Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {tab === 'Key terms' && (
        <section className="card">
          <dl className="grid gap-3 sm:grid-cols-2">{s.content.glossary.map(([term, def]) => <div key={term} className="rounded-xl p-3 ring-1 ring-slate-200"><dt className="font-semibold text-brand-900">{term}</dt><dd className="text-sm text-slate-600">{def}</dd></div>)}</dl>
          {s.content.enumerations.length > 0 && <><h2 className="mb-2 mt-6 font-semibold text-brand-900">Lists to remember</h2><ul className="space-y-2 text-sm">{s.content.enumerations.map((e) => <li key={e.prompt}><b>{e.prompt}</b> {e.answers.join(' · ')}</li>)}</ul></>}
          {!s.content.glossary.length && <p className="text-sm text-slate-500">No key terms yet.</p>}
        </section>
      )}

      {tab === 'Assignments' && (
        <section className="card space-y-4">
          <div><h2 className="mb-2 font-semibold text-brand-900">Assignments</h2><ol className="list-decimal space-y-1 pl-5 text-sm">{s.content.assignments.map((a) => <li key={a}>{a}</li>)}</ol></div>
          {s.content.practicals.length > 0 && <div><h2 className="mb-2 font-semibold text-brand-900">Practical tasks</h2>{s.content.practicals.map((p) => <div key={p.task} className="mb-3 rounded-xl bg-brand-50 p-3 text-sm"><p className="font-medium">{p.task}</p><ul className="mt-1 list-disc pl-5 text-slate-600">{p.checklist.map((c) => <li key={c}>{c}</li>)}</ul></div>)}</div>}
          {s.content.essays.length > 0 && <div><h2 className="mb-2 font-semibold text-brand-900">Essay prompts</h2><ul className="list-disc space-y-1 pl-5 text-sm">{s.content.essays.map((e) => <li key={e.prompt}>{e.prompt}</li>)}</ul></div>}
        </section>
      )}

      {tab === 'Quizzes & exams' && (
        <section className="card">
          <p className="mb-4 text-sm text-slate-600">Practice exams are generated from this subject's lessons with a 30% easy / 40% moderate / 30% difficult mix. They are practice materials only, <b>not actual or guaranteed examination questions</b>.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {([['quiz', '10-item quiz', 'Quick check'], ['practice50', '50-item practice test', 'All formats'], ['review100', '100-item review exam', 'Whole subject'], ['midterm', '100-item midterm exam', 'Midterm coverage'], ['final', '100-item final exam', 'Final coverage'], ['mock', 'Random mock exam', 'New questions every time']] as const).map(([k, t, d]) => (
              <Link key={k} to={`/exams?subject=${s.id}&kind=${k}`} className="rounded-xl p-4 ring-1 ring-slate-200 hover:bg-brand-50 hover:ring-brand-200"><p className="font-semibold text-brand-900">{t}</p><p className="text-xs text-slate-500">{d}</p></Link>
            ))}
          </div>
        </section>
      )}

      {tab === 'Reviewers' && (
        <section className="card space-y-3">
          <p className="text-sm text-slate-600">Download printable reviewers with notes, practice items and answer keys.</p>
          <div className="flex flex-wrap gap-2">
            {(['d-midterm', 'd-final'] as const).map((id) => {
              const item = LIBRARY.find((l) => l.id === id)!
              return <button key={id} className="btn-primary" onClick={() => downloadBook(item.build(catalog, s.id), `${s.code}_${id === 'd-midterm' ? 'Midterm' : 'Final'}_Reviewer.pdf`)}><Download size={16} /> {id === 'd-midterm' ? 'Midterm' : 'Final'} reviewer (PDF)</button>
            })}
          </div>
        </section>
      )}

      {tab === 'References' && (
        <section className="card">
          <ul className="space-y-2 text-sm">{s.content.references.map((r) => <li key={r} className="flex gap-2"><FileText size={16} className="mt-0.5 shrink-0 text-brand-500" />{r}</li>)}</ul>
          <p className="mt-4 text-xs text-slate-500">STENO AI materials are original summaries for study. Use the editions your instructor requires.</p>
        </section>
      )}
    </div>
  )
}

function MaterialLink({ m }: { m: import('../lib/types').Material }) {
  const open = async () => {
    const url = m.url ?? (await repo.materialUrl(m))
    if (url) window.open(url, '_blank', 'noopener')
  }
  return m.kind === 'note' ? <details><summary className="cursor-pointer font-medium text-brand-700">{m.title}</summary><p className="mt-1 whitespace-pre-line text-slate-600">{m.body}</p></details> : <button className="font-medium text-brand-700 hover:underline" onClick={open}>{m.title} ({m.kind.toUpperCase()})</button>
}

/** Topic explanation; for uploaded subjects without notes the student can write or AI-generate them. */
function TopicBody({ s, t }: { s: Subject; t: Topic }) {
  const { refresh } = useStore()
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState<string | null>(null)
  if (!s.customOwner || t.explain.trim()) return <div className="prose-steno text-sm"><Markdown text={t.explain} /></div>
  const save = async (text: string) => {
    const content = { ...s.content, topics: s.content.topics.map((x) => (x.id === t.id ? { ...x, explain: text } : x)) }
    await repo.saveSubject({ ...s, content }, 'personal')
    await refresh()
  }
  const generate = async () => {
    setBusy(true)
    let out = ''
    await streamChat({ messages: [{ role: 'user', content: `Write college-level study notes for the topic "${t.title}" in the subject "${s.title}" (BSOA, Philippines). Include an explanation, key terms and two examples.` }], language: 'en', mode: 'college' }, (c) => { out += c; setDraft(out) })
    setBusy(false)
  }
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-500">This topic is from your syllabus. Write your notes here{aiStatus().available ? ' or let STENO draft them' : ''}.</p>
      <textarea className="input min-h-28" value={draft ?? ''} onChange={(e) => setDraft(e.target.value)} placeholder="Your notes…" />
      <div className="flex gap-2">
        <button className="btn-primary" disabled={!draft?.trim()} onClick={() => save(draft!)}>Save notes</button>
        {aiStatus().available && <button className="btn-ghost" disabled={busy} onClick={generate}>{busy ? 'STENO is writing…' : 'Draft with STENO'}</button>}
      </div>
    </div>
  )
}

function SyllabusEditor({ s }: { s: Subject }) {
  const { refresh } = useStore()
  const [text, setText] = useState('')
  const add = async () => {
    const titles = syllabusTopics(text)
    const half = Math.ceil((s.content.topics.length + titles.length) / 2)
    const topics: Topic[] = [...s.content.topics, ...titles.map((title, i) => ({ id: `syl-${Date.now()}-${i}`, title, term: 'final' as const, explain: '', notes: [], examples: [], exercise: '' }))].map((t, i) => ({ ...t, term: i < half ? 'midterm' : 'final' }))
    await repo.saveSubject({ ...s, content: { ...s.content, topics } }, 'personal')
    setText('')
    await refresh()
  }
  return (
    <div className="mt-4 rounded-xl bg-brand-50 p-3">
      <p className="mb-1 text-sm font-semibold text-brand-900">Add topics from your syllabus</p>
      <textarea className="input min-h-24 text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={'Week 1: Course orientation\nWeek 2: …'} />
      <button className="btn-primary mt-2" disabled={!text.trim()} onClick={add}>Add topics</button>
    </div>
  )
}
