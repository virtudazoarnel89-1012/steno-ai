import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, GraduationCap, Upload } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { CATEGORY_LABEL, PROVISIONAL_SUBJECTS, SEM_LABEL, YEAR_LABEL } from '../content/curriculum'
import { parseCurriculumText, toSubjects, type ParsedSubject } from '../lib/curriculumParse'
import { aiJSON, aiStatus } from '../lib/ai'
import { repo } from '../lib/repo'
import type { Subject } from '../lib/types'

export default function Curriculum() {
  const { catalog, enrollment, setEnrollment, profile, refresh, personal } = useStore()
  const [year, setYear] = useState(profile?.yearLevel ?? 1)
  const [showUpload, setShowUpload] = useState(false)
  const bySem = useMemo(() => [1, 2].map((sem) => catalog.filter((s) => s.year === year && s.semester === sem)), [catalog, year])
  const toggle = (id: string) => setEnrollment(enrollment.includes(id) ? enrollment.filter((x) => x !== id) : [...enrollment, id])

  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Curriculum" subtitle="BSOA major in Stenography · Years 1–4" icon={GraduationCap} actions={<button className="btn-primary" onClick={() => setShowUpload((s) => !s)}><Upload size={16} /> Upload my curriculum</button>} />
      <div className="mb-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
        <AlertTriangle className="shrink-0" size={20} />
        <p><b>Provisional learning framework.</b> These subjects are a study guide modeled on common BSOA programs in the Philippines. They are <b>not</b> an official CHED or school curriculum. Upload your school's official curriculum or syllabus so STENO can follow it exactly. Your uploaded subjects are marked <span className="chip">My curriculum</span>.</p>
      </div>
      {showUpload && <UploadPanel onDone={() => { setShowUpload(false); refresh() }} />}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {[1, 2, 3, 4].map((y) => (
          <button key={y} role="tab" aria-selected={year === y} className={year === y ? 'btn-primary' : 'btn-ghost'} onClick={() => setYear(y as 1)}>{YEAR_LABEL[y]}</button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {bySem.map((subs, i) => (
          <section key={i} className="card">
            <h2 className="mb-3 flex items-center justify-between font-semibold text-brand-900">{SEM_LABEL[i + 1]} <span className="text-xs font-normal text-slate-500">{subs.reduce((a, s) => a + s.units, 0)} units</span></h2>
            <ul className="divide-y divide-slate-100">
              {subs.map((s) => <SubjectRow key={s.id} s={s} enrolled={enrollment.includes(s.id)} onToggle={() => toggle(s.id)} />)}
              {subs.length === 0 && <li className="py-3 text-sm text-slate-500">No subjects.</li>}
            </ul>
          </section>
        ))}
      </div>
      {personal.length > 0 && (
        <p className="mt-4 text-xs text-slate-500">
          You have {personal.length} subject(s) from your uploaded curriculum.{' '}
          <button className="font-semibold text-rose-700 hover:underline" onClick={async () => { if (confirm('Remove all subjects from your uploaded curriculum?')) { for (const s of personal) await repo.deleteSubject(s.id, 'personal'); refresh() } }}>Remove them</button>
        </p>
      )}
    </div>
  )
}

function SubjectRow({ s, enrolled, onToggle }: { s: Subject; enrolled: boolean; onToggle: () => void }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={enrolled} onChange={onToggle} aria-label={`Enroll in ${s.title}`} />
      <Link to={`/subjects/${s.id}`} className="min-w-0 flex-1 hover:text-brand-700">
        <p className="truncate font-medium">{s.title}</p>
        <p className="text-xs text-slate-500">{s.code} · {s.units} units · {CATEGORY_LABEL[s.category]}</p>
      </Link>
      {s.customOwner ? <span className="chip">My curriculum</span> : s.provisional ? <span className="chip !bg-amber-50 !text-amber-800 !ring-amber-200">Provisional</span> : <span className="chip !bg-emerald-50 !text-emerald-800 !ring-emerald-200">School</span>}
    </li>
  )
}

function UploadPanel({ onDone }: { onDone: () => void }) {
  const { profile, setEnrollment, enrollment } = useStore()
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<ParsedSubject[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function onFile(f: File) {
    setMsg('')
    try {
      await repo.uploadCurriculumFile(f)
    } catch (e) {
      setMsg(`File not stored: ${(e as Error).message}`)
    }
    if (/\.(txt|csv|tsv|md)$/i.test(f.name) || f.type.startsWith('text/')) setText(await f.text())
    else setMsg((m) => `${m} Saved "${f.name}". STENO can read .txt/.csv files directly — for PDF or images, copy the subject list and paste it below.`.trim())
  }
  async function parse(useAI: boolean) {
    setBusy(true)
    setMsg('')
    try {
      if (useAI) {
        const r = await aiJSON<{ subjects: ParsedSubject[] }>('parse_curriculum', { text })
        setParsed(r.subjects)
      } else setParsed(parseCurriculumText(text))
    } catch (e) {
      setMsg((e as Error).message)
      setParsed(parseCurriculumText(text))
    } finally {
      setBusy(false)
    }
  }
  async function save() {
    const subs = toSubjects(parsed, PROVISIONAL_SUBJECTS, profile!.id)
    for (const s of subs) await repo.saveSubject(s, 'personal')
    await setEnrollment([...new Set([...enrollment, ...subs.filter((s) => s.year === profile!.yearLevel && s.semester === profile!.semester).map((s) => s.id)])])
    onDone()
  }
  return (
    <section className="card mb-6 space-y-3">
      <h2 className="font-semibold text-brand-900">Upload your official curriculum or prospectus</h2>
      <p className="text-sm text-slate-600">Upload a file (stored privately in your account) and paste the subject list. One subject per line, e.g. <code className="rounded bg-slate-100 px-1">STENO 1 Elementary Shorthand 3</code>, with headings like <code className="rounded bg-slate-100 px-1">First Year - Second Semester</code>, or CSV: <code className="rounded bg-slate-100 px-1">Code, Title, Year, Sem, Units</code>.</p>
      <input type="file" accept=".txt,.csv,.tsv,.md,.pdf,image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} className="text-sm" />
      <textarea className="input min-h-40 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder={'First Year - First Semester\nGE 101 Understanding the Self 3\nSTENO 1 Elementary Shorthand 3'} />
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={!text.trim() || busy} onClick={() => parse(false)}>Read subjects</button>
        <button className="btn-ghost" disabled={!text.trim() || busy || !aiStatus().available} title={aiStatus().reason ?? ''} onClick={() => parse(true)}>{busy ? 'Reading…' : 'Read with STENO AI'}</button>
      </div>
      {msg && <p className="text-sm text-amber-800">{msg}</p>}
      {parsed.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Found {parsed.length} subjects — check and edit before saving:</p>
          <div className="max-h-72 overflow-auto rounded-xl ring-1 ring-slate-200">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs text-slate-500"><tr><th className="p-2">Code</th><th>Title</th><th>Year</th><th>Sem</th><th>Units</th><th>Type</th><th /></tr></thead>
              <tbody>
                {parsed.map((p, i) => {
                  const upd = (patch: Partial<ParsedSubject>) => setParsed((x) => x.map((y, j) => (j === i ? { ...y, ...patch } : y)))
                  return (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-1"><input className="input !py-1" value={p.code} onChange={(e) => upd({ code: e.target.value })} /></td>
                      <td className="p-1"><input className="input !py-1" value={p.title} onChange={(e) => upd({ title: e.target.value })} /></td>
                      <td className="p-1"><select className="input !py-1" value={p.year} onChange={(e) => upd({ year: Number(e.target.value) as 1 })}>{[1, 2, 3, 4].map((y) => <option key={y}>{y}</option>)}</select></td>
                      <td className="p-1"><select className="input !py-1" value={p.semester} onChange={(e) => upd({ semester: Number(e.target.value) as 1 })}>{[1, 2].map((y) => <option key={y}>{y}</option>)}</select></td>
                      <td className="p-1"><input type="number" className="input !w-16 !py-1" value={p.units} onChange={(e) => upd({ units: Number(e.target.value) })} /></td>
                      <td className="p-1"><select className="input !py-1" value={p.category} onChange={(e) => upd({ category: e.target.value as 'core' })}>{Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                      <td className="p-1"><button className="text-rose-600" aria-label="Remove" onClick={() => setParsed((x) => x.filter((_, j) => j !== i))}>✕</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <button className="btn-primary mt-3" onClick={save}>Save to my curriculum</button>
        </div>
      )}
    </section>
  )
}
