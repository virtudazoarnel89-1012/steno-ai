import { useEffect, useState } from 'react'
import { Download, FileText, Library as LibIcon, Loader2 } from 'lucide-react'
import { PageHeader } from '../app/Layout'
import { useStore } from '../app/store'
import { LIBRARY, SECTION_LABEL, type LibraryItem, type LibrarySection } from '../content/library'
import { downloadBook } from '../lib/pdf'
import { repo } from '../lib/repo'
import type { Material } from '../lib/types'

export default function LibraryPage() {
  const { materials, catalog } = useStore()
  const [section, setSection] = useState<LibrarySection | 'all' | 'uploads'>('all')
  useEffect(() => {
    const h = location.hash.slice(1)
    if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }, [])
  const items = LIBRARY.filter((l) => section === 'all' || l.section === section)
  const pdfs = materials.filter((m) => m.kind !== 'note' || m.body)
  return (
    <div className="pb-20 lg:pb-0">
      <PageHeader title="Digital Library" subtitle="Original downloadable PDFs: cover, contents, objectives, lessons, exercises, answer keys and references" icon={LibIcon} />
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {(['all', 'A', 'B', 'C', 'D', 'E', 'uploads'] as const).map((s) => (
          <button key={s} onClick={() => setSection(s)} className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold ${section === s ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{s === 'all' ? 'All' : s === 'uploads' ? `From instructors (${pdfs.length})` : `${s}. ${SECTION_LABEL[s]}`}</button>
        ))}
      </div>
      {section === 'uploads' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {pdfs.length === 0 && <p className="text-sm text-slate-500">No uploaded materials yet. Administrators can upload PDFs in the Admin dashboard.</p>}
          {pdfs.map((m) => <UploadedCard key={m.id} m={m} subject={catalog.find((s) => s.id === m.subjectId)?.title} />)}
        </div>
      ) : (
        (['A', 'B', 'C', 'D', 'E'] as const).filter((s) => items.some((i) => i.section === s)).map((s) => (
          <section key={s} className="mb-6">
            <h2 className="mb-3 font-semibold text-brand-900">{s}. {SECTION_LABEL[s]}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.filter((i) => i.section === s).map((i) => <BookCard key={i.id} item={i} />)}</div>
          </section>
        ))
      )}
      <p className="mt-4 text-xs text-slate-500">All STENO AI books are original study materials written for this app. They summarize standard concepts and cite recommended textbooks; they do not reproduce copyrighted textbooks.</p>
    </div>
  )
}

const COVER: Record<LibrarySection, string> = { A: 'from-sky-500 to-brand-600', B: 'from-brand-600 to-brand-800', C: 'from-brand-700 to-brand-900', D: 'from-amber-400 to-amber-600', E: 'from-teal-500 to-teal-700' }

function BookCard({ item }: { item: LibraryItem }) {
  const { catalog, enrolled } = useStore()
  const [busy, setBusy] = useState(false)
  const [sub, setSub] = useState(enrolled[0]?.id ?? catalog[0].id)
  const download = () => {
    setBusy(true)
    // Let the spinner paint before the (synchronous) PDF build.
    setTimeout(() => {
      try {
        const spec = item.build(catalog, sub)
        downloadBook(spec, `${spec.title.replace(/[^\w]+/g, '_')}.pdf`)
      } finally {
        setBusy(false)
      }
    }, 30)
  }
  return (
    <article id={item.id} className="card flex flex-col !p-0 overflow-hidden">
      <div className={`bg-gradient-to-br ${COVER[item.section]} p-4 text-white`}>
        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">STENO AI · {SECTION_LABEL[item.section]}</p>
        <p className="mt-1 font-display text-lg font-bold leading-tight">{item.title}</p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="flex-1 text-sm text-slate-600">{item.description}</p>
        {item.needsSubject && (
          <select className="input" value={sub} onChange={(e) => setSub(e.target.value)} aria-label="Subject for reviewer">
            {catalog.filter((s) => s.content.topics.length).map((s) => <option key={s.id} value={s.id}>{s.code} — {s.title}</option>)}
          </select>
        )}
        <button className="btn-primary" onClick={download} disabled={busy}>{busy ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}{busy ? 'Preparing PDF…' : 'Download PDF'}</button>
      </div>
    </article>
  )
}

function UploadedCard({ m, subject }: { m: Material; subject?: string }) {
  const open = async () => {
    const url = m.url ?? (await repo.materialUrl(m))
    if (url) window.open(url, '_blank', 'noopener')
    else alert('This file is not available.')
  }
  return (
    <div className="card flex items-start gap-3 !p-4">
      <FileText className="mt-0.5 shrink-0 text-brand-600" />
      <div className="flex-1">
        <p className="font-semibold">{m.title}</p>
        <p className="text-xs text-slate-500">{subject ?? 'General'} · {m.kind.toUpperCase()}</p>
        {m.kind === 'note' ? <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{m.body}</p> : <button className="btn-ghost mt-2 !py-1" onClick={open}><Download size={14} /> Open</button>}
      </div>
    </div>
  )
}
