import { Link } from 'react-router-dom'
import { CheckCircle2, PenLine } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { STENO_LESSONS } from '../content/steno/lessons'
import { Mascot } from '../components/brand/Mascot'
import { Meter } from '../components/ui/LineChart'

const SYS = { general: ['All systems', ''], gregg: ['Gregg', ''], pitman: ['Pitman', '!bg-amber-50 !text-amber-800 !ring-amber-200'] } as const

export default function StenoCenter() {
  const { progress } = useStore()
  const done = STENO_LESSONS.filter((l) => progress.has(`steno:${l.id}`)).length
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Stenography Learning Center" subtitle="20 lessons from the history of shorthand to court reporting" icon={PenLine} />
      <section className="card mb-6 flex flex-col items-center gap-4 sm:flex-row">
        <Mascot reaction="happy" size={130} say="Gregg or Pitman? Learn one system well!" bubbleSide="top" />
        <div className="flex-1 space-y-3 text-sm text-slate-700">
          <p>Each lesson has a beginner explanation, a detailed discussion, visuals, exercises with answer keys, a dictation script, a speed test and a quiz.</p>
          <p><b>Gregg and Pitman are different systems.</b> Lessons and diagrams are labeled <span className="chip">Gregg</span> or <span className="chip !bg-amber-50 !text-amber-800 !ring-amber-200">Pitman</span>. Never mix their symbols or rules — follow the system and edition your school uses.</p>
          <Meter value={(done / STENO_LESSONS.length) * 100} label={`${done} of ${STENO_LESSONS.length} lessons completed`} />
        </div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STENO_LESSONS.map((l) => (
          <Link key={l.id} to={`/steno/${l.id}`} className="card group !p-4 transition hover:ring-brand-300">
            <div className="flex items-start justify-between gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-100 font-bold text-brand-800">{l.no}</span>
              {progress.has(`steno:${l.id}`) && <CheckCircle2 className="text-emerald-600" size={20} aria-label="Completed" />}
            </div>
            <p className="mt-2 font-semibold text-brand-900 group-hover:text-brand-700">{l.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{l.beginner}</p>
            <div className="mt-2 flex gap-1"><span className={`chip ${SYS[l.system][1]}`}>{SYS[l.system][0]}</span><span className="chip !bg-slate-50 !text-slate-600 !ring-slate-200">{l.level}</span></div>
          </Link>
        ))}
      </div>
    </div>
  )
}
