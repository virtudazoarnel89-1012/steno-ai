import { useEffect, useMemo, useState } from 'react'
import { CalendarCheck, Lightbulb, Plus, Trash2, Wand2 } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { Meter } from '../components/ui/LineChart'
import { Mascot } from '../components/brand/Mascot'
import { MiniCalendar } from './Dashboard'
import { addDays, generatePlan, iso, parseISO, recommendations } from '../lib/planner'
import { repo, uid } from '../lib/repo'
import type { PlannerSubject, StudyTask } from '../lib/types'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const PREF_KEY = 'steno-ai:v1:planner-prefs'

export default function Planner() {
  const { profile, enrolled, catalog, progress, attempts, refresh } = useStore()
  const [subs, setSubs] = useState<PlannerSubject[]>([])
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [prefs, setPrefs] = useState<{ minutes: number[]; session: number }>(() => {
    try { return JSON.parse(localStorage.getItem(PREF_KEY) ?? '') } catch { return { minutes: [60, 120, 120, 120, 120, 120, 90], session: 30 } }
  })
  const [view, setView] = useState<'week' | 'month'>('week')
  const [msg, setMsg] = useState('')
  useEffect(() => { repo.listPlannerSubjects().then(setSubs); repo.listTasks().then(setTasks) }, [])
  useEffect(() => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs))
  }, [prefs])
  const today = iso(new Date())

  const saveSub = async (s: PlannerSubject) => { setSubs((x) => [...x.filter((y) => y.id !== s.id), s]); await repo.savePlannerSubject(s) }
  const importEnrolled = async () => {
    for (const s of enrolled.filter((e) => !subs.some((p) => p.subjectId === e.id))) await saveSub({ id: uid(), userId: profile!.id, name: s.title, subjectId: s.id, difficulty: s.category === 'major' ? 4 : 3 })
  }
  const generate = async (days: number) => {
    const plan = generatePlan(subs, { start: new Date(), days, minutesByWeekday: prefs.minutes, sessionLength: prefs.session, completedTopicKeys: progress, catalog, userId: profile!.id })
    const stale = tasks.filter((t) => t.source === 'auto' && t.date >= today && !t.done)
    await repo.deleteTasks(stale.map((t) => t.id))
    await repo.saveTasks(plan)
    setTasks((x) => [...x.filter((t) => !stale.includes(t)), ...plan])
    setMsg(`Created ${plan.length} study blocks for the next ${days} days.`)
    setView(days > 7 ? 'month' : 'week')
  }
  const toggle = async (t: StudyTask) => { const n = { ...t, done: !t.done }; setTasks((x) => x.map((y) => (y.id === t.id ? n : y))); await repo.saveTasks([n]) }
  const weak = attempts.flatMap((a) => a.weakTopics.map((w) => ({ subjectTitle: a.subjectTitle, topic: w.title, percent: w.percent }))).slice(0, 5)
  const recs = recommendations(subs, weak, new Date())
  const horizon = view === 'week' ? 7 : 30
  const days = Array.from({ length: horizon }, (_, i) => iso(addDays(new Date(), i)))
  const todayMin = tasks.filter((t) => t.date === today && t.done).reduce((a, t) => a + t.minutes, 0)
  const goal = profile?.dailyGoalMinutes ?? 60
  const marks = useMemo(() => new Map<string, string>([...tasks.map((t) => [t.date, 'task'] as [string, string]), ...subs.filter((s) => s.examDate).map((s) => [s.examDate!, 'exam'] as [string, string])]), [tasks, subs])

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <PageHeader title="AI Study Planner" subtitle="Prioritizes difficult subjects and upcoming exams" icon={CalendarCheck} />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-brand-900">My subjects & exam dates</h2>
            <div className="flex gap-2">
              <button className="btn-ghost !py-1" onClick={importEnrolled}>Add enrolled subjects</button>
              <button className="btn-ghost !py-1" onClick={() => saveSub({ id: uid(), userId: profile!.id, name: 'New subject', difficulty: 3 })}><Plus size={14} /> Custom</button>
            </div>
          </div>
          {subs.length === 0 && <p className="text-sm text-slate-500">Add subjects, rate how difficult they are for you and enter exam dates.</p>}
          <div className="space-y-2">
            {subs.map((s) => (
              <div key={s.id} className="grid items-end gap-2 rounded-xl p-2 ring-1 ring-slate-200 sm:grid-cols-[1fr_130px_150px_120px_auto]">
                <div><label className="label">Subject</label>{s.subjectId ? <p className="py-2 text-sm font-medium">{s.name}</p> : <input className="input" value={s.name} onChange={(e) => setSubs((x) => x.map((y) => (y.id === s.id ? { ...y, name: e.target.value } : y)))} onBlur={() => repo.savePlannerSubject(s)} />}</div>
                <div><label className="label">Difficulty {s.difficulty}/5</label><input type="range" min={1} max={5} value={s.difficulty} onChange={(e) => saveSub({ ...s, difficulty: Number(e.target.value) })} className="w-full accent-brand-600" aria-label={`Difficulty for ${s.name}`} /></div>
                <div><label className="label">Exam date</label><input type="date" className="input" value={s.examDate ?? ''} onChange={(e) => saveSub({ ...s, examDate: e.target.value || undefined })} /></div>
                <div><label className="label">Exam</label><select className="input" value={s.examLabel ?? 'Midterm'} onChange={(e) => saveSub({ ...s, examLabel: e.target.value })}>{['Prelim', 'Midterm', 'Pre-final', 'Final', 'Quiz', 'Board review'].map((x) => <option key={x}>{x}</option>)}</select></div>
                <button className="btn-danger !px-2.5" aria-label={`Remove ${s.name}`} onClick={async () => { setSubs((x) => x.filter((y) => y.id !== s.id)); await repo.deletePlannerSubject(s.id) }}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <h3 className="mb-2 mt-5 text-sm font-semibold text-brand-900">Available study time (minutes per day)</h3>
          <div className="grid grid-cols-7 gap-1.5">
            {DAYS.map((d, i) => <label key={d} className="text-center text-xs text-slate-500">{d}<input type="number" min={0} step={15} className="input mt-1 !px-1 text-center" value={prefs.minutes[i]} onChange={(e) => setPrefs((p) => ({ ...p, minutes: p.minutes.map((m, j) => (j === i ? Number(e.target.value) : m)) }))} /></label>)}
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">Study block length <select className="input !w-auto !py-1" value={prefs.session} onChange={(e) => setPrefs((p) => ({ ...p, session: Number(e.target.value) }))}>{[20, 25, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-primary" disabled={!subs.length} onClick={() => generate(7)}><Wand2 size={16} /> Generate weekly plan</button>
            <button className="btn-ghost" disabled={!subs.length} onClick={() => generate(30)}><Wand2 size={16} /> Generate monthly plan</button>
          </div>
          {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
        </section>
        <aside className="space-y-4">
          <section className="card">
            <h2 className="mb-2 font-semibold text-brand-900">Daily goal</h2>
            <Meter value={(todayMin / goal) * 100} label={`${todayMin} of ${goal} minutes today`} />
            <label className="mt-3 flex items-center gap-2 text-xs text-slate-500">Goal <input type="number" min={15} step={15} className="input !w-20 !py-1" value={goal} onChange={async (e) => { await repo.updateProfile({ dailyGoalMinutes: Number(e.target.value) }); refresh() }} /> minutes</label>
          </section>
          <section className="card">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-brand-900"><Lightbulb size={18} /> STENO recommends</h2>
            <ul className="space-y-2 text-sm">{recs.map((r) => <li key={r}>• {r}</li>)}</ul>
          </section>
          <section className="card"><MiniCalendar marks={marks} /></section>
        </aside>
      </div>
      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-brand-900">{view === 'week' ? 'This week' : 'Next 30 days'}</h2>
          <div className="flex gap-1">{(['week', 'month'] as const).map((v) => <button key={v} className={view === v ? 'btn-primary !py-1' : 'btn-ghost !py-1'} onClick={() => setView(v)}>{v === 'week' ? 'Weekly' : 'Monthly'}</button>)}</div>
        </div>
        {tasks.length === 0 ? <div className="flex flex-col items-center py-6"><Mascot reaction="thinking" size={110} say="Gawa tayo ng schedule!" bubbleSide="top" /></div> : (
          <div className={`grid gap-3 ${view === 'week' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3 lg:grid-cols-5'}`}>
            {days.map((d) => {
              const dt = tasks.filter((t) => t.date === d)
              const exams = subs.filter((s) => s.examDate === d)
              return (
                <div key={d} className={`rounded-xl p-3 ring-1 ${d === today ? 'bg-brand-50 ring-brand-300' : 'ring-slate-200'}`}>
                  <p className="text-xs font-semibold text-slate-500">{parseISO(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                  {exams.map((e) => <p key={e.id} className="mt-1 rounded bg-rose-50 px-1.5 py-0.5 text-xs font-semibold text-rose-700">📝 {e.name} {e.examLabel}</p>)}
                  <ul className="mt-1 space-y-1">{dt.map((t) => <li key={t.id} className="flex items-start gap-1.5 text-xs"><input type="checkbox" className="mt-0.5 accent-brand-600" checked={t.done} onChange={() => toggle(t)} aria-label={`Done: ${t.title}`} /><span className={t.done ? 'text-slate-400 line-through' : ''}><b>{t.subjectName}</b>: {t.title} ({t.minutes}m)</span></li>)}</ul>
                  {!dt.length && !exams.length && <p className="mt-1 text-xs text-slate-400">Rest day</p>}
                  <AddTask date={d} onAdd={async (title, minutes) => { const t: StudyTask = { id: uid(), userId: profile!.id, date: d, subjectName: 'Personal', title, minutes, done: false, source: 'manual' }; setTasks((x) => [...x, t]); await repo.saveTasks([t]) }} />
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function AddTask({ date, onAdd }: { date: string; onAdd: (title: string, minutes: number) => void }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  if (!open) return <button className="mt-1 text-[11px] font-semibold text-brand-700" onClick={() => setOpen(true)} aria-label={`Add task on ${date}`}>+ add</button>
  return <form className="mt-1 flex gap-1" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onAdd(title.trim(), 30); setTitle(''); setOpen(false) }}><input autoFocus className="input !px-2 !py-1 text-xs" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task (30 min)" /></form>
}
