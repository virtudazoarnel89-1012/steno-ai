import { useState } from 'react'
import { Settings as Cog } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { repo } from '../lib/repo'
import type { Language, Profile, TeachingMode } from '../lib/types'

export default function SettingsPage() {
  const { profile, setProfile } = useStore()
  const [p, setP] = useState<Profile>(profile!)
  const [saved, setSaved] = useState(false)
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const n = await repo.updateProfile({ fullName: p.fullName, school: p.school, yearLevel: p.yearLevel, semester: p.semester, language: p.language, mode: p.mode, dailyGoalMinutes: p.dailyGoalMinutes })
    setProfile(n)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }
  const exportData = async () => {
    const data = { profile: p, attempts: await repo.listAttempts(), steno: await repo.listSteno(), tasks: await repo.listTasks(), progress: await repo.getProgress() }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    a.download = 'steno-ai-my-data.json'
    a.click()
  }
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Settings" subtitle={p.email} icon={Cog} />
      <form onSubmit={save} className="card grid max-w-2xl gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="fn">Full name</label><input id="fn" className="input" value={p.fullName} onChange={(e) => setP({ ...p, fullName: e.target.value })} /></div>
        <div><label className="label" htmlFor="sc">School</label><input id="sc" className="input" value={p.school} onChange={(e) => setP({ ...p, school: e.target.value })} /></div>
        <div><label className="label" htmlFor="yl">Year level</label><select id="yl" className="input" value={p.yearLevel} onChange={(e) => setP({ ...p, yearLevel: Number(e.target.value) as 1 })}>{[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}</select></div>
        <div><label className="label" htmlFor="sm">Semester</label><select id="sm" className="input" value={p.semester} onChange={(e) => setP({ ...p, semester: Number(e.target.value) as 1 })}><option value={1}>First semester</option><option value={2}>Second semester</option></select></div>
        <div><label className="label" htmlFor="lg">STENO's language</label><select id="lg" className="input" value={p.language} onChange={(e) => setP({ ...p, language: e.target.value as Language })}><option value="en">English</option><option value="fil">Filipino</option><option value="taglish">Taglish</option></select></div>
        <div><label className="label" htmlFor="md">Teaching mode</label><select id="md" className="input" value={p.mode} onChange={(e) => setP({ ...p, mode: e.target.value as TeachingMode })}>{['beginner', 'college', 'exam', 'practice', 'professor'].map((m) => <option key={m} value={m} className="capitalize">{m}</option>)}</select></div>
        <div><label className="label" htmlFor="dg">Daily study goal (minutes)</label><input id="dg" type="number" min={15} step={15} className="input" value={p.dailyGoalMinutes} onChange={(e) => setP({ ...p, dailyGoalMinutes: Number(e.target.value) })} /></div>
        <div className="flex items-end gap-2 sm:col-span-2"><button className="btn-primary">Save</button>{saved && <span className="text-sm text-emerald-700">Saved ✓</span>}</div>
        <p className="text-xs text-slate-500 sm:col-span-2">Changing your year or semester updates your default enrolled subjects unless you picked subjects yourself in the Curriculum page.</p>
      </form>
      <div className="card mt-4 max-w-2xl">
        <h2 className="mb-2 font-semibold text-brand-900">Your data</h2>
        <p className="mb-3 text-sm text-slate-600">{repo.mode === 'demo' ? 'Demo mode: everything is stored in this browser only.' : 'Your progress, results and chats are stored in your secure account. Only you and administrators can view your records.'}</p>
        <button className="btn-ghost" onClick={exportData}>Download my data (JSON)</button>
      </div>
    </div>
  )
}
