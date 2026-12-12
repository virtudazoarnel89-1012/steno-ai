import { describe, expect, it } from 'vitest'
import { LIBRARY } from '../../content/library'
import { PROVISIONAL_SUBJECTS } from '../../content/curriculum'
import { buildBook } from '../pdf'

describe('digital library', () => {
  it('has the required number of titles per section', () => {
    const count = (s: string) => LIBRARY.filter((l) => l.section === s).length
    expect(count('A')).toBe(6)
    expect(count('B')).toBe(12)
    expect(count('C')).toBe(10)
    expect(count('D')).toBeGreaterThanOrEqual(7)
    expect(count('E')).toBe(7)
  })
  it('builds every book into a multi-page PDF with all required parts', () => {
    for (const item of LIBRARY) {
      const spec = item.build(PROVISIONAL_SUBJECTS, item.needsSubject ? 'oa-records' : undefined)
      expect(spec.chapters.length, item.id).toBeGreaterThan(0)
      expect(spec.references.length, item.id).toBeGreaterThan(0)
      const doc = buildBook(spec)
      expect(doc.getNumberOfPages(), item.id).toBeGreaterThan(3)
    }
  }, 120000)
})
