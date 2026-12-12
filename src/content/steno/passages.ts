// Original dictation and typing passages for the Stenography Practice Lab.
import { STENO_LESSONS } from './lessons'

export interface Passage {
  id: string
  title: string
  level: 'beginner' | 'intermediate' | 'advanced'
  wpm: number
  text: string
  category: 'business' | 'legal' | 'medical' | 'meeting' | 'general'
}

const EXTRA: Passage[] = [
  { id: 'p-office-day', title: 'A Day in the Office', level: 'beginner', wpm: 40, category: 'general', text: 'Every morning, the secretary checks the calendar of the manager. She answers the phone, sorts the mail, and files the letters of the day before. At noon, she prepares the room for the meeting.' },
  { id: 'p-thank-you', title: 'Thank-You Letter', level: 'beginner', wpm: 50, category: 'business', text: 'Dear Ms. Aquino: Thank you for visiting our office last Tuesday. We enjoyed meeting you and learning about your new products. We will review your price list and let you know our decision before the end of the month. Sincerely yours.' },
  { id: 'p-supplies', title: 'Supplies Request', level: 'beginner', wpm: 60, category: 'business', text: 'Please send the following supplies to the Office of the Registrar: ten reams of bond paper, five boxes of folders, two boxes of ballpoint pens, and one box of staple wires. The items are needed for the enrollment period that begins on Monday. Thank you.' },
  { id: 'p-complaint', title: 'Reply to a Complaint', level: 'intermediate', wpm: 80, category: 'business', text: 'Dear Mr. Villanueva: We are sorry to learn that the printer you purchased from our store last month is not working properly. We understand how important it is for your office to have reliable equipment. Our technician will visit your office on Thursday morning to inspect the unit. If the printer cannot be repaired, we will replace it at no cost to you. Thank you for your patience. Very truly yours.' },
  { id: 'p-hr-memo', title: 'HR Memorandum', level: 'intermediate', wpm: 90, category: 'business', text: 'To all employees. Subject, updating of personnel records. The Human Resource Office is updating the personnel files of all employees. Please review the attached information sheet, correct any errors, and return it to our office on or before June thirty. Personal information will be handled in accordance with the Data Privacy Act. For questions, please call local two one five. Thank you for your cooperation.' },
  { id: 'p-committee', title: 'Committee Meeting', level: 'intermediate', wpm: 90, category: 'meeting', text: 'The chairperson called the meeting to order at nine in the morning. She thanked the members for attending and presented the agenda, which was approved without changes. The treasurer reported that the association has a balance of forty-five thousand pesos. After a brief discussion, Mr. Garcia moved that the association donate books to the public library. The motion was seconded by Ms. Ramos and was carried.' },
  { id: 'p-hospital', title: 'Discharge Summary', level: 'advanced', wpm: 100, category: 'medical', text: 'The patient is a forty-two-year-old female admitted for abdominal pain. Laboratory tests showed an elevated white blood cell count. An ultrasound confirmed acute appendicitis, and an appendectomy was performed without complications. The patient recovered well and was discharged on the third hospital day. She was advised to avoid heavy lifting for two weeks and to return to the surgery clinic for follow up in seven days.' },
  { id: 'p-hearing', title: 'Cross-Examination', level: 'advanced', wpm: 110, category: 'legal', text: 'Q: Mr. Witness, you testified that you saw the accused at the market at around seven in the evening. Is that correct? A: Yes, sir. Q: How far were you from the accused at that time? A: About ten meters, sir. Q: Was the area well lighted? A: There was a lamp post near the store, sir. Q: And you are sure that the person you saw was the accused? A: Yes, sir, I have known him for many years.' },
  { id: 'p-board', title: 'Board Resolution', level: 'advanced', wpm: 120, category: 'meeting', text: 'Resolved, as it is hereby resolved, that the board of directors approve the purchase of a document management system for the head office, in the amount not to exceed five hundred thousand pesos, subject to the usual procurement procedures. Resolved further, that the general manager be authorized to sign all documents necessary to carry out this resolution. Approved this fifteenth day of August at the main office.' },
]

export const PASSAGES: Passage[] = [
  ...STENO_LESSONS.map((l): Passage => ({
    id: `lesson-${l.id}`,
    title: `L${l.no}: ${l.dictation.title}`,
    level: l.dictation.wpm <= 60 ? 'beginner' : l.dictation.wpm <= 90 ? 'intermediate' : 'advanced',
    wpm: l.dictation.wpm,
    text: l.dictation.text,
    category: l.id === 'legal' || l.id === 'court' ? 'legal' : l.id === 'medical' ? 'medical' : l.id === 'meeting' ? 'meeting' : 'business',
  })),
  ...EXTRA,
]

export const TYPING_TEXTS: Record<'beginner' | 'intermediate' | 'advanced', string[]> = {
  beginner: [
    'The office is open from eight in the morning until five in the afternoon. Please sign the logbook when you arrive.',
    'A good secretary keeps the desk neat, answers calls politely, and files every letter in the right folder.',
    'Practice the home row keys every day. Keep your eyes on the copy and your fingers on the keys.',
  ],
  intermediate: [
    'The records management unit is responsible for the storage, retrieval, and disposal of the documents of the company. All requests for copies must be approved by the records officer.',
    'Please prepare the minutes of yesterday\'s meeting and send a copy to each member of the committee. Include the motions that were approved and the names of the persons assigned to each task.',
    'Office professionals must protect personal information. Lock the filing cabinets, use strong passwords, and never share confidential documents without proper authority.',
  ],
  advanced: [
    'In accordance with the policy on records retention, inactive files that have reached the end of their retention period shall be reviewed by the records committee; those with historical value shall be transferred to the archives, while the rest shall be disposed of through secure shredding, with a certificate of disposal signed by the records officer.',
    'The plaintiff, through counsel, filed a motion for the issuance of a subpoena duces tecum directing the custodian of records of the hospital to produce the medical records of the patient, including the discharge summary, laboratory results, and the operative report dated March 14, 2025.',
  ],
}
