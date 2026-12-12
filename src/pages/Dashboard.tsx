import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { BookMarked, CalendarDays, CheckCircle2, ClipboardCheck, Gauge, Library, Target } from 'lucide-react'
import { Mascot } from '../components/brand/Mascot'
import { LineChart, Meter } from '../components/ui/LineChart'
import { useStore } from '../app/store'
import { repo } from '../lib/repo'
import { iso, parseISO, daysBetween } from '../lib/planner'
import type { PlannerSubject, StudyTask } from '../lib/types'
import { LIBRARY } from '../content/library'
import { CATEGORY_LABEL, SEM_LABEL, YEAR_LABEL } from '../content/curriculum'

const short = (d: string) => new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })

export default function Dashboard() {
  const { profile, enrolled, progress, attempts, steno } = useStore()
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [exams, setExams] = useState<PlannerSubject[]>([])
  useEffect(() => {
    repo.listTasks().then(setTasks)
    repo.listPlannerSubjects().then(setExams)
  }, [])
  const today = iso(new Date())
  const todayTasks = tasks.filter((t) => t.date === today)
  const upcoming = exams.filter((e) => e.examDate && e.examDate >= today).sort((a, b) => a.examDate!.localeCompare(b.examDate!))

  const subjProgress = enrolled.map((s) => {
    const done = s.content.topics.filter((t) => progress.has(`${s.id}:${t.id}`)).length
    return { s, pct: s.content.topics.length ? (done / s.content.topics.length) * 100 : 0, done }
  })
  const completedModules = subjProgress.reduce((a, b) => a + b.done, 0)
  const overall = subjProgress.length ? subjProgress.reduce((a, b) => a + b.pct, 0) / subjProgress.length : 0
  const quizData = attempts.slice(0, 12).reverse().map((a) => ({ label: short(a.createdAt), value: a.percent, detail: `${a.subjectTitle} (${a.kind})` }))
  const wpmData = steno.filter((s) => s.wpm > 0).slice(0, 12).reverse().map((s) => ({ label: short(s.createdAt), value: s.wpm, detail: `${s.kind}, ${s.accuracy}% accuracy` }))
  const bestWpm = Math.max(0, ...steno.map((s) => s.wpm))
  const weak = attempts.flatMap((a) => a.weakTopics.map((w) => ({ ...w, subjectId: a.subjectId }))).slice(0, 4)
  const recommended = useMemo(() => {
    const ids = new Set<string>()
    if (profile) ids.add(`d-year${profile.yearLevel}`)
    if (enrolled.some((s) => s.category === 'major')) ids.add('c-fundamentals')
    ids.add('a-study')
    ids.add('a-time')
    return LIBRARY.filter((l) => ids.has(l.id)).slice(0, 4)
  }, [profile, enrolled])
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Magandang umaga' : hour < 18 ? 'Magandang hapon' : 'Magandang gabi'
  if (!profile) return null

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="card flex flex-col items-center gap-4 overflow-visible bg-gradient-to-r from-brand-600 to-brand-800 !p-6 text-white sm:flex-row">
        <Mascot reaction="wave" size={150} say={todayTasks.length ? `${todayTasks.filter((t) => !t.done).length} task(s) today. Kaya mo 'yan!` : 'Ready to study? Tara!'} bubbleSide="top" />
        <div className="flex-1">
          <p className="text-sm text-brand-100">{greet},</p>
          <h1 className="text-3xl font-bold">{profile.fullName || 'Student'}! 👋</h1>
          <p className="mt-1 text-brand-100">{YEAR_LABEL[profile.yearLevel]} · {SEM_LABEL[profile.semester]} · BSOA major in Stenography</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/lab" className="btn bg-white text-brand-800 hover:bg-brand-50">Daily steno practice</Link>
            <Link to="/professor" className="btn bg-brand-500/40 text-white ring-1 ring-white/40 hover:bg-brand-500/60">Ask STENO</Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Target} label="Overall progress" value={`${Math.round(overall)}%`} />
        <Stat icon={CheckCircle2} label="Modules completed" value={String(completedModules)} />
        <Stat icon={ClipboardCheck} label="Latest quiz" value={attempts[0] ? `${attempts[0].percent}%` : '—'} />
        <Stat icon={Gauge} label="Best practice speed" value={bestWpm ? `${bestWpm} wpm` : '—'} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-brand-900"><BookMarked size={18} /> Enrolled subjects</h2>
          {enrolled.length === 0 && <p className="text-sm text-slate-500">No subjects yet. <Link className="font-semibold text-brand-700" to="/curriculum">Enroll from the curriculum</Link>.</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {subjProgress.map(({ s, pct }) => (
              <Link key={s.id} to={`/subjects/${s.id}`} className="rounded-xl p-3 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:ring-brand-200">
                <p className="text-xs font-semibold text-brand-600">{s.code} · {CATEGORY_LABEL[s.category]}</p>
                <p className="mb-2 font-medium text-slate-800">{s.title}</p>
                <Meter value={pct} label="Topics done" />
              </Link>
            ))}
          </div>
        </section>
        <section className="card">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-brand-900"><CalendarDays size={18} /> Today's lessons</h2>
          {todayTasks.length === 0 ? (
            <p className="text-sm text-slate-500">No tasks today. <Link to="/planner" className="font-semibold text-brand-700">Generate a study plan</Link>.</p>
          ) : (
            <ul className="space-y-2">
              {todayTasks.map((t) => (
                <li key={t.id} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1 accent-brand-600" checked={t.done} onChange={async () => { const n = { ...t, done: !t.done }; setTasks((x) => x.map((y) => (y.id === t.id ? n : y))); await repo.saveTasks([n]) }} aria-label={`Mark ${t.title} done`} />
                  <span className={t.done ? 'text-slate-400 line-through' : ''}><b>{t.subjectName}</b> — {t.title} <span className="text-slate-400">({t.minutes} min)</span></span>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mb-2 mt-5 text-sm font-semibold text-brand-900">Upcoming exams</h3>
          {upcoming.length === 0 ? <p className="text-sm text-slate-500">Add exam dates in the <Link to="/planner" className="font-semibold text-brand-700">planner</Link>.</p> : (
            <ul className="space-y-1.5 text-sm">
              {upcoming.slice(0, 5).map((e) => {
                const d = daysBetween(new Date(), parseISO(e.examDate!))
                return <li key={e.id} className="flex justify-between"><span>{e.name} <span className="text-slate-400">{e.examLabel}</span></span><span className={`chip ${d <= 3 ? '!bg-rose-50 !text-rose-700 !ring-rose-200' : ''}`}>{d === 0 ? 'Today' : `${d} day${d > 1 ? 's' : ''}`}</span></li>
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-semibold text-brand-900">Quiz & exam scores</h2>
          <p className="mb-2 text-xs text-slate-500">Percent score, last 12 attempts</p>
          <LineChart data={quizData} unit="%" max={100} title="Quiz and exam scores over time" />
        </section>
        <section className="card">
          <h2 className="font-semibold text-brand-900">Steno speed progress</h2>
          <p className="mb-2 text-xs text-slate-500">Words per minute, last 12 practice sessions</p>
          <LineChart data={wpmData} unit=" wpm" title="Stenography speed over time" />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card">
          <h2 className="mb-3 font-semibold text-brand-900">Focus areas</h2>
          {weak.length === 0 ? <p className="text-sm text-slate-500">Take a quiz and STENO will spot topics to review.</p> : (
            <ul className="space-y-2 text-sm">{weak.map((w, i) => <li key={i} className="flex justify-between gap-2"><Link className="text-brand-700 hover:underline" to={w.subjectId.startsWith("steno-") ? `/steno/${w.topicId}` : `/subjects/${w.subjectId}#${w.topicId}`}>{w.title}</Link><span className="tabular-nums text-slate-600">{w.percent}%</span></li>)}</ul>
          )}
        </section>
        <section className="card">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-brand-900"><Library size={18} /> Recommended materials</h2>
          <ul className="space-y-2 text-sm">{recommended.map((r) => <li key={r.id}><Link to={`/library#${r.id}`} className="font-medium text-brand-700 hover:underline">{r.title}</Link><p className="text-xs text-slate-500">{r.description}</p></li>)}</ul>
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold text-brand-900">Calendar</h2>
          <MiniCalendar marks={new Map([...tasks.map((t) => [t.date, 'task'] as [string, string]), ...exams.filter((e) => e.examDate).map((e) => [e.examDate!, 'exam'] as [string, string])])} />
          <p className="mt-2 flex gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-brand-500" /> study task</span><span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-rose-500" /> exam</span></p>
        </section>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: typeof Target; label: string; value: string }) {
  return (
    <div className="card !p-4">
      <Icon size={18} className="text-brand-600" />
      <p className="mt-2 text-2xl font-bold tabular-nums text-brand-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  )
}

export function MiniCalendar({ marks, month = new Date() }: { marks: Map<string, string>; month?: Date }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const today = iso(new Date())
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">{first.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="font-semibold text-slate-400">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />
          const key = iso(new Date(month.getFullYear(), month.getMonth(), d))
          const m = marks.get(key)
          return (
            <span key={i} className={`relative rounded-md py-1 ${key === today ? 'bg-brand-600 font-bold text-white' : 'text-slate-700'}`}>
              {d}
              {m && <i className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${m === 'exam' ? 'bg-rose-500' : key === today ? 'bg-white' : 'bg-brand-500'}`} />}
            </span>
          )
        })}
      </div>
    </div>
  )
}
