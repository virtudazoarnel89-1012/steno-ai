import type { Category, EnumerationItem, GlossaryEntry, Semester, Subject, SubjectContent, Topic, YearLevel } from '../lib/types'

/** Compact topic builder. */
export function T(id: string, title: string, term: 'midterm' | 'final', explain: string, notes: string[], examples: string[], exercise: string): Topic {
  return { id, title, term, explain, notes, examples, exercise }
}

/** Glossary builder: g('topicId', [['Term','Definition'], ...]). */
export function g(topicId: string, pairs: [string, string][]): GlossaryEntry[] {
  return pairs.map(([t, d]) => [t, d, topicId])
}

export function E(topicId: string, prompt: string, answers: string[]): EnumerationItem {
  return { topicId, prompt, answers }
}

export function subject(
  id: string,
  code: string,
  title: string,
  year: YearLevel,
  semester: Semester,
  category: Category,
  units: number,
  content: Partial<SubjectContent> & Pick<SubjectContent, 'description' | 'objectives' | 'topics'>,
): Subject {
  return {
    id,
    code,
    title,
    year,
    semester,
    category,
    units,
    provisional: true,
    content: {
      glossary: [],
      enumerations: [],
      essays: [],
      practicals: [],
      assignments: [],
      references: [],
      ...content,
    },
  }
}

export const STD_REF_NOTE = 'Use the edition required by your instructor. Titles listed are suggested further reading; check your library for availability.'
