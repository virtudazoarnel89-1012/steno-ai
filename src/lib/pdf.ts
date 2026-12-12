// PDF book generator (jsPDF). Every book has: cover page, table of contents, learning objectives,
// detailed lessons, examples, practice exercises, review questions, answer keys and references.
import { jsPDF } from 'jspdf'
import type { VisualId } from '../content/steno/lessons'

export interface BookSection {
  heading?: string
  paras?: string[]
  bullets?: string[]
  visual?: VisualId
}
export interface BookChapter {
  title: string
  objectives?: string[]
  sections: BookSection[]
  examples?: string[]
  exercises?: string[]
  review?: { q: string; a: string; choices?: string[] }[]
}
export interface BookSpec {
  title: string
  subtitle: string
  category: string
  objectives: string[]
  chapters: BookChapter[]
  references: string[]
  notice?: string
}

const W = 210
const H = 297
const M = 20
const BLUE: [number, number, number] = [30, 91, 214]
const NAVY: [number, number, number] = [20, 35, 77]
const GOLD: [number, number, number] = [245, 184, 46]

/** jsPDF standard fonts use WinAnsi encoding; replace characters it cannot show. */
export function clean(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/₱/g, 'PHP ')
    .replace(/→/g, '->')
    .replace(/[•·]/g, '-')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/≈/g, '~')
    .replace(/Σ/g, 'Sum')
    .replace(/²/g, '^2')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '')
}

class Writer {
  doc = new jsPDF({ unit: 'mm', format: 'a4' })
  y = M
  toc: { title: string; page: number; level: number }[] = []
  book: BookSpec
  constructor(book: BookSpec) {
    this.book = book
  }
  page() {
    return this.doc.getNumberOfPages()
  }
  newPage() {
    this.doc.addPage()
    this.y = M + 6
  }
  ensure(h: number) {
    if (this.y + h > H - M - 8) this.newPage()
  }
  text(s: string, size = 10.5, style: 'normal' | 'bold' | 'italic' = 'normal', color: [number, number, number] = [40, 40, 40], indent = 0, gap = 1.5) {
    this.doc.setFont('helvetica', style)
    this.doc.setFontSize(size)
    this.doc.setTextColor(...color)
    const lines = this.doc.splitTextToSize(clean(s), W - 2 * M - indent) as string[]
    const lh = size * 0.42
    for (const ln of lines) {
      this.ensure(lh)
      this.doc.text(ln, M + indent, this.y)
      this.y += lh
    }
    this.y += gap
  }
  h1(s: string) {
    this.newPage()
    this.toc.push({ title: s, page: this.page(), level: 1 })
    this.doc.setFillColor(...BLUE)
    this.doc.rect(0, 0, W, 4, 'F')
    this.text(s, 18, 'bold', NAVY, 0, 3)
    this.doc.setDrawColor(...GOLD)
    this.doc.setLineWidth(0.8)
    this.doc.line(M, this.y - 2, M + 30, this.y - 2)
    this.y += 4
  }
  h2(s: string, toc = true) {
    this.ensure(14)
    this.y += 2
    if (toc) this.toc.push({ title: s, page: this.page(), level: 2 })
    this.text(s, 13, 'bold', BLUE, 0, 2)
  }
  h3(s: string) {
    this.ensure(10)
    this.text(s, 11, 'bold', NAVY, 0, 1)
  }
  bullets(items: string[], numbered = false) {
    items.forEach((b, i) => this.text(`${numbered ? `${i + 1}.` : '-'} ${b}`, 10.5, 'normal', [40, 40, 40], 3, 0.8))
    this.y += 1.5
  }
  box(title: string, items: string[]) {
    this.ensure(16)
    const startY = this.y
    const startPage = this.page()
    this.y += 5
    this.text(title, 10.5, 'bold', NAVY, 4, 1)
    items.forEach((t) => this.text(`- ${t}`, 10, 'normal', [40, 40, 40], 6, 0.6))
    if (this.page() === startPage) {
      this.doc.setDrawColor(...BLUE)
      this.doc.setLineWidth(0.6)
      this.doc.line(M, startY + 1, M, this.y)
    }
    this.y += 3
  }
  visual(id: VisualId) {
    drawVisual(this, id)
  }
  footers() {
    const n = this.page()
    for (let i = 2; i <= n; i++) {
      this.doc.setPage(i)
      this.doc.setFont('helvetica', 'normal')
      this.doc.setFontSize(8)
      this.doc.setTextColor(130, 130, 130)
      this.doc.text(clean(`STENO AI - ${this.book.title}`), M, H - 10)
      this.doc.text(`Page ${i} of ${n}`, W - M, H - 10, { align: 'right' })
    }
  }
}

function cover(w: Writer, b: BookSpec) {
  const d = w.doc
  d.setFillColor(238, 245, 255)
  d.rect(0, 0, W, H, 'F')
  d.setFillColor(...BLUE)
  d.rect(0, 0, W, 92, 'F')
  d.setFillColor(...NAVY)
  d.rect(0, 92, W, 3, 'F')
  // mascot mark: visor head with cap
  const cx = W / 2
  d.setFillColor(255, 255, 255)
  d.roundedRect(cx - 22, 28, 44, 36, 14, 14, 'F')
  d.setFillColor(...NAVY)
  d.roundedRect(cx - 17, 33, 34, 25, 10, 10, 'F')
  d.circle(cx - 25, 46, 6, 'F')
  d.circle(cx + 25, 46, 6, 'F')
  d.setDrawColor(95, 212, 255)
  d.setLineWidth(1.3)
  d.lines([[3, -3], [3, 3]], cx - 11, 47)
  d.lines([[3, -3], [3, 3]], cx + 5, 47)
  d.lines([[3, 2], [3, -2]], cx - 3, 52)
  d.setFillColor(...NAVY)
  d.triangle(cx - 26, 24, cx, 13, cx + 26, 24, 'F')
  d.triangle(cx - 26, 24, cx, 33, cx + 26, 24, 'F')
  d.setDrawColor(...GOLD)
  d.setLineWidth(0.8)
  d.line(cx, 23, cx - 22, 26)
  d.line(cx - 22, 26, cx - 22, 34)
  d.setFont('helvetica', 'bold')
  d.setTextColor(255, 255, 255)
  d.setFontSize(12)
  d.text('STENO AI', cx, 78, { align: 'center' })
  d.setFont('helvetica', 'italic')
  d.setFontSize(9)
  d.text('Learn Smarter. Write Faster. Achieve More.', cx, 85, { align: 'center' })

  d.setTextColor(...BLUE)
  d.setFont('helvetica', 'bold')
  d.setFontSize(10)
  d.text(clean(b.category.toUpperCase()), M, 118)
  d.setTextColor(...NAVY)
  d.setFontSize(26)
  const tl = d.splitTextToSize(clean(b.title), W - 2 * M) as string[]
  d.text(tl, M, 132)
  let y = 132 + tl.length * 11
  d.setFont('helvetica', 'normal')
  d.setFontSize(12)
  d.setTextColor(70, 70, 70)
  const sl = d.splitTextToSize(clean(b.subtitle), W - 2 * M) as string[]
  d.text(sl, M, y)
  y += sl.length * 6 + 6
  d.setDrawColor(...GOLD)
  d.setLineWidth(1.2)
  d.line(M, y, M + 40, y)
  d.setFontSize(9)
  d.setTextColor(100, 100, 100)
  const note = b.notice ?? 'Original educational material generated by STENO AI for BSOA (Stenography) students. Provisional learning framework: verify requirements against your school\'s official syllabus. Not a reproduction of any copyrighted textbook.'
  d.text(d.splitTextToSize(clean(note), W - 2 * M) as string[], M, H - 40)
  d.text(`Generated ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}`, M, H - 22)
}

export function buildBook(b: BookSpec): jsPDF {
  const w = new Writer(b)
  cover(w, b)
  // Reserve table-of-contents pages (filled in after layout).
  const tocEntries = 3 + b.chapters.reduce((n, c) => n + 1 + c.sections.filter((s) => s.heading).length + (c.review?.length ? 1 : 0), 0)
  const tocPages = Math.max(1, Math.ceil(tocEntries / 38))
  for (let i = 0; i < tocPages; i++) w.doc.addPage()
  const tocStart = 2

  w.h1('Learning Objectives')
  w.text('After completing this book, you should be able to:', 10.5, 'italic')
  w.bullets(b.objectives, true)

  const answerKey: { chapter: string; items: { q: string; a: string; choices?: string[] }[] }[] = []
  b.chapters.forEach((c, ci) => {
    w.h1(`Chapter ${ci + 1}. ${c.title}`)
    if (c.objectives?.length) w.box('Objectives', c.objectives)
    for (const s of c.sections) {
      if (s.heading) w.h2(s.heading)
      s.paras?.forEach((p) => w.text(p))
      if (s.bullets?.length) w.bullets(s.bullets)
      if (s.visual) w.visual(s.visual)
    }
    if (c.examples?.length) w.box('Examples and Applications', c.examples)
    if (c.exercises?.length) {
      w.h2('Practice Exercises', false)
      w.bullets(c.exercises, true)
    }
    if (c.review?.length) {
      w.h2('Review Questions')
      c.review.forEach((r, i) => {
        w.text(`${i + 1}. ${r.q}`, 10.5, 'normal', [40, 40, 40], 0, 0.6)
        r.choices?.forEach((ch, k) => w.text(`${String.fromCharCode(97 + k)}. ${ch}`, 10, 'normal', [70, 70, 70], 6, 0.3))
        w.y += 1.5
      })
      answerKey.push({ chapter: `Chapter ${ci + 1}. ${c.title}`, items: c.review })
    }
  })

  if (answerKey.length) {
    w.h1('Answer Keys')
    for (const k of answerKey) {
      w.h3(k.chapter)
      k.items.forEach((r, i) => {
        const letter = r.choices ? `${String.fromCharCode(97 + r.choices.indexOf(r.a))}. ` : ''
        w.text(`${i + 1}. ${letter}${r.a}`, 10, 'normal', [40, 40, 40], 3, 0.5)
      })
      w.y += 2
    }
  }
  w.h1('References and Suggested Further Reading')
  w.bullets(b.references)
  w.text('Note: References are suggested for further study. Use the editions required by your instructor and your school library. STENO AI materials are original summaries and do not reproduce copyrighted textbooks.', 9, 'italic', [110, 110, 110])

  // Table of contents
  w.doc.setPage(tocStart)
  let y = M + 6
  let p = tocStart
  w.doc.setFont('helvetica', 'bold')
  w.doc.setFontSize(18)
  w.doc.setTextColor(...NAVY)
  w.doc.text('Table of Contents', M, y)
  y += 12
  for (const e of w.toc) {
    if (y > H - M - 10) {
      p++
      w.doc.setPage(p)
      y = M + 6
    }
    w.doc.setFont('helvetica', e.level === 1 ? 'bold' : 'normal')
    w.doc.setFontSize(e.level === 1 ? 11 : 10)
    w.doc.setTextColor(e.level === 1 ? 20 : 70, e.level === 1 ? 35 : 70, e.level === 1 ? 77 : 70)
    const indent = e.level === 1 ? 0 : 6
    const t = (w.doc.splitTextToSize(clean(e.title), W - 2 * M - 25 - indent) as string[])[0]
    w.doc.text(t, M + indent, y)
    w.doc.text(String(e.page), W - M, y, { align: 'right' })
    w.doc.setDrawColor(210, 210, 210)
    w.doc.setLineDashPattern([0.5, 1], 0)
    w.doc.line(M + indent + w.doc.getTextWidth(t) + 2, y - 1, W - M - 8, y - 1)
    w.doc.setLineDashPattern([], 0)
    y += e.level === 1 ? 7 : 6
  }
  w.footers()
  return w.doc
}

export function downloadBook(b: BookSpec, filename?: string) {
  const doc = buildBook(b)
  doc.save(filename ?? `${b.title.replace(/[^\w]+/g, '_')}.pdf`)
}

// ─────────────── Shorthand diagrams for PDFs (only well-established strokes) ───────────────
function drawVisual(w: Writer, id: VisualId) {
  const d = w.doc
  const label = (s: string, x: number, y: number, size = 8, align: 'center' | 'left' = 'center') => {
    d.setFont('helvetica', 'normal')
    d.setFontSize(size)
    d.setTextColor(60, 60, 60)
    d.text(clean(s), x, y, { align })
  }
  const caption = (s: string) => {
    d.setFont('helvetica', 'italic')
    d.setFontSize(8.5)
    d.setTextColor(100, 100, 100)
    const lines = d.splitTextToSize(clean(s), W - 2 * M) as string[]
    d.text(lines, M, w.y)
    w.y += 3.6 * lines.length + 2.5
  }
  d.setDrawColor(20, 35, 77)
  if (id === 'pitman-straight') {
    w.ensure(42)
    const y0 = w.y + 4
    const pairs: [string, string, number, number][] = [
      ['P', 'B', 6, 12],
      ['T', 'D', 0, 13],
      ['CH', 'J', -6, 12],
      ['K', 'G', 13, 0],
    ]
    pairs.forEach(([a, b, dx, dy], i) => {
      const x = M + 8 + i * 42
      for (const [k, heavy] of [[0, false], [1, true]] as [number, boolean][]) {
        const xx = x + k * 16
        d.setLineWidth(heavy ? 1.3 : 0.35)
        const sx = dx < 0 ? xx + 6 : xx
        d.line(sx, y0 + (dy ? 0 : 6), sx + dx, y0 + (dy ? dy : 6))
        label(heavy ? b : a, xx + 3, y0 + 20)
      }
    })
    w.y = y0 + 26
    caption('Pitman straight strokes: light stroke = voiceless sound, heavy stroke = voiced partner. P/B, T/D and CH/J are downstrokes; K/G are written left to right.')
  } else if (id === 'pitman-vowels') {
    w.ensure(50)
    const y0 = w.y + 2
    const x = M + 30
    d.setLineWidth(0.4)
    d.line(x, y0, x, y0 + 30)
    label('1st place', x + 18, y0 + 2, 8, 'left')
    label('2nd place', x + 18, y0 + 16, 8, 'left')
    label('3rd place', x + 18, y0 + 30, 8, 'left')
    d.setFillColor(20, 35, 77)
    d.circle(x + 4, y0 + 1, 1, 'F')
    d.circle(x + 4, y0 + 15, 1, 'F')
    d.circle(x + 4, y0 + 29, 1, 'F')
    label('Heavy dots: AH (1st), AY (2nd), EE (3rd)   |   Heavy dashes: AW (1st), OH (2nd), OO as in "food" (3rd)', M, y0 + 40, 8, 'left')
    label('Light dots: A "pat" (1st), E "pet" (2nd), I "pit" (3rd)   |   Light dashes: O "pot" (1st), U "putt" (2nd), OO "put" (3rd)', M, y0 + 45, 8, 'left')
    w.y = y0 + 51
    caption('Pitman vowel places beside a T stroke. Long vowels are heavy signs; short vowels are light signs.')
  } else if (id === 'pitman-position') {
    w.ensure(36)
    const y0 = w.y + 12
    d.setLineWidth(0.25)
    d.setDrawColor(150, 150, 150)
    d.line(M, y0, M + 140, y0)
    d.setDrawColor(20, 35, 77)
    d.setLineWidth(0.5)
    d.line(M + 20, y0 - 12, M + 20, y0 - 2)
    d.line(M + 65, y0 - 10, M + 65, y0)
    d.line(M + 110, y0 - 5, M + 110, y0 + 5)
    label('1st position (above)', M + 20, y0 + 10)
    label('2nd position (on)', M + 65, y0 + 10)
    label('3rd position (through)', M + 110, y0 + 10)
    w.y = y0 + 16
    caption('Pitman position writing for a downstroke: the first vowel of the word decides the position.')
  } else if (id === 'gregg-straight') {
    w.ensure(32)
    const y0 = w.y + 10
    d.setLineWidth(0.45)
    d.line(M + 5, y0, M + 12, y0)
    label('N (short)', M + 8, y0 + 8)
    d.line(M + 35, y0, M + 55, y0)
    label('M (long)', M + 45, y0 + 8)
    d.line(M + 75, y0, M + 80, y0 - 4)
    label('T (short, upward)', M + 78, y0 + 8)
    d.line(M + 110, y0, M + 122, y0 - 9)
    label('D (long, upward)', M + 116, y0 + 8)
    w.y = y0 + 14
    caption('Gregg straight strokes: uniform light lines; length (not thickness) distinguishes related sounds.')
  } else if (id === 'gregg-circles') {
    w.ensure(26)
    const y0 = w.y + 8
    d.setLineWidth(0.45)
    d.circle(M + 15, y0, 4.5, 'S')
    label('A = large circle', M + 15, y0 + 10)
    d.circle(M + 60, y0 + 2, 1.8, 'S')
    label('E = small circle', M + 60, y0 + 10)
    w.y = y0 + 16
    caption('Gregg vowel circles are joined to consonant strokes in the order the sounds are heard.')
  } else if (id === 'gregg-vs-pitman') {
    const rows: [string, string, string][] = [
      ['Feature', 'Gregg', 'Pitman'],
      ['Inventor / year', 'John Robert Gregg, 1888', 'Isaac Pitman, 1837'],
      ['Basis', 'Cursive, ellipse-based', 'Geometric (circle and line)'],
      ['Thick/thin strokes', 'No shading', 'Light vs heavy distinguishes pairs'],
      ['Vowels', 'Joined circles and hooks, in order', 'Detached dots and dashes, 3 places'],
      ['Position on line', 'Not used', 'Above / on / through the line'],
      ['Abbreviated words', 'Brief forms', 'Short forms (grammalogues)'],
    ]
    w.ensure(rows.length * 7 + 6)
    rows.forEach((r, i) => {
      d.setFont('helvetica', i === 0 ? 'bold' : 'normal')
      d.setFontSize(9)
      d.setTextColor(30, 30, 30)
      d.text(clean(r[0]), M, w.y)
      d.text(clean(r[1]), M + 45, w.y)
      d.text(clean(r[2]), M + 110, w.y)
      w.y += 6.5
    })
    w.y += 2
  } else if (id === 'timeline') {
    const ev = ['c. 63 BC Tironian notes', '1588 Bright: Characterie', '1837 Pitman', '1888 Gregg', 'Early 1900s stenotype', 'Today: CAT & realtime']
    w.ensure(28)
    const y0 = w.y + 8
    d.setLineWidth(0.6)
    d.setDrawColor(...BLUE)
    d.line(M, y0, W - M, y0)
    ev.forEach((e, i) => {
      const x = M + 5 + i * ((W - 2 * M - 10) / (ev.length - 1))
      d.setFillColor(...BLUE)
      d.circle(x, y0, 1.4, 'F')
      label(e, x, i % 2 ? y0 + 7 : y0 - 4, 7)
    })
    w.y = y0 + 14
  } else if (id === 'minutes-layout') {
    w.box('Minutes layout', ['Heading: organization, type of meeting, date, time, venue', 'Attendance: present, absent, guests; quorum', 'Call to order; approval of agenda and previous minutes', 'Business: reports, old business, new business, motions (mover, seconder, result)', 'Adjournment time; signatures of secretary and presiding officer'])
  } else if (id === 'tsn-layout') {
    w.box('Transcript (TSN) layout', ['Caption: court, branch, case title and number', 'Date and nature of hearing; appearances of counsel', 'Speaker IDs in capitals: COURT:, ATTY. SANTOS:', 'Q: and A: during witness examination', 'Parentheticals for non-verbal events', 'Certification by the stenographer'])
  } else if (id === 'proof-marks') {
    w.box("Common proofreader's marks", ['^ (caret) - insert', 'Line through word with loop - delete', 'Three short lines under a letter - capitalize', 'Slash through capital letter - lowercase', 'Curved swap line - transpose', 'Paragraph sign - start a new paragraph', '# - insert space', 'stet - let it stand (ignore the correction)'])
  }
}
