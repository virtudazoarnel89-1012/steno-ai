// Stenography major subjects, built from the Stenography Learning Center lessons. PROVISIONAL framework.
import type { Subject, Topic } from '../../lib/types'
import { STENO_LESSONS, lessonById } from '../steno/lessons'

function fromLessons(id: string, code: string, title: string, year: 1 | 2 | 3 | 4, semester: 1 | 2, lessonIds: string[], description: string, objectives: string[], references: string[], category: Subject['category'] = 'major'): Subject {
  const lessons = lessonIds.map((l) => lessonById(l)!)
  const half = Math.ceil(lessons.length / 2)
  const topics: Topic[] = lessons.map((l, i) => ({
    id: l.id,
    title: `${l.title}${l.system === 'gregg' ? ' (Gregg)' : l.system === 'pitman' ? ' (Pitman)' : ''}`,
    term: i < half ? 'midterm' : 'final',
    explain: `${l.beginner}\n\n${l.detailed}`,
    notes: l.keyPoints,
    examples: l.examples,
    exercise: l.exercises.map((e, k) => `${k + 1}. ${e.q}`).join('\n'),
  }))
  return {
    id,
    code,
    title,
    year,
    semester,
    category,
    units: 3,
    provisional: true,
    content: {
      description,
      objectives,
      topics,
      glossary: lessons.flatMap((l) => l.glossary.map(([t, d]): [string, string, string] => [t, d, l.id])),
      enumerations: lessons.filter((l) => l.enumeration).map((l) => ({ topicId: l.id, ...l.enumeration! })),
      essays: lessons.filter((l) => l.essay).map((l) => ({ topicId: l.id, ...l.essay! })),
      practicals: lessons.filter((l) => l.practical).map((l) => ({ topicId: l.id, ...l.practical! })),
      assignments: [
        'Daily shorthand practice log (minimum 20 minutes per day) with reach and control dictation speeds.',
        ...lessons.map((l) => `Lesson ${l.no} — ${l.title}: complete all practice exercises and one dictation transcription.`),
      ],
      references,
    },
  }
}

const GREGG_REFS = ['Gregg, J. R., Leslie, L. A., & Zoubek, C. E. Gregg Shorthand, Diamond Jubilee Series (McGraw-Hill).', 'Gregg Shorthand, Centennial Edition (McGraw-Hill).']
const PITMAN_REFS = ['Pitman, I. Pitman Shorthand Instructor / Pitman 2000 Shorthand course materials (Pitman Publishing).']
const GEN_REFS = ['Sabin, W. A. The Gregg Reference Manual (McGraw-Hill).', 'Your instructor\'s official syllabus and the shorthand edition your school adopts.']

export const stenoSubjects: Subject[] = [
  fromLessons('stn-1', 'STENO 1', 'Stenography 1: Shorthand Fundamentals', 1, 1, ['intro', 'history', 'principles', 'phonetics', 'gregg', 'pitman'],
    'Introduces stenography, the history and principles of shorthand, phonetic analysis, and the fundamentals of the Gregg and Pitman systems. Students learn the system adopted by their school (Gregg or Pitman) while understanding how the two systems differ.',
    ['Explain the nature and history of shorthand.', 'Apply phonetic analysis to English words.', 'Write the basic strokes and vowels of the adopted system accurately.', 'Distinguish clearly between Gregg and Pitman principles.'],
    [...GREGG_REFS, ...PITMAN_REFS, ...GEN_REFS]),
  fromLessons('stn-2', 'STENO 2', 'Stenography 2: Brief Forms, Word Construction and Phrasing', 1, 2, ['symbols', 'words', 'phrasing', 'sentences'],
    'Develops vocabulary of brief forms or short forms, systematic word construction, phrasing and sentence writing in the adopted shorthand system.',
    ['Write brief forms / short forms automatically.', 'Construct outlines for new words by rule.', 'Use standard phrases.', 'Record sentences, paragraphs and corrections in notes.'],
    [...GREGG_REFS, ...PITMAN_REFS, ...GEN_REFS]),
  fromLessons('stn-3', 'STENO 3', 'Stenography 3: Speed Building and Dictation', 2, 1, ['dictation', 'speedwriting', 'business'],
    'Builds writing speed through reach, control and repetitive dictation, introduces speedwriting as a supplementary method, and applies shorthand to business dictation.',
    ['Increase dictation speed systematically.', 'Use speedwriting for quick notes.', 'Take business letter dictation accurately.'],
    [...GREGG_REFS, ...GEN_REFS]),
  fromLessons('stn-4', 'STENO 4', 'Stenography 4: Transcription Techniques', 2, 2, ['transcription', 'biz-transcription', 'sentences'],
    'Develops the ability to transcribe shorthand notes and recordings into mailable documents with high accuracy, applying style rules and proofreading techniques.',
    ['Transcribe notes into mailable copy.', 'Distinguish verbatim, clean verbatim and edited transcripts.', 'Compute and improve transcription accuracy.'],
    [...GEN_REFS]),
  fromLessons('stn-301', 'STENO 5', 'Business Shorthand and Transcription', 3, 1, ['business', 'biz-transcription', 'phrasing'],
    'Advanced shorthand for business correspondence, reports and memoranda, with emphasis on business vocabulary, phrasing and production transcription.',
    ['Take business dictation at increasing speeds.', 'Produce mailable business documents from notes.', 'Use business phrases efficiently.'],
    [...GEN_REFS]),
  fromLessons('stn-302', 'STENO 6', 'Legal Terminology and Legal Stenography', 3, 1, ['legal', 'court'],
    'Covers legal vocabulary, Philippine court procedures and the stenographic recording and transcription of legal proceedings and documents.',
    ['Define and spell legal terms correctly.', 'Describe court procedures relevant to stenographers.', 'Format question-and-answer transcripts.'],
    ['Rules of Court of the Philippines (Supreme Court, sc.judiciary.gov.ph).', 'Black\'s Law Dictionary (any recent edition).', ...GEN_REFS]),
  fromLessons('stn-303', 'STENO 7', 'Medical Terminology and Medical Transcription', 3, 2, ['medical', 'transcription'],
    'Introduces medical word building, common terms and abbreviations, and the transcription of clinical documents with attention to accuracy and confidentiality.',
    ['Analyze medical terms by prefix, root and suffix.', 'Transcribe clinical notes in SOAP format.', 'Protect health information under the Data Privacy Act.'],
    ['Ehrlich, A. & Schroeder, C. Medical Terminology for Health Professions.', 'National Privacy Commission advisories on health information (privacy.gov.ph).']),
  fromLessons('stn-304', 'STENO 8', 'Meeting and Conference Reporting', 3, 2, ['meeting', 'documentation', 'transcription'],
    'Covers recording meetings and conferences, parliamentary procedure, preparation of minutes and resolutions, and professional documentation.',
    ['Record motions and decisions accurately.', 'Prepare verbatim, discussion and action minutes.', 'Apply version control and secure custody of records.'],
    ['Robert, H. M. Robert\'s Rules of Order Newly Revised.', ...GEN_REFS]),
  fromLessons('stn-401', 'STENO 9', 'Court Reporting Fundamentals', 4, 1, ['court', 'legal', 'dictation'],
    'Introduces the role, methods, ethics and transcript formats of court reporting, including high-speed testimony dictation practice.',
    ['Describe the court stenographer\'s duties and ethics.', 'Prepare a TSN-style transcript.', 'Build speed on question-and-answer testimony.'],
    ['Rules of Court of the Philippines.', 'National Court Reporters Association (ncra.org) — professional standards (international reference).', ...GEN_REFS]),
  fromLessons('stn-402', 'STENO 10', 'Speed Development and Professional Documentation', 4, 1, ['dictation', 'transcription', 'documentation', 'speedwriting'],
    'Capstone skills course for sustained high-speed dictation, accurate transcription and professional documentation practices in preparation for employment.',
    ['Sustain target dictation speeds with 95% accuracy.', 'Manage a professional transcription workflow.', 'Apply documentation standards.'],
    [...GEN_REFS], 'elective'),
]

export const ALL_LESSON_COUNT = STENO_LESSONS.length
