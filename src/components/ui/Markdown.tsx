// Tiny, safe Markdown renderer (no HTML injection): headings, bold, italic, code, lists, paragraphs.
import { Fragment, type ReactNode } from 'react'

function inline(s: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_|\*[^*]+\*)/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('**')) out.push(<strong key={k++}>{t.slice(2, -2)}</strong>)
    else if (t.startsWith('`')) out.push(<code key={k++} className="rounded bg-slate-100 px-1 text-[0.9em]">{t.slice(1, -1)}</code>)
    else out.push(<em key={k++}>{t.slice(1, -1)}</em>)
    last = m.index + t.length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}

export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  const lines = text.split('\n')
  let list: { ordered: boolean; items: string[] } | null = null
  const flush = () => {
    if (!list) return
    const items = list.items.map((it, i) => <li key={i}>{inline(it)}</li>)
    blocks.push(list.ordered ? <ol key={blocks.length} className="mb-3 list-decimal space-y-1 pl-5">{items}</ol> : <ul key={blocks.length} className="mb-3 list-disc space-y-1 pl-5">{items}</ul>)
    list = null
  }
  for (const raw of lines) {
    const line = raw.trimEnd()
    const ul = /^\s*[-*•]\s+(.*)/.exec(line)
    const ol = /^\s*\d+[.)]\s+(.*)/.exec(line)
    if (ul || ol) {
      const ordered = !!ol
      if (!list || list.ordered !== ordered) {
        flush()
        list = { ordered, items: [] }
      }
      list.items.push((ul ?? ol)![1])
      continue
    }
    flush()
    if (!line.trim()) continue
    const h = /^(#{1,4})\s+(.*)/.exec(line)
    if (h) blocks.push(<p key={blocks.length} className="mb-2 mt-3 font-display font-semibold text-brand-900">{inline(h[2])}</p>)
    else blocks.push(<p key={blocks.length} className="mb-2 leading-relaxed">{inline(line)}</p>)
  }
  flush()
  return <Fragment>{blocks}</Fragment>
}
