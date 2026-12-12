import { describe, expect, it } from 'vitest'
import { parseCurriculumText, syllabusTopics, toSubjects } from '../curriculumParse'
import { PROVISIONAL_SUBJECTS } from '../../content/curriculum'

describe('curriculum upload parser', () => {
  it('parses headings and free-text lines', () => {
    const r = parseCurriculumText(`FIRST YEAR - First Semester
GE 101 Understanding the Self 3
STENO 1 Elementary Shorthand 3
PE 1 Movement Competency Training 2
Second Semester
OA 102 Records Management 3
Second Year, First Semester
STENO 3 Dictation and Transcription 3`)
    expect(r).toHaveLength(5)
    expect(r[0]).toMatchObject({ code: 'GE 101', year: 1, semester: 1, category: 'ge' })
    expect(r[1].category).toBe('major')
    expect(r[2].category).toBe('pe_nstp')
    expect(r[3]).toMatchObject({ year: 1, semester: 2 })
    expect(r[4]).toMatchObject({ year: 2, semester: 1, category: 'major' })
  })
  it('parses CSV with year, semester and units', () => {
    const r = parseCurriculumText('Code,Title,Year,Sem,Units\nOA 301,Administrative Office Management,3,1,3')
    expect(r).toEqual([{ code: 'OA 301', title: 'Administrative Office Management', year: 3, semester: 1, units: 3, category: 'core' }])
  })
  it('borrows provisional content by title and creates syllabus topics', () => {
    const subs = toSubjects(parseCurriculumText('OA 102, Records Management, 3'), PROVISIONAL_SUBJECTS, 'u1')
    expect(subs[0].content.topics.length).toBeGreaterThan(0)
    expect(subs[0].customOwner).toBe('u1')
    expect(syllabusTopics('Week 1: Filing systems\nWeek 2 - Indexing rules\n- Retention')).toEqual(['Filing systems', 'Indexing rules', 'Retention'])
  })
})
