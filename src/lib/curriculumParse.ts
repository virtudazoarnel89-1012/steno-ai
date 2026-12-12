// Turns a student's own curriculum / prospectus text into subjects (works without AI).
// Accepted lines (CSV or free text), e.g.:
//   "OA 101, Introduction to Office Administration, 1, 1, 3"
//   "STENO 1  Elementary Shorthand  3"      (year/semester taken from the nearest heading)
//   "First Year - First Semester"           (heading)
import type { Category, Semester, Subject, YearLevel } from './types'

export interface ParsedSubject {
  code: string
  title: string
  year: YearLevel
  semester: Semester
  units: number
  category: Category
}

const YEAR_WORDS: Record<string, YearLevel> = { first: 1, '1st': 1, second: 2, '2nd': 2, third: 3, '3rd': 3, fourth: 4, '4th': 4 }

export function guessCategory(code: string, title: string): Category {
  const t = `${code} ${title}`.toLowerCase()
  if (/\b(pe|pathfit|nstp|physical education|cwts|rotc|lts)\b/.test(t)) return 'pe_nstp'
  if (/(steno|shorthand|transcription|dictation|gregg|pitman|speedwriting|court report)/.test(t)) return 'major'
  if (/elective/.test(t)) return 'elective'
  if (/^(ge|gec|gened)\b|understanding the self|purposive|mathematics in the modern|readings in philippine|contemporary world|art appreciation|science, technology|ethics|rizal|filipino|kontekstwalisadong|panitikan/.test(t)) return 'ge'
  return 'core'
}

export function parseCurriculumText(text: string): ParsedSubject[] {
  let year: YearLevel = 1
  let semester: Semester = 1
  const out: ParsedSubject[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const low = line.toLowerCase()
    // Headings like "First Year, Second Semester" / "Year 2 - Sem 1" / "Summer"
    const yw = /(first|second|third|fourth|1st|2nd|3rd|4th)\s+year|year\s*([1-4])/.exec(low)
    const sw = /(first|second|1st|2nd)\s+sem|sem(?:ester)?\s*([12])|summer|midyear/.exec(low)
    const csv = line.split(/\t|,|;|\|/).map((s) => s.trim()).filter(Boolean)
    const looksHeading = (yw || sw) && csv.length <= 2 && !/\d\s*$/.test(line.replace(/year\s*[1-4]|sem(ester)?\s*[12]/gi, ''))
    if (looksHeading) {
      if (yw) year = (YEAR_WORDS[yw[1]] ?? Number(yw[2])) as YearLevel
      if (sw) semester = (sw[0].startsWith('summer') || sw[0].startsWith('midyear') ? 2 : YEAR_WORDS[sw[1]] ?? Number(sw[2])) as Semester
      continue
    }
    if (/^(code|course|subject)\b/i.test(line) && /title|description/i.test(line)) continue // table header
    if (/^total/i.test(line)) continue
    let code = ''
    let title = ''
    let units = 3
    let y = year
    let s = semester
    if (csv.length >= 2) {
      ;[code, title] = csv
      const nums = csv.slice(2).map(Number).filter((n) => !Number.isNaN(n))
      if (nums.length >= 3) [y, s, units] = [nums[0] as YearLevel, nums[1] as Semester, nums[2]]
      else if (nums.length === 1) units = nums[0]
      else if (nums.length === 2) units = nums[0]
    } else {
      const m = /^([A-Za-z]{2,8}\s?-?\s?\d{1,3}[A-Za-z]?)\s+(.+?)(?:\s+(\d(?:\.\d)?))?$/.exec(line)
      if (!m) continue
      code = m[1].toUpperCase().replace(/\s+/g, ' ')
      title = m[2].trim()
      if (m[3]) units = Number(m[3])
    }
    if (!title || title.length < 3) continue
    y = Math.min(4, Math.max(1, Number(y) || 1)) as YearLevel
    s = (Number(s) === 2 ? 2 : 1) as Semester
    out.push({ code, title, year: y, semester: s, units: units || 3, category: guessCategory(code, title) })
  }
  return out
}

const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['and', 'the', 'introduction', 'principles'].includes(w)))
function similarity(a: string, b: string) {
  const A = words(a)
  const B = words(b)
  if (!A.size || !B.size) return 0
  let hit = 0
  A.forEach((w) => B.has(w) && hit++)
  return hit / Math.max(A.size, B.size)
}

/** Build personal subjects. Content is borrowed from the closest provisional subject when titles match well. */
export function toSubjects(parsed: ParsedSubject[], provisional: Subject[], ownerId: string): Subject[] {
  return parsed.map((p, i) => {
    const best = provisional.map((s) => ({ s, sc: similarity(p.title, s.title) })).sort((a, b) => b.sc - a.sc)[0]
    const match = best && best.sc >= 0.5 ? best.s : undefined
    const id = `my-${p.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i}`
    const content = match
      ? { ...match.content, description: `${match.content.description}\n\n(Study content adapted from the provisional "${match.title}" module. Compare it with your instructor's syllabus.)` }
      : {
          description: `${p.title} — from your uploaded curriculum. Add your syllabus topics below so STENO can build notes, quizzes and reviewers.`,
          objectives: [],
          topics: [],
          glossary: [],
          enumerations: [],
          essays: [],
          practicals: [],
          assignments: [],
          references: ["Your instructor's syllabus and required textbook."],
        }
    return { id, code: p.code, title: p.title, year: p.year, semester: p.semester, category: p.category, units: p.units, content, customOwner: ownerId, provisional: false }
  })
}

/** Add topics from pasted syllabus lines ("Week 1: Records life cycle" or one topic per line). */
export function syllabusTopics(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(week|wk|module|lesson|topic|unit)\s*\d+\s*[:.\-–)]?\s*/i, '').replace(/^\s*[-*•\d.)]+\s*/, '').trim())
    .filter((l) => l.length > 2)
}
