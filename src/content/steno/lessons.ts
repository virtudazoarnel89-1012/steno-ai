// STENOGRAPHY LEARNING CENTER — 20 original lessons.
// Gregg and Pitman are taught in separate lessons and are never mixed. Visual examples show only
// well-established strokes; always confirm details against the textbook edition your class uses
// (e.g., Gregg Diamond Jubilee / Centennial; Pitman New Era / Pitman 2000).

export type StenoSystem = 'general' | 'gregg' | 'pitman'
export type VisualId = 'timeline' | 'gregg-vs-pitman' | 'gregg-straight' | 'gregg-circles' | 'pitman-straight' | 'pitman-vowels' | 'pitman-position' | 'proof-marks' | 'minutes-layout' | 'tsn-layout'

export interface StenoLesson {
  id: string
  no: number
  title: string
  system: StenoSystem
  level: 'beginner' | 'intermediate' | 'advanced'
  beginner: string
  detailed: string
  visuals: VisualId[]
  keyPoints: string[]
  examples: string[]
  exercises: { q: string; a: string }[]
  dictation: { title: string; text: string; wpm: number }
  speedTest: { text: string; wpm: number }
  glossary: [string, string][]
  quiz: { q: string; choices: string[]; answer: string; why: string }[]
  enumeration?: { prompt: string; answers: string[] }
  essay?: { prompt: string; keywords: string[] }
  practical?: { task: string; checklist: string[] }
}

export const STENO_LESSONS: StenoLesson[] = [
  {
    id: 'intro', no: 1, title: 'Introduction to Stenography', system: 'general', level: 'beginner',
    beginner: 'Stenography is the skill of writing as fast as people speak. Instead of spelling every letter, a stenographer uses special symbols (shorthand) or a special machine (stenotype) to record speech, then turns those notes back into normal typed text. That second step is called transcription.',
    detailed: 'The word stenography comes from the Greek "stenos" (narrow) and "graphein" (to write). In office administration, stenography covers three connected skills: (1) taking dictation or recording speech in shorthand, (2) reading back the notes accurately, and (3) transcribing them into correct, well-formatted documents.\n\nSpeech is fast. Ordinary conversation is often around 120 to 160 words per minute, while longhand writing averages roughly 20 to 30 words per minute. Shorthand closes this gap by writing sounds instead of spelling, using simple strokes, and abbreviating frequent words and phrases.\n\nStenographers work as corporate stenographers and secretaries (letters, memos, minutes), court stenographers (verbatim records of proceedings), legislative and conference reporters, and transcriptionists. Even where voice recorders are common, the stenographer\'s trained ear, speed, knowledge of terminology and ability to produce an accurate, confidential record remain valuable.',
    visuals: [],
    keyPoints: ['Stenography = fast writing of speech + accurate transcription.', 'Shorthand writes sounds, not spelling.', 'Two families: pen (manual) shorthand and machine (stenotype) shorthand.', 'Core values: speed, accuracy, confidentiality.'],
    examples: ['A corporate stenographer records the president\'s dictated letter and transcribes it for signature.', 'A court stenographer records the testimony of a witness word for word.'],
    exercises: [
      { q: 'What two Greek words form the term "stenography"?', a: '"Stenos" (narrow) and "graphein" (to write).' },
      { q: 'Name the second step after taking notes in shorthand.', a: 'Transcription — converting shorthand notes into typed text.' },
      { q: 'Give two workplaces of stenographers.', a: 'Any two: corporate offices, courts, legislative bodies, conferences, transcription services.' },
    ],
    dictation: { title: 'Why Learn Stenography', wpm: 40, text: 'Stenography helps an office worker record spoken words quickly and correctly. A good stenographer listens carefully, writes clear notes, and transcribes them without delay. Speed is important, but accuracy and confidentiality are even more important.' },
    speedTest: { wpm: 40, text: 'The office opens at eight in the morning. Please check the mail, answer the telephone, and prepare the notes for the meeting this afternoon.' },
    glossary: [['Stenography', 'The art of writing in shorthand and transcribing the notes into readable text.'], ['Shorthand', 'A system of rapid writing that uses symbols and abbreviations for sounds, words and phrases.'], ['Transcription', 'The process of converting shorthand notes or recordings into typed text.'], ['Dictation', 'Speaking words aloud to be recorded by a stenographer or recorder.'], ['Verbatim', 'Word for word, exactly as spoken.'], ['Stenotype', 'A chorded keyboard machine used for machine shorthand.']],
    quiz: [
      { q: 'Stenography mainly helps an office worker to…', choices: ['record spoken words quickly and accurately', 'draw office layouts', 'compute payroll', 'design websites'], answer: 'record spoken words quickly and accurately', why: 'Stenography is the skill of recording speech in shorthand and transcribing it.' },
      { q: 'Which is the most important value of a stenographer besides speed?', choices: ['Accuracy and confidentiality', 'Loud voice', 'Artistic handwriting', 'Long notes'], answer: 'Accuracy and confidentiality', why: 'A fast record is useless if it is wrong or leaked.' },
    ],
    enumeration: { prompt: 'Enumerate the three connected skills of stenography.', answers: ['Taking dictation in shorthand', 'Reading back notes', 'Transcribing into documents'] },
    essay: { prompt: 'Is stenography still relevant in the age of voice recorders and speech-to-text? Defend your answer.', keywords: ['accuracy', 'confidentiality', 'terminology', 'speed', 'verbatim'] },
  },
  {
    id: 'history', no: 2, title: 'History of Shorthand Writing', system: 'general', level: 'beginner',
    beginner: 'People have used shorthand for more than 2,000 years. Ancient Romans used it to record speeches. Later, English inventors created new systems. Today the two most famous pen systems are Pitman (1837) and Gregg (1888).',
    detailed: 'Ancient period. Marcus Tullius Tiro, the secretary of the Roman orator Cicero, is credited with "Tironian notes," a shorthand used to record speeches in ancient Rome. Some Tironian signs survived for centuries in manuscripts.\n\nEarly modern England. Timothy Bright published "Characterie" in 1588, often called the first modern English shorthand. In the 1600s, several systems spread; the diarist Samuel Pepys wrote his famous diary in Thomas Shelton\'s shorthand.\n\nPhonetic systems. In 1837, Isaac Pitman published "Stenographic Sound-Hand," a phonetic, geometric system that uses thick and thin strokes. It became dominant in Britain and many Commonwealth countries.\n\nIn 1888, John Robert Gregg published "Light Line Phonography," a cursive system based on elliptical curves with no thick-thin shading. Gregg moved to the United States in 1893, where his system became the most widely taught pen shorthand. Major Gregg editions include Anniversary (1929), Simplified (1949), Diamond Jubilee (1963), Series 90 (1978) and Centennial (1988).\n\nMachines. In the early twentieth century the stenotype machine, a chorded keyboard on which several keys are pressed at once, was developed; Ward Stone Ireland is credited with an influential early design. Modern court reporters use computerized stenotype machines with computer-aided transcription (CAT) and realtime translation.\n\nIn the Philippines, Gregg shorthand has been widely taught in secretarial and office administration programs, and court stenographers produce the Transcript of Stenographic Notes (TSN).',
    visuals: ['timeline'],
    keyPoints: ['Tiro (ancient Rome): Tironian notes.', 'Timothy Bright: Characterie (1588).', 'Isaac Pitman: Stenographic Sound-Hand (1837).', 'John Robert Gregg: Light Line Phonography (1888).', 'Stenotype machines: early 20th century; today CAT and realtime.'],
    examples: ['Pepys\'s diary was readable only after it was deciphered because it was written in shorthand.'],
    exercises: [
      { q: 'Who created Tironian notes and whom did he serve?', a: 'Marcus Tullius Tiro, secretary of Cicero.' },
      { q: 'What year did Isaac Pitman publish his system?', a: '1837.' },
      { q: 'What was the title of Gregg\'s first shorthand publication?', a: '"Light Line Phonography" (1888).' },
      { q: 'Name the Gregg edition published in 1963.', a: 'Diamond Jubilee.' },
    ],
    dictation: { title: 'A Short History', wpm: 50, text: 'Shorthand is very old. In ancient Rome, Tiro recorded speeches for Cicero. In 1837, Isaac Pitman published a phonetic system that uses thick and thin strokes. In 1888, John Robert Gregg published a system based on smooth curves. Both systems are still studied by students today.' },
    speedTest: { wpm: 50, text: 'Isaac Pitman and John Robert Gregg developed the two best known pen shorthand systems. Each system has its own rules, and a writer should learn one system well.' },
    glossary: [['Tironian notes', 'Ancient Roman shorthand credited to Tiro, secretary of Cicero.'], ['Characterie', 'Timothy Bright\'s 1588 shorthand, often called the first modern English shorthand.'], ['Isaac Pitman', 'Inventor of Pitman shorthand, published in 1837 as Stenographic Sound-Hand.'], ['John Robert Gregg', 'Inventor of Gregg shorthand, first published in 1888 as Light Line Phonography.'], ['Diamond Jubilee', 'The 1963 edition of Gregg shorthand.'], ['Computer-aided transcription', 'Software that converts machine shorthand strokes into English text.']],
    quiz: [
      { q: 'Which system was published first?', choices: ['Pitman (1837)', 'Gregg (1888)', 'Speedwriting', 'Stenotype'], answer: 'Pitman (1837)', why: 'Pitman published in 1837, fifty-one years before Gregg.' },
      { q: 'Tironian notes were used in…', choices: ['ancient Rome', 'medieval Japan', '19th-century America', 'modern Philippines'], answer: 'ancient Rome', why: 'Tiro was the secretary of the Roman orator Cicero.' },
    ],
    enumeration: { prompt: 'Enumerate five editions of Gregg shorthand.', answers: ['Anniversary', 'Simplified', 'Diamond Jubilee', 'Series 90', 'Centennial'] },
  },
  {
    id: 'principles', no: 3, title: 'Principles of Shorthand', system: 'general', level: 'beginner',
    beginner: 'All good shorthand systems follow a few big ideas: write what you hear (sounds), use the simplest strokes, shorten common words, and keep notes easy to read back.',
    detailed: 'Phonetic principle. Shorthand records sounds, not spelling. "Night" and "knight" are written by their sounds; silent letters are dropped.\n\nBrevity and facility. Strokes are short, simple and easy to join so the hand moves with little effort. Frequent sounds get the easiest strokes.\n\nAbbreviation. Very common words receive special short outlines — called brief forms in Gregg and short forms or grammalogues in Pitman. Common word groups are joined into phrases.\n\nLegibility. Notes must be readable later, sometimes by another person. Speed is useless if you cannot read back the notes. Neat proportions (correct length, size and direction of strokes) protect legibility.\n\nConsistency. Always write the same word the same way. Consistent outlines become automatic, which builds speed.\n\nWhichever system your class uses, learn it completely and do not borrow symbols from the other system — Gregg and Pitman use different shapes and rules for the same sounds.',
    visuals: ['gregg-vs-pitman'],
    keyPoints: ['Write by sound (phonetic).', 'Use simple, easily joined strokes (facility).', 'Abbreviate frequent words and phrases.', 'Legibility and consistency come before speed.', 'Never mix Gregg and Pitman symbols.'],
    examples: ['"Phone" is written with the f sound because "ph" sounds like f.', '"Write," "right" and "rite" share a sound outline; context tells which word is meant.'],
    exercises: [
      { q: 'Why is it dangerous to mix Gregg and Pitman symbols?', a: 'They assign different shapes and rules to sounds; mixing them makes notes unreadable.' },
      { q: 'What is the Gregg term for specially shortened common words?', a: 'Brief forms.' },
      { q: 'What is the Pitman term for specially shortened common words?', a: 'Short forms (grammalogues).' },
    ],
    dictation: { title: 'Principles at Work', wpm: 50, text: 'When you write shorthand, write what you hear and not how a word is spelled. Use the simplest strokes and write them the same way every time. Your notes must be easy to read, because a fast note that cannot be read is of no use to anyone.' },
    speedTest: { wpm: 50, text: 'Write each outline neatly and in the same way every time. Good habits in the first weeks will help you build speed later in the course.' },
    glossary: [['Phonetic principle', 'The rule that shorthand records sounds rather than spelling.'], ['Facility', 'Ease of writing that comes from simple, easily joined strokes.'], ['Brief form', 'In Gregg shorthand, a special abbreviated outline for a frequently used word.'], ['Short form', 'In Pitman shorthand, a special abbreviated outline for a frequently used word, also called a grammalogue.'], ['Legibility', 'The quality of notes being clear and readable.'], ['Outline', 'The complete shorthand form of a word.']],
    quiz: [
      { q: 'Shorthand is written according to…', choices: ['sound', 'spelling', 'meaning', 'alphabetical order'], answer: 'sound', why: 'All major systems are phonetic.' },
      { q: 'In Pitman, frequently used words with special outlines are called…', choices: ['grammalogues', 'brief forms', 'blends', 'phonograms'], answer: 'grammalogues', why: '"Brief forms" is the Gregg term; Pitman uses "short forms" or "grammalogues."' },
    ],
    enumeration: { prompt: 'Enumerate five principles of shorthand.', answers: ['Phonetic', 'Facility', 'Abbreviation', 'Legibility', 'Consistency'] },
  },
  {
    id: 'phonetics', no: 4, title: 'Phonetic Principles', system: 'general', level: 'beginner',
    beginner: 'Before writing shorthand, train your ear. Say each word slowly and listen to its sounds. Drop letters you do not hear, and write letters that sound alike with the same sound.',
    detailed: 'English spelling does not match pronunciation well. A shorthand writer analyzes each word into sounds (phonemes) before writing.\n\nSilent letters are omitted: the k in "know," the b in "debt," the gh in "night," the final e in "made."\n\nOne sound, different spellings: "ph" in "phone" and "f" in "fine" are the same f sound; "c" can sound like k ("call") or s ("city"); "x" often sounds like ks ("tax").\n\nVoiced and voiceless pairs: p/b, t/d, k/g, f/v, s/z, ch/j are pairs made in the same mouth position, one without voice and one with voice. Pitman shows each pair with the same stroke written light (voiceless) or heavy (voiced). Gregg shows related sounds by stroke length or shape, never by thickness.\n\nVowels: English has short vowels (as in pat, pet, pit, pot, putt, put) and long vowels (as in pay, pea, pie, poe, pew). Each system has its own method of representing them.\n\nDiphthongs are two vowel sounds glided together, as in "my," "now" and "boy."\n\nPractice: say words aloud, count the sounds, and write the sounds in ordinary letters first (sound spelling) — for example "know" = n-o, "phone" = f-o-n, "debt" = d-e-t.',
    visuals: [],
    keyPoints: ['Analyze words into sounds before writing.', 'Omit silent letters.', 'Same sound, same symbol, regardless of spelling.', 'Voiced/voiceless pairs: p-b, t-d, k-g, f-v, s-z, ch-j.', 'Know short vowels, long vowels and diphthongs.'],
    examples: ['"Laugh" = l-a-f (gh sounds like f).', '"Knife" = n-i-f (k and e are silent).', '"Cent" = s-e-n-t; "can" = k-a-n.'],
    exercises: [
      { q: 'Sound-spell "knight."', a: 'n-i-t' },
      { q: 'Sound-spell "phone."', a: 'f-o-n' },
      { q: 'Sound-spell "debt."', a: 'd-e-t' },
      { q: 'Which consonant is the voiced partner of t?', a: 'd' },
      { q: 'Sound-spell "city."', a: 's-i-t-e (the final y sounds like long e)' },
    ],
    dictation: { title: 'Listen to the Sounds', wpm: 50, text: 'A good writer of shorthand listens to the sounds of each word. In the word know, the letter k is silent. In the word phone, the letters p and h make the sound of f. Train your ear every day and your writing will become faster.' },
    speedTest: { wpm: 50, text: 'Say each word slowly and write only the sounds you hear. Silent letters are not written in shorthand.' },
    glossary: [['Phoneme', 'The smallest unit of sound that distinguishes meaning in a language.'], ['Silent letter', 'A letter that is spelled but not pronounced, omitted in shorthand.'], ['Voiced consonant', 'A consonant produced with vibration of the vocal cords, such as b, d and g.'], ['Voiceless consonant', 'A consonant produced without vibration of the vocal cords, such as p, t and k.'], ['Diphthong', 'Two vowel sounds glided together in one syllable, as in "boy."'], ['Sound spelling', 'Writing a word by its sounds using ordinary letters as a practice step.']],
    quiz: [
      { q: 'Which pair is a voiceless–voiced pair?', choices: ['p and b', 'm and n', 'l and r', 'h and w'], answer: 'p and b', why: 'P and B are made with the lips; P is voiceless, B is voiced.' },
      { q: 'How many sounds are in "knife"?', choices: ['3 (n-i-f)', '5', '4', '2'], answer: '3 (n-i-f)', why: 'The k and e are silent.' },
    ],
    enumeration: { prompt: 'Give six voiceless–voiced consonant pairs.', answers: ['p-b', 't-d', 'k-g', 'f-v', 's-z', 'ch-j'] },
  },
  {
    id: 'gregg', no: 5, title: 'Gregg Shorthand Fundamentals', system: 'gregg', level: 'beginner',
    beginner: 'Gregg shorthand looks like flowing handwriting. It uses curves and straight lines taken from parts of ovals (ellipses). All strokes are written with the same light pressure — there are no thick lines. Vowels are written as small or large circles and hooks joined to the consonants.',
    detailed: 'Basis. Gregg is a cursive (script) system based on the ellipse — the slanted oval of longhand. Strokes are curves and straight lines that join smoothly, written with a forward slant like longhand.\n\nNo shading. Unlike Pitman, Gregg does not use thick and thin strokes. Related sounds are distinguished by length (short vs long) and by direction or curvature.\n\nNo position writing. Gregg outlines are written on the line; the position of the outline does not indicate vowels.\n\nVowels are written in. Vowels are joined circles and hooks written in their order in the word. The A circle is large and the E circle is small (in most editions the large circle also represents related a-sounds and the small circle the related e/i sounds). O and U (oo) are represented by small hooks. Minor vowels may be omitted in later lessons by rule.\n\nStraight strokes (examples). N is a short forward horizontal line; M is a longer forward horizontal line. T is a short upward forward slanting line; D is a longer one. The short/long pairing is typical of Gregg: related consonants share a direction and differ in length.\n\nCurves. Other consonants such as K/G, R/L, P/B and F/V are short/long curves in specific directions. Learn their exact shapes from your Gregg textbook\'s alphabet chart, because the direction of a curve changes the letter.\n\nBrief forms and blends. Gregg uses brief forms for very common words and blends (single strokes for frequent combinations) to gain speed.\n\nWriting tips: hold the pen lightly, keep a steady forward slant, make proportions consistent, and read your notes back every day.',
    visuals: ['gregg-straight', 'gregg-circles'],
    keyPoints: ['Cursive, ellipse-based system (John Robert Gregg, 1888).', 'No thick/thin shading — length and curvature matter.', 'No position writing; outlines sit on the line.', 'Vowels are joined circles and hooks written in order.', 'N short, M long (horizontal); T short, D long (upward slant).', 'Brief forms and blends increase speed.'],
    examples: ['"Me" = M stroke + small E circle (written in sequence).', '"Need" = N + E circle + D: all joined, written in sound order.', '"Aid" = large A circle + D.'],
    exercises: [
      { q: 'Does Gregg use thick and thin strokes to show different sounds?', a: 'No. Gregg uses uniform light lines; length and shape distinguish sounds.' },
      { q: 'Which is longer in Gregg: N or M?', a: 'M is the longer horizontal stroke; N is short.' },
      { q: 'In which direction are Gregg T and D written?', a: 'Upward and forward (slanting up to the right); T is short, D is long.' },
      { q: 'How are vowels shown in Gregg?', a: 'As joined circles and hooks written in their order in the word.' },
      { q: 'Write the sound sequence of "made" for Gregg.', a: 'M – A (large circle) – D.' },
    ],
    dictation: { title: 'Gregg Practice Sentences', wpm: 50, text: 'Gregg shorthand is written with light and even lines. Each stroke should have the right size and slant. The vowels are written as circles and hooks, and they are joined to the strokes in the order of the sounds. Read your notes aloud after every practice.' },
    speedTest: { wpm: 50, text: 'Keep a steady slant and write each circle and hook clearly. Practice the same words many times until your hand writes them without effort.' },
    glossary: [['Gregg shorthand', 'A cursive, ellipse-based pen shorthand system without shading, created by John Robert Gregg.'], ['Ellipse', 'The slanted oval form from which Gregg strokes are derived.'], ['Shading', 'Use of thick and thin strokes to distinguish sounds; used in Pitman but not in Gregg.'], ['Blend', 'In Gregg, a single stroke representing a frequent combination of sounds.'], ['Joined vowels', 'Gregg\'s method of writing vowels as circles and hooks attached in sequence.'], ['Proportion', 'The correct relative size and length of shorthand strokes.']],
    quiz: [
      { q: 'Gregg shorthand is based on…', choices: ['the ellipse (slanted oval)', 'the circle and straight line only', 'thick and thin strokes', 'the Roman alphabet unchanged'], answer: 'the ellipse (slanted oval)', why: 'Gregg is a cursive system derived from elliptical forms.' },
      { q: 'In Gregg, the large circle represents…', choices: ['the A sound', 'the T sound', 'the K sound', 'a period'], answer: 'the A sound', why: 'The large circle is A; the small circle is E.' },
      { q: 'How does Gregg distinguish T from D?', choices: ['By length', 'By thickness', 'By position above the line', 'By a dot'], answer: 'By length', why: 'T is a short upward stroke and D is a longer one; Gregg does not use thickness.' },
    ],
    enumeration: { prompt: 'Give three ways Gregg differs from Pitman.', answers: ['No shading', 'No position writing', 'Vowels joined in order'] },
    practical: { task: 'Write the Gregg straight strokes N, M, T, D and the A and E circles ten times each, then write five simple words that use them.', checklist: ['Correct direction of strokes', 'Correct short/long proportions', 'Circles clearly different in size', 'Uniform light pressure (no shading)', 'Read back correctly'] },
  },
  {
    id: 'pitman', no: 6, title: 'Pitman Shorthand Fundamentals', system: 'pitman', level: 'beginner',
    beginner: 'Pitman shorthand is geometric: it uses straight lines and curves from a circle. A light (thin) stroke and a heavy (thick) stroke of the same shape stand for a pair of related sounds, like P and B. Vowels are small dots and dashes placed beside the strokes, and where you write a word (above, on, or through the line) gives a clue to its vowel.',
    detailed: 'Basis. Pitman is a geometric phonetic system created by Isaac Pitman (1837). Consonants are straight strokes and curves derived from the circle.\n\nShading (light and heavy). Paired consonants share a stroke shape: the voiceless sound is written light (thin) and the voiced sound heavy (thick). Straight-stroke pairs written downward: P (light) and B (heavy) slope like "\\"; T and D are vertical; CH and J slope like "/". K (light) and G (heavy) are horizontal strokes written left to right.\n\nVowels are detached. Vowel signs are dots and dashes written beside a stroke at three places: first place (beginning of the stroke), second place (middle) and third place (end). Long vowels are heavy signs; short vowels are light signs.\n• Heavy dots: AH (1st place), AY (2nd), EE (3rd).\n• Heavy dashes: AW (1st), OH (2nd), OO as in "food" (3rd).\n• Light dots: A as in "pat" (1st), E as in "pet" (2nd), I as in "pit" (3rd).\n• Light dashes: O as in "pot" (1st), U as in "putt" (2nd), OO as in "put" (3rd).\n\nPosition writing. The first vowel heard in a word decides where the outline is written: first-place vowel → outline written above the line (first position); second-place vowel → on the line (second position); third-place vowel → through the line for downstrokes (third position). This lets experienced writers omit many vowel signs and still read the outline.\n\nOther devices you will learn later: circles and loops (e.g., the small circle for S), hooks (e.g., initial hooks for R and L), and the halving and doubling principles that add sounds by changing the length of a stroke.\n\nWriting tips: control pen pressure (light vs heavy must be clearly different), keep angles exact, and learn position writing from the start.',
    visuals: ['pitman-straight', 'pitman-vowels', 'pitman-position'],
    keyPoints: ['Geometric system by Isaac Pitman (1837).', 'Light stroke = voiceless; heavy stroke = voiced (P/B, T/D, CH/J, K/G).', 'Vowels: dots and dashes in 1st, 2nd or 3rd place.', 'Long vowels heavy; short vowels light.', 'Position writing: above / on / through the line.', 'Later devices: circles, loops, hooks, halving, doubling.'],
    examples: ['"Pay" = light P stroke + heavy dot in 2nd place (AY); written in 2nd position (on the line).', '"Bay" = the same shape as "pay" but written heavy, because B is voiced.', '"Tea" = light vertical T + heavy dot in 3rd place (EE); written through the line.'],
    exercises: [
      { q: 'Which sound does a heavy vertical downstroke represent in Pitman?', a: 'D (the light vertical stroke is T).' },
      { q: 'Where is a 2nd-place vowel sign written?', a: 'Beside the middle of the stroke.' },
      { q: 'Is the vowel in "pet" heavy or light? Which place?', a: 'Light dot, 2nd place (short E).' },
      { q: 'A word whose first vowel is a 3rd-place vowel is written in which position?', a: 'Third position — through the line (for downstrokes).' },
      { q: 'In which direction are Pitman K and G written?', a: 'Horizontally, left to right; K light, G heavy.' },
    ],
    dictation: { title: 'Pitman Practice Sentences', wpm: 50, text: 'In Pitman shorthand, the thin stroke and the thick stroke must be clearly different. A light stroke stands for one sound and a heavy stroke stands for its partner. Place each vowel sign carefully at the beginning, the middle or the end of the stroke, and write the outline in the correct position.' },
    speedTest: { wpm: 50, text: 'Control the pressure of your pen. Light and heavy strokes, and the three vowel places, are the foundation of Pitman shorthand.' },
    glossary: [['Pitman shorthand', 'A geometric phonetic shorthand using light and heavy strokes, created by Isaac Pitman.'], ['Light stroke', 'In Pitman, a thin stroke representing a voiceless consonant.'], ['Heavy stroke', 'In Pitman, a thick stroke representing a voiced consonant.'], ['Vowel place', 'In Pitman, the first, second or third place beside a stroke where a vowel sign is written.'], ['Position writing', 'In Pitman, writing an outline above, on or through the line to indicate its first vowel.'], ['Halving principle', 'In Pitman, shortening a stroke to add a T or D sound.'], ['Doubling principle', 'In Pitman, lengthening a stroke to add sounds such as -ter, -der or -ther.']],
    quiz: [
      { q: 'In Pitman, the difference between P and B is shown by…', choices: ['light versus heavy stroke', 'short versus long stroke', 'a circle', 'position on the line'], answer: 'light versus heavy stroke', why: 'Same shape; P is light (voiceless), B is heavy (voiced).' },
      { q: 'The heavy dot in third place represents…', choices: ['EE', 'AH', 'AY', 'O'], answer: 'EE', why: 'Heavy dots: AH 1st, AY 2nd, EE 3rd.' },
      { q: 'An outline written above the line is in…', choices: ['first position', 'second position', 'third position', 'no position'], answer: 'first position', why: 'First position (above the line) shows a first-place vowel.' },
    ],
    enumeration: { prompt: 'Name the four pairs of Pitman straight consonant strokes (light/heavy).', answers: ['P-B', 'T-D', 'CH-J', 'K-G'] },
    practical: { task: 'Write the eight Pitman straight strokes in light/heavy pairs and place the twelve vowel signs beside a T stroke in their correct places.', checklist: ['Correct direction of each stroke', 'Clear light/heavy distinction', 'Vowel signs in correct places', 'Heavy vs light vowel signs distinguished', 'Read back correctly'] },
  },
  {
    id: 'symbols', no: 7, title: 'Shorthand Symbols and Abbreviations', system: 'general', level: 'intermediate',
    beginner: 'Some words are so common — like "the," "and," "of," "you" — that every shorthand system gives them a special, very short sign. Learning these first saves a lot of time because they appear in almost every sentence.',
    detailed: 'Frequency matters. A small set of very common words makes up a large share of everyday English. Shorthand systems therefore assign special outlines to them.\n\nGregg: brief forms. Gregg calls these brief forms. Each brief form must be memorized exactly from your textbook\'s brief-form chart and drilled until it is automatic. Brief forms can also take endings (such as -s, -ing, -ed) and join in phrases.\n\nPitman: short forms (grammalogues). Pitman calls these short forms or grammalogues; many are written in a specific position, and the position itself helps identify the word. Some Pitman short forms are written as a single stroke or even a tick, dot or dash.\n\nImportant: the brief forms of Gregg and the short forms of Pitman are completely different symbols. Never use a Gregg brief form in Pitman notes or vice versa.\n\nStandard abbreviations. Both systems also use ordinary abbreviations for days, months, states, units and titles, and special signs for numbers. Write numbers in figures in your notes; in the transcript, follow the style rules (for example, spell out one to ten and use figures for 11 and above in general business writing, per common style manuals).\n\nStudy method: make flash cards (word on one side, outline on the other), drill 10 new forms per day, and test yourself with timed recognition (see the Practice Lab vocabulary challenge).',
    visuals: [],
    keyPoints: ['Common words get special outlines.', 'Gregg: brief forms. Pitman: short forms / grammalogues.', 'The two sets are different — never mix them.', 'Memorize with flash cards and daily drills.', 'Write figures for numbers in notes; apply style rules in transcripts.'],
    examples: ['The word "the" appears in almost every sentence, so a special short sign saves many strokes per page.'],
    exercises: [
      { q: 'What does Gregg call its special outlines for common words?', a: 'Brief forms.' },
      { q: 'What does Pitman call its special outlines for common words?', a: 'Short forms or grammalogues.' },
      { q: 'Why learn these forms early?', a: 'They appear in nearly every sentence, so they save the most time.' },
    ],
    dictation: { title: 'Common Words', wpm: 60, text: 'The words that we use most often must be written with the shortest outlines. If you know the brief forms or short forms of your system very well, you will write the common parts of every sentence without thinking, and you can give your attention to the new and difficult words.' },
    speedTest: { wpm: 60, text: 'It is in the use of the common words that a writer gains speed. Learn them well and use them in every practice.' },
    glossary: [['Grammalogue', 'In Pitman shorthand, a frequently used word represented by a single sign; a short form.'], ['Brief form chart', 'A table of Gregg brief forms to be memorized.'], ['Abbreviation', 'A shortened form of a word or phrase.'], ['Frequency list', 'A list of words ranked by how often they occur in a language.'], ['Flash card', 'A study card with a word on one side and its shorthand outline on the other.']],
    quiz: [
      { q: 'Which statement is correct?', choices: ['Gregg brief forms and Pitman short forms are different symbol sets.', 'Gregg brief forms can be used in Pitman notes.', 'Pitman has no special forms for common words.', 'Brief forms are optional and rarely used.'], answer: 'Gregg brief forms and Pitman short forms are different symbol sets.', why: 'Each system has its own abbreviated outlines; mixing them causes errors.' },
    ],
  },
  {
    id: 'words', no: 8, title: 'Word Construction', system: 'general', level: 'intermediate',
    beginner: 'Building a shorthand word is like building with blocks: listen to the sounds, pick the right stroke for each sound, and join them smoothly in order. Gregg and Pitman build words in different ways, so follow your system\'s rules.',
    detailed: 'Step 1 — Sound analysis. Break the word into sounds (see Lesson 4).\n\nStep 2 — Choose strokes. Select the stroke for each consonant and the sign for each vowel in your system.\n\nStep 3 — Join smoothly. Write the strokes in sound order without lifting the pen where possible.\n\nIn Gregg: vowels (circles and hooks) are written in sequence with consonants, so the outline is written "as it sounds" from left to right. Circles are written inside curves and outside angles according to your textbook\'s joining rules. Word beginnings and endings (prefixes and suffixes such as con-, com-, -ing, -tion) have special abbreviated forms. Minor vowels may be omitted where the rules allow.\n\nIn Pitman: write the consonant strokes first to form the outline, then add vowel signs in their places if needed. Write the outline in the position indicated by its first vowel. Use circles, loops and hooks to add S, ST, R, L, N and other sounds without extra strokes, and apply halving and doubling where the rules allow.\n\nIn both systems, derivatives (e.g., "use," "used," "useful," "user") are built from the base outline plus standard endings, and consistency is essential.',
    visuals: [],
    keyPoints: ['Analyze sounds → choose strokes → join smoothly.', 'Gregg: vowels written in sequence; special beginnings and endings.', 'Pitman: consonant outline first, vowels placed after; position by first vowel.', 'Pitman devices: circles, loops, hooks, halving, doubling.', 'Build derivatives from the base outline.'],
    examples: ['Gregg "need": N + small circle + D, written continuously.', 'Pitman "tea": T stroke written through the line, heavy dot at the end (3rd place).'],
    exercises: [
      { q: 'In Pitman, what decides the position of an outline?', a: 'The first vowel sound in the word.' },
      { q: 'In Gregg, when are vowels written?', a: 'In sequence with the consonants, as they are heard.' },
      { q: 'List the three steps of word construction.', a: 'Sound analysis, choosing strokes, joining smoothly.' },
    ],
    dictation: { title: 'Building Words', wpm: 60, text: 'Build each outline by listening to its sounds. Choose the right stroke for each sound, join the strokes smoothly, and write the word the same way every time. When you learn a new word, also practice the words that come from it, such as use, used, useful and user.' },
    speedTest: { wpm: 60, text: 'Listen first, then write. Smooth joining of strokes saves time and keeps the outline easy to read.' },
    glossary: [['Word beginning', 'A special abbreviated form for a common prefix such as con- or com-.'], ['Word ending', 'A special abbreviated form for a common suffix such as -ing or -tion.'], ['Derivative', 'A word formed from a base word by adding prefixes or suffixes.'], ['Joining', 'Connecting strokes smoothly without lifting the pen.'], ['Hook', 'In Pitman, a small curl at the start or end of a stroke that adds a sound; in Gregg, the form of the O and OO vowels.']],
    quiz: [
      { q: 'In Pitman, vowel signs are usually written…', choices: ['after the consonant outline is formed', 'before any consonant', 'never', 'as joined circles'], answer: 'after the consonant outline is formed', why: 'Pitman writes the consonant outline first, then adds detached vowel signs.' },
      { q: 'In Gregg, vowels are…', choices: ['joined circles and hooks written in sequence', 'detached dots and dashes', 'shown only by position', 'never written'], answer: 'joined circles and hooks written in sequence', why: 'Gregg writes vowels in with the consonants.' },
    ],
  },
  {
    id: 'phrasing', no: 9, title: 'Phrase Writing', system: 'general', level: 'intermediate',
    beginner: 'Phrasing means joining two or more common words into one outline without lifting your pen, such as "I will," "thank you," or "in the." It is one of the biggest secrets of shorthand speed.',
    detailed: 'Why phrase? Lifting the pen between words costs time. Joining frequent word groups into one outline removes those lifts.\n\nGood phrases are (1) made of common words, (2) easy to join, (3) easy to read back, and (4) form a natural grammatical unit, such as "I am," "we will," "thank you for," "as soon as possible," "please let us know."\n\nBusiness phrases. Correspondence uses many fixed expressions: "Dear Sir," "in reply to your letter," "we are pleased to," "very truly yours." Learn your system\'s standard phrase forms for these.\n\nSystem differences. In Gregg, phrases join brief forms and outlines in their normal shapes; some phrases drop a word or sound that the context makes clear (for example, an omitted "of" in phrases like "one of the"). In Pitman, phrases may use the position of the first word, and some special devices (such as the halving principle) express certain words inside phrases.\n\nDo not over-phrase: an awkward, hard-to-read phrase is slower in the end than two clear outlines.',
    visuals: [],
    keyPoints: ['Phrasing joins common words without lifting the pen.', 'Use natural grammatical word groups.', 'Learn standard business phrases.', 'Some phrases omit a word that context supplies.', 'Avoid awkward phrases that hurt legibility.'],
    examples: ['"I will be glad to" — one phrase outline instead of five separate outlines.', '"As soon as possible" — a standard phrase in business dictation.'],
    exercises: [
      { q: 'Give four characteristics of a good phrase.', a: 'Common words, easy to join, easy to read back, natural grammatical unit.' },
      { q: 'Why can over-phrasing slow you down?', a: 'Awkward phrases are hard to write and read back, causing hesitation and errors.' },
      { q: 'List three common business phrases.', a: 'Examples: thank you for, we are pleased to, as soon as possible, please let us know.' },
    ],
    dictation: { title: 'Phrases in a Letter', wpm: 60, text: 'Thank you for your letter of May ten. We are pleased to tell you that your order will be shipped as soon as possible. If you have any questions, please let us know. We hope to hear from you soon. Very truly yours.' },
    speedTest: { wpm: 60, text: 'We will be glad to send you the papers by the end of the week. Please let us know if you need anything else.' },
    glossary: [['Phrasing', 'Joining two or more words into a single shorthand outline.'], ['Phrase outline', 'A single shorthand form representing a group of words.'], ['Omission phrase', 'A phrase in which a word understood from context is left out.'], ['Pen lift', 'Raising the pen between outlines, which costs writing time.'], ['Over-phrasing', 'Joining words awkwardly so that the outline is hard to write or read.']],
    quiz: [
      { q: 'The main purpose of phrasing is to…', choices: ['reduce pen lifts and increase speed', 'make notes decorative', 'replace transcription', 'avoid brief forms'], answer: 'reduce pen lifts and increase speed', why: 'Joining words removes the time spent lifting the pen.' },
    ],
  },
  {
    id: 'sentences', no: 10, title: 'Sentence Construction and Punctuation in Notes', system: 'general', level: 'intermediate',
    beginner: 'When you take dictation, you write whole sentences. You must also show where sentences end, where new paragraphs begin, and which words the speaker emphasized, so your transcript will be correct.',
    detailed: 'Marks in notes. Each system has its own signs for the end of a sentence, a question, a paragraph and other punctuation. Use only the marks taught in your textbook and use them consistently.\n\nParagraphs. Dictators often say "paragraph" or pause noticeably. Mark new paragraphs clearly in your notes.\n\nCorrections during dictation. Executives sometimes change their minds: "…on Monday — no, make that Tuesday." Strike out the old words with a clear line and write the new words, or use your instructor\'s correction method. Never rely on memory alone.\n\nInstructions and special items. Circle or mark instructions ("send a copy to Ms. Reyes," "rush") so they are not transcribed as part of the text. Write names, figures and unusual terms carefully; ask for spellings when appropriate.\n\nGrammar knowledge. A stenographer must know grammar, spelling and punctuation well because dictators rarely dictate punctuation. Read whole thoughts before transcribing to place commas and periods correctly.\n\nPage organization. Date each page of your notebook, number the pages, and draw a line after each dictated item.',
    visuals: [],
    keyPoints: ['Use your system\'s marks for periods, questions and paragraphs.', 'Strike out changes clearly; never trust memory.', 'Separate instructions from dictated text.', 'Grammar and punctuation skills are essential for transcription.', 'Date and number notebook pages; separate items.'],
    examples: ['Dictator: "Please send this to all department heads — rush." → Mark "rush" as an instruction, not text.'],
    exercises: [
      { q: 'What should you do when the dictator changes a word mid-sentence?', a: 'Strike out the old word clearly and write the new word.' },
      { q: 'Why should instructions be marked differently from the dictated text?', a: 'So they are not accidentally typed into the transcript.' },
      { q: 'Give two good notebook habits.', a: 'Date each page, number pages, draw a line between items.' },
    ],
    dictation: { title: 'A Memo with Corrections', wpm: 60, text: 'To all staff. Please be reminded that the office will be closed on Friday for the annual inventory. All requests for supplies must be submitted on or before Wednesday. Thank you for your cooperation.' },
    speedTest: { wpm: 60, text: 'Mark each new paragraph clearly. Separate the instructions of the dictator from the words of the letter.' },
    glossary: [['Paragraph mark', 'A sign in shorthand notes showing where a new paragraph begins.'], ['Strike-out', 'A line drawn through words in notes that the dictator has changed.'], ['Dictator', 'The person who dictates material to a stenographer.'], ['Rush item', 'A dictated item that must be transcribed and sent immediately.'], ['Read-back', 'Reading notes aloud to check accuracy or at the dictator\'s request.']],
    quiz: [
      { q: 'If the dictator says "make that Tuesday," you should…', choices: ['strike out the old day and write Tuesday', 'remember it and fix it later', 'write both days in the transcript', 'ignore it'], answer: 'strike out the old day and write Tuesday', why: 'Clear corrections in notes prevent transcript errors.' },
    ],
  },
  {
    id: 'business', no: 11, title: 'Business Shorthand', system: 'general', level: 'intermediate',
    beginner: 'Business shorthand is shorthand used for letters, memos and reports in companies. You will hear the same business words and phrases again and again, so learning them makes dictation much easier.',
    detailed: 'Business vocabulary. Frequent words include account, invoice, payment, order, shipment, customer, receipt, balance, schedule, meeting, proposal, budget, department and management. Learn and drill their outlines in your system.\n\nStandard letter phrases. Openings ("Thank you for your letter of…," "In reply to your inquiry…"), bodies ("We are pleased to inform you…," "Enclosed is…"), and closings ("Please let us know…," "Very truly yours," "Sincerely yours").\n\nDictation workflow. (1) Prepare: notebook, two pens, and the dictator\'s reference file. (2) Record: inside address, salutation, body, closing and special instructions (copies, enclosures, rush). (3) Clarify: ask questions only at natural pauses or at the end. (4) Transcribe: use the correct letter format, verify names and figures, and proofread before submitting for signature.\n\nFigures and money. Write numbers and amounts exactly; read them back if unsure. In transcripts, follow the organization\'s style for money (e.g., "₱25,000.00" or "PHP 25,000").',
    visuals: [],
    keyPoints: ['Drill frequent business words and phrases.', 'Record all parts of the letter and the instructions.', 'Clarify at pauses or at the end, not mid-sentence.', 'Verify names, dates and figures before transcribing.'],
    examples: ['Typical opening: "Thank you for your order of March 3 for 50 boxes of bond paper."'],
    exercises: [
      { q: 'Name five frequent business words to drill.', a: 'Examples: account, invoice, payment, order, shipment, customer, balance.' },
      { q: 'When should you ask the dictator for clarification?', a: 'At natural pauses or at the end of the dictation.' },
      { q: 'What should you always verify before transcribing a business letter?', a: 'Names, dates, figures and amounts.' },
    ],
    dictation: { title: 'Order Acknowledgment', wpm: 70, text: 'Dear Mr. Ramos: Thank you for your order of March three for fifty boxes of bond paper and ten boxes of folders. We are pleased to inform you that the items will be delivered to your office on Monday. Our invoice is enclosed. If you have any questions about your account, please call our sales department. Very truly yours.' },
    speedTest: { wpm: 70, text: 'We received your payment for the invoice dated April five. Your account is now up to date, and we thank you for your prompt attention to this matter.' },
    glossary: [['Invoice', 'A document from a seller listing goods or services provided and the amount due.'], ['Acknowledgment letter', 'A letter confirming receipt of an order, payment or document.'], ['Business vocabulary', 'Words frequently used in commercial correspondence.'], ['Special instructions', 'Directions from the dictator about copies, enclosures, urgency or format.'], ['Signature block', 'The writer\'s name and title typed below the complimentary close.']],
    quiz: [
      { q: 'During business dictation, special instructions such as "send two copies" should be…', choices: ['recorded and marked separately', 'ignored', 'typed in the letter body', 'remembered only'], answer: 'recorded and marked separately', why: 'Instructions guide transcription but are not part of the letter text.' },
    ],
    practical: { task: 'Take a business letter dictation at your current speed and transcribe it in full block format.', checklist: ['All parts of the letter included', 'Instructions followed', 'Names and figures correct', 'Correct letter format', '95% or higher accuracy'] },
  },
  {
    id: 'legal', no: 12, title: 'Legal Terminology', system: 'general', level: 'advanced',
    beginner: 'Legal stenographers work in courts, law offices and government agencies. They must understand and spell legal words correctly — like subpoena, affidavit, and plaintiff — because a single wrong word can change the meaning of a legal record.',
    detailed: 'Parties. In civil cases, the plaintiff files the complaint against the defendant. In Philippine criminal cases, the case is titled "People of the Philippines vs. [name of the accused]," and the prosecution (through the public prosecutor) presents evidence against the accused. In administrative and preliminary investigation proceedings, the complainant files against the respondent.\n\nDocuments. A pleading is a written statement of a party\'s claim or defense (e.g., complaint, answer). A motion is a request to the court for an order. An affidavit is a sworn written statement. A subpoena ad testificandum orders a person to testify; a subpoena duces tecum orders a person to bring documents. A warrant is a court order authorizing an arrest or search.\n\nProceedings. Arraignment — the accused is informed of the charge and enters a plea. Pre-trial — issues are simplified. Trial — evidence is presented. Witnesses undergo direct examination (by the party who presented them), cross-examination (by the opposing party), redirect and recross examination. Objections may be sustained (upheld) or overruled (denied) by the judge. The court issues a decision or judgment.\n\nNote: the Philippines does not use jury trials; judges decide cases.\n\nLatin terms often heard: prima facie (at first sight), in flagrante delicto (in the act of committing an offense), pro bono (for the public good, free of charge), res judicata (a matter already decided), sub judice (under judicial consideration).\n\nSpelling and accuracy are critical: "affect/effect," "principal/principle," "counsel/council" and "precedence/precedents" are common traps.',
    visuals: [],
    keyPoints: ['Civil: plaintiff vs defendant. Criminal: People of the Philippines vs the accused.', 'Pleadings, motions, affidavits, subpoenas.', 'Direct, cross, redirect, recross examination.', 'Objection: sustained or overruled.', 'No jury trials in the Philippines.', 'Master Latin legal terms and spelling traps.'],
    examples: ['ATTY. CRUZ: Objection, Your Honor, leading question. COURT: Sustained.'],
    exercises: [
      { q: 'What subpoena requires a person to bring documents?', a: 'Subpoena duces tecum.' },
      { q: 'Who conducts cross-examination?', a: 'The opposing party\'s counsel.' },
      { q: 'What does "sustained" mean when said of an objection?', a: 'The judge upheld (accepted) the objection.' },
      { q: 'Translate "pro bono."', a: 'For the public good; legal work done free of charge.' },
    ],
    dictation: { title: 'Courtroom Exchange', wpm: 80, text: 'Atty. Santos: Madam witness, where were you on the evening of June five? Witness: I was at my office in Quezon City, sir. Atty. Santos: Who was with you at that time? Atty. Reyes: Objection, Your Honor. The question assumes facts not in evidence. Court: Overruled. The witness may answer. Witness: I was with my supervisor, Mr. Lim.' },
    speedTest: { wpm: 80, text: 'The plaintiff filed a motion for the issuance of a subpoena duces tecum directing the bank to produce the records of the account in question.' },
    glossary: [['Plaintiff', 'The party who files a civil action in court.'], ['Defendant', 'The party against whom a civil action is filed.'], ['Accused', 'The person charged with a crime in a criminal case.'], ['Subpoena duces tecum', 'A court order requiring a person to bring specified documents.'], ['Subpoena ad testificandum', 'A court order requiring a person to appear and testify.'], ['Affidavit', 'A written statement of facts made under oath.'], ['Pleading', 'A written statement of a party\'s claims or defenses filed in court.'], ['Cross-examination', 'Questioning of a witness by the opposing party.'], ['Sustained', 'Ruling by the court that an objection is upheld.'], ['Overruled', 'Ruling by the court that an objection is denied.'], ['Arraignment', 'The stage where the accused is informed of the charge and enters a plea.'], ['Prima facie', 'Latin for "at first sight"; evidence sufficient unless rebutted.']],
    quiz: [
      { q: 'In a Philippine criminal case, the case title usually begins with…', choices: ['People of the Philippines vs.', 'Plaintiff vs.', 'Republic Act vs.', 'Complainant vs.'], answer: 'People of the Philippines vs.', why: 'Crimes are offenses against the State, represented as the People of the Philippines.' },
      { q: 'If the judge says "overruled," the objection is…', choices: ['denied', 'accepted', 'postponed', 'withdrawn'], answer: 'denied', why: '"Overruled" means the objection is denied and the question may be answered.' },
    ],
    enumeration: { prompt: 'Enumerate the four stages of witness examination in order.', answers: ['Direct examination', 'Cross-examination', 'Redirect examination', 'Recross examination'] },
  },
  {
    id: 'medical', no: 13, title: 'Medical Terminology', system: 'general', level: 'advanced',
    beginner: 'Medical words look difficult, but most are built from small parts: a prefix (beginning), a root (main meaning) and a suffix (ending). If you know the parts, you can understand and spell thousands of medical words.',
    detailed: 'Word parts. Root: the core meaning (cardi = heart, gastr = stomach, hepat = liver, nephr/ren = kidney, derm/dermat = skin, oste = bone, neur = nerve, pulmon/pneum = lung, hem/hemat = blood). A combining vowel (usually o) joins parts: cardi-o-logy.\n\nSuffixes: -itis (inflammation), -ectomy (surgical removal), -otomy (cutting into), -ostomy (creating an opening), -ology (study of), -algia (pain), -emia (blood condition), -scopy (visual examination), -megaly (enlargement).\n\nPrefixes: hyper- (above normal), hypo- (below normal), brady- (slow), tachy- (fast), peri- (around), endo- (within), anti- (against), dys- (difficult or painful).\n\nExamples: gastritis = inflammation of the stomach; appendectomy = removal of the appendix; tachycardia = fast heart rate; hypoglycemia = low blood sugar; dermatology = study of the skin.\n\nRecords. A common progress-note format is SOAP: Subjective (what the patient reports), Objective (measurements and findings), Assessment (diagnosis) and Plan (treatment). Common abbreviations: BP (blood pressure), Hx (history), Dx (diagnosis), Rx (prescription), Tx (treatment). Many institutions publish "do-not-use" abbreviation lists to prevent errors — always follow the facility\'s approved list.\n\nConfidentiality. Health information is sensitive personal information under the Data Privacy Act (RA 10173). Medical transcriptionists must protect it strictly.',
    visuals: [],
    keyPoints: ['Medical words = prefix + root + suffix.', 'Learn key roots, prefixes and suffixes.', 'SOAP: Subjective, Objective, Assessment, Plan.', 'Use only approved abbreviations.', 'Health data is sensitive personal information.'],
    examples: ['Cardiology = cardi (heart) + -ology (study of).', 'Bradycardia = brady (slow) + cardi (heart) + -ia (condition).'],
    exercises: [
      { q: 'What does -ectomy mean?', a: 'Surgical removal.' },
      { q: 'Define "hepatitis."', a: 'Inflammation of the liver.' },
      { q: 'What do the letters in SOAP stand for?', a: 'Subjective, Objective, Assessment, Plan.' },
      { q: 'Build the word for "slow heart rate."', a: 'Bradycardia.' },
    ],
    dictation: { title: 'Clinic Note', wpm: 70, text: 'Subjective. The patient reports stomach pain for two days. Objective. Blood pressure is one hundred twenty over eighty. The abdomen is tender. Assessment. Probable gastritis. Plan. Prescribe medicine as ordered, advise a soft diet, and schedule a follow up visit in one week.' },
    speedTest: { wpm: 70, text: 'The physician recommended a follow up consultation in the cardiology clinic to evaluate the patient for possible tachycardia.' },
    glossary: [['-itis', 'Medical suffix meaning inflammation.'], ['-ectomy', 'Medical suffix meaning surgical removal.'], ['-ology', 'Suffix meaning the study of.'], ['Cardi/o', 'Medical root meaning heart.'], ['Gastr/o', 'Medical root meaning stomach.'], ['Hepat/o', 'Medical root meaning liver.'], ['Tachy-', 'Medical prefix meaning fast.'], ['Brady-', 'Medical prefix meaning slow.'], ['Hypo-', 'Medical prefix meaning below normal.'], ['SOAP note', 'A progress-note format: subjective, objective, assessment, plan.']],
    quiz: [
      { q: '"Dermatology" is the study of…', choices: ['the skin', 'the heart', 'the bones', 'the blood'], answer: 'the skin', why: 'Dermat = skin; -ology = study of.' },
      { q: 'In a SOAP note, the diagnosis is written under…', choices: ['Assessment', 'Subjective', 'Objective', 'Plan'], answer: 'Assessment', why: 'Assessment records the clinician\'s diagnosis or impression.' },
    ],
    enumeration: { prompt: 'Enumerate the four parts of a SOAP note.', answers: ['Subjective', 'Objective', 'Assessment', 'Plan'] },
  },
  {
    id: 'speedwriting', no: 14, title: 'Speedwriting', system: 'general', level: 'intermediate',
    beginner: 'Speedwriting is a fast-writing method that uses ordinary letters of the alphabet instead of special symbols. You write mostly consonants, drop silent letters and many vowels, and use simple abbreviations. It is easier to learn than Gregg or Pitman but usually slower at top speeds.',
    detailed: 'Background. Abbreviated longhand systems use the normal alphabet. The best known, "Speedwriting," was developed by Emma Dearborn in the 1920s. Many students also use personal abbreviated longhand for lecture notes.\n\nCommon techniques: (1) write by sound — "nt" for "night," "fon" for "phone"; (2) omit most medial vowels — "bsnss" or "bzns" for "business"; (3) use symbols — & (and), w/ (with), w/o (without), b/c (because), @ (at), # (number), → (leads to); (4) standard abbreviations — mgr (manager), dept (department), info (information), govt (government); (5) drop common endings or use a mark for them — "-g" for -ing.\n\nAdvantages: quick to learn, readable by others, easy to type. Limitations: lower top speeds than symbol systems for verbatim work; inconsistent personal abbreviations can become unreadable.\n\nIn the office: speedwriting is useful for telephone messages, meeting notes and quick instructions, and as a backup for names or terms you do not yet know in shorthand. Keep your abbreviations consistent and transcribe notes while they are fresh.',
    visuals: [],
    keyPoints: ['Uses ordinary alphabet letters.', 'Write by sound; omit most vowels and silent letters.', 'Use consistent symbols and abbreviations.', 'Easy to learn; lower top speed than Gregg/Pitman.', 'Great for messages and quick notes.'],
    examples: ['"Please call the manager about the meeting tomorrow" → "pls cl mgr abt mtg tmrw".', '"Information for the department" → "info 4 dept".'],
    exercises: [
      { q: 'Speedwrite: "The government department will send the information."', a: 'Sample: "govt dept wl snd info".' },
      { q: 'What is one limitation of speedwriting?', a: 'Lower top speeds for verbatim work / inconsistent abbreviations become unreadable.' },
      { q: 'Write the common abbreviation for "without".', a: 'w/o' },
    ],
    dictation: { title: 'Telephone Message', wpm: 60, text: 'Please tell Mrs. Garcia that the supplier called about the delivery. The printer paper will arrive tomorrow morning, but the folders will be delayed until next week. She may call him back at the office before five o\'clock.' },
    speedTest: { wpm: 60, text: 'Please call the manager about the meeting tomorrow and send the information to the department before noon.' },
    glossary: [['Speedwriting', 'An abbreviated longhand system using ordinary alphabet letters, developed by Emma Dearborn.'], ['Abbreviated longhand', 'Fast writing using shortened forms of words in the normal alphabet.'], ['Medial vowel', 'A vowel in the middle of a word, often omitted in speedwriting.'], ['Symbol substitution', 'Using signs such as & or @ in place of words.']],
    quiz: [
      { q: 'Speedwriting differs from Gregg and Pitman because it uses…', choices: ['ordinary alphabet letters', 'thick and thin strokes', 'elliptical curves', 'a stenotype machine'], answer: 'ordinary alphabet letters', why: 'Speedwriting is abbreviated longhand.' },
    ],
  },
  {
    id: 'dictation', no: 15, title: 'Dictation Exercises and Speed Development', system: 'general', level: 'intermediate',
    beginner: 'Speed comes from smart, daily practice. Start slow, write accurately, then increase the speed little by little. Short daily sessions are better than one long session per week.',
    detailed: 'How dictation speed is measured. Dictation is given in words per minute (wpm). Many shorthand textbooks count "standard words" based on an average syllable count (often 1.4 syllables per word) so that passages of different difficulty can be compared; this app uses actual word counts and states the speed for each passage.\n\nThe speed-building cycle. (1) Warm up with familiar material. (2) Take a "reach" dictation slightly above your comfortable speed (about 10 wpm higher) — focus on keeping up, even if outlines are imperfect. (3) Take the same material at a "control" speed (your comfortable speed) — focus on accurate outlines. (4) Read back your notes. (5) Transcribe and check accuracy.\n\nRepetitive (repeated) dictation of the same passage builds automatic outlines. New-matter dictation tests real skill.\n\nTips: write small and compact; keep moving — if you miss a word, leave a gap and continue; never stop to fix an outline; review difficult outlines after the dictation; practice 20–30 minutes daily.\n\nTypical goals (vary by school): beginning courses may target 60–80 wpm; advanced courses 100–120 wpm or higher. Professional court reporting certifications in some countries require much higher speeds (for example, the U.S. National Court Reporters Association\'s RPR skills test uses 180, 200 and 225 wpm at 95% accuracy).',
    visuals: [],
    keyPoints: ['Reach speed (≈ +10 wpm) then control speed.', 'Repeated dictation builds automatic outlines.', 'Keep writing; leave gaps for missed words.', 'Read back and transcribe every session.', 'Practice 20–30 minutes every day.'],
    examples: ['Day plan: 5 min warm-up at 50 wpm, 5 min reach at 70 wpm, 5 min control at 60 wpm, 10 min transcription.'],
    exercises: [
      { q: 'What is a "reach" dictation?', a: 'Dictation slightly faster than your comfortable speed (about +10 wpm), to push speed.' },
      { q: 'What should you do if you miss a word during dictation?', a: 'Leave a gap and keep writing.' },
      { q: 'What accuracy does the NCRA RPR skills test require?', a: '95%.' },
    ],
    dictation: { title: 'Daily Practice', wpm: 70, text: 'The secret of speed is daily practice. Begin each session with material that you know well. Then take a short dictation that is a little faster than your usual speed. Do not stop when you miss a word. Leave a space and keep on writing. After the dictation, read your notes and correct the outlines that gave you trouble.' },
    speedTest: { wpm: 80, text: 'Practice every day for at least twenty minutes. Increase your speed slowly and always read back and transcribe your notes so that speed and accuracy grow together.' },
    glossary: [['Reach dictation', 'Dictation given slightly above a writer\'s comfortable speed to build speed.'], ['Control dictation', 'Dictation at a comfortable speed to build accurate outlines.'], ['Repetitive dictation', 'Taking the same passage several times to make outlines automatic.'], ['New-matter dictation', 'Dictation of material the writer has not practiced before.'], ['Standard word', 'In shorthand dictation, a unit based on an average syllable count used to compare speeds.']],
    quiz: [
      { q: 'The best response to missing a word during dictation is to…', choices: ['leave a gap and keep writing', 'stop and ask for a repeat immediately', 'go back and fix the outline', 'stop the session'], answer: 'leave a gap and keep writing', why: 'Stopping causes you to lose many more words.' },
    ],
    practical: { task: 'Complete a 5-day speed-building log using reach and control dictations in the Practice Lab.', checklist: ['Five daily sessions recorded', 'Reach and control speeds stated', 'Accuracy recorded each day', 'Difficult outlines reviewed'] },
  },
  {
    id: 'transcription', no: 16, title: 'Transcription Techniques', system: 'general', level: 'intermediate',
    beginner: 'Transcription turns your shorthand notes (or a recording) into a clean typed document. A good transcript is accurate, correctly formatted and free of errors — it is the finished product the employer sees.',
    detailed: 'Before transcribing: read through all notes, insert missing punctuation, mark unclear outlines, and check names, figures and technical terms against reference materials.\n\nWhile transcribing: keep your eyes on the notes and type by touch; keep your place with a finger or pen; transcribe in complete thought units; apply correct grammar, spelling and punctuation; follow the required format (letter, memo, minutes, transcript).\n\nAudio transcription: use headphones and transcription software (or a foot pedal) to play, pause and rewind. Mark inaudible parts as [inaudible] with a timestamp instead of guessing, if the style guide allows.\n\nTypes of transcripts: verbatim (every word, including false starts, when required — common in legal work), clean or intelligent verbatim (removes fillers like "um" and repeated words while preserving meaning — common in business), and edited (polished for reading).\n\nAfter transcribing: proofread at least twice — once for meaning, once for typographical errors. Use spell check but do not rely on it ("their/there" and "form/from" pass spell check). Compare figures with the notes. Submit on time.\n\nAccuracy measurement: transcription accuracy is often calculated as (total words − errors) ÷ total words × 100. Many programs require 95% or higher for a passing transcript.',
    visuals: ['proof-marks'],
    keyPoints: ['Read and edit notes before typing.', 'Type by touch with eyes on notes.', 'Verbatim vs clean verbatim vs edited.', 'Proofread twice; spell check is not enough.', 'Accuracy = (words − errors) ÷ words × 100.'],
    examples: ['Verbatim: "I— I think we should, um, delay the launch." Clean verbatim: "I think we should delay the launch."'],
    exercises: [
      { q: 'Compute accuracy: 200-word passage, 6 errors.', a: '(200 − 6) ÷ 200 × 100 = 97%.' },
      { q: 'Name two errors that spell check cannot catch.', a: 'Examples: their/there, form/from, to/too, wrong figures.' },
      { q: 'What is clean verbatim?', a: 'A transcript that removes fillers and false starts but keeps the meaning.' },
    ],
    dictation: { title: 'Transcription Reminders', wpm: 70, text: 'Before you type, read your notes from beginning to end. Insert the punctuation, check the spelling of names, and verify every figure. Proofread the finished copy twice, once for meaning and once for typing errors. Remember that a spell checker cannot tell the difference between form and from.' },
    speedTest: { wpm: 70, text: 'A transcript must be accurate, complete and correctly formatted. Proofread every page before you submit it for signature.' },
    glossary: [['Verbatim transcript', 'A transcript that includes every spoken word, including fillers and false starts.'], ['Clean verbatim', 'A transcript that removes fillers and false starts while preserving meaning.'], ['Foot pedal', 'A device used to play, pause and rewind audio during transcription.'], ['Transcription accuracy', 'The percentage of words correctly transcribed: (words − errors) ÷ words × 100.'], ['Inaudible tag', 'A marker placed where speech could not be heard clearly.'], ['Proofreading', 'Careful checking of a document for errors before submission.']],
    quiz: [
      { q: 'A 150-word transcript with 3 errors has an accuracy of…', choices: ['98%', '97%', '95%', '99%'], answer: '98%', why: '(150 − 3) ÷ 150 × 100 = 98%.' },
    ],
    enumeration: { prompt: 'Enumerate three types of transcripts.', answers: ['Verbatim', 'Clean verbatim', 'Edited'] },
    practical: { task: 'Transcribe a 150-word dictation and compute your accuracy.', checklist: ['Notes edited before typing', 'Correct format', 'Proofread twice', 'Accuracy computed correctly', 'At least 95% accuracy'] },
  },
  {
    id: 'biz-transcription', no: 17, title: 'Business Transcription', system: 'general', level: 'intermediate',
    beginner: 'Business transcription produces letters, memos, reports and emails from dictation. The document must look professional and be ready for the boss to sign.',
    detailed: 'Mailable copy. A transcribed business document must be "mailable" — no errors, correct format, complete details, and a professional appearance. A single typo can make a letter unmailable.\n\nFormatting. Use the organization\'s standard format (often full block with mixed punctuation), letterhead, correct date, inside address, salutation, body, complimentary close, signature block, reference initials, enclosure and copy notations.\n\nStyle decisions. Apply a style guide consistently: numbers (spell out one to ten in general text, figures for 11 and up, figures for money and dates in most business styles), capitalization of titles, abbreviations, and hyphenation. Common references include The Gregg Reference Manual.\n\nWorkflow. Transcribe rush items first; then items in the order dictated. Attach the original correspondence when submitting a reply for signature. Prepare envelopes or email drafts. Log each item if your office uses a transcription log.\n\nEditing responsibility. Correct obvious grammatical slips of the dictator, but never change meaning. If you are unsure, flag it with a sticky note or comment and ask.',
    visuals: [],
    keyPoints: ['Aim for mailable copy.', 'Use standard letter formats and notations.', 'Apply a style guide consistently.', 'Rush items first.', 'Fix grammar slips, never meaning; ask when unsure.'],
    examples: ['Reference initials "MCR:jdl" and "Enclosure" below the signature block.'],
    exercises: [
      { q: 'What makes a document "mailable"?', a: 'It is error-free, correctly formatted, complete and professional in appearance.' },
      { q: 'Which items should be transcribed first?', a: 'Rush items.' },
      { q: 'May a stenographer change the dictator\'s meaning to improve a letter?', a: 'No. Fix grammar slips only; ask about anything else.' },
    ],
    dictation: { title: 'Memo to Department Heads', wpm: 80, text: 'Memorandum to all department heads. Subject, budget proposals for next year. Please submit your budget proposals for the coming year on or before October fifteen. Use the attached form and include a short explanation for any increase of more than ten percent. The finance committee will review all proposals at its meeting on October twenty-two. Thank you.' },
    speedTest: { wpm: 80, text: 'Please submit the completed forms to the office of the vice president for administration not later than Friday, together with the supporting documents.' },
    glossary: [['Mailable copy', 'A transcribed document that is error-free and ready to send.'], ['Style guide', 'A reference that sets rules for numbers, capitalization and formatting.'], ['Transcription log', 'A record of dictated items, dates received and dates completed.'], ['Unmailable', 'A document with errors that cannot be sent without correction.']],
    quiz: [
      { q: 'A letter with one typographical error is…', choices: ['unmailable until corrected', 'acceptable', 'mailable if short', 'mailable with a note'], answer: 'unmailable until corrected', why: 'Professional standards require error-free correspondence.' },
    ],
  },
  {
    id: 'meeting', no: 18, title: 'Meeting Transcription and Minutes', system: 'general', level: 'advanced',
    beginner: 'Minutes are the official record of a meeting. The secretary or stenographer writes who attended, what was discussed, what was decided, and who will do what. Minutes are not a word-for-word transcript unless required.',
    detailed: 'Types of minutes. Verbatim minutes record everything said (used for some legislative or formal hearings). Discussion (narrative) minutes summarize the discussion and decisions. Action minutes record only decisions and action items.\n\nStandard contents: name of the organization; type of meeting (regular, special); date, time and venue; presiding officer; attendance (present, absent, guests) and quorum; call to order; approval of the agenda and of the previous minutes; matters arising; reports; old business; new business; motions (exact wording, who moved, who seconded, and the result — carried or lost, with votes if required); announcements; adjournment time; signatures of the secretary and, often, the presiding officer.\n\nParliamentary procedure. Many organizations follow Robert\'s Rules of Order: a member makes a motion, another seconds it, the chair states it, members discuss, the chair calls the vote, and announces the result.\n\nDuring the meeting: prepare an attendance sheet and agenda template in advance; record motions word for word; note action items with responsible person and deadline; ask the chair to restate a motion if unclear.\n\nAfter: transcribe within 24–48 hours while memory is fresh, use past tense and neutral language, have the chair review the draft, and distribute. Minutes become official after approval at the next meeting.',
    visuals: ['minutes-layout'],
    keyPoints: ['Types: verbatim, discussion, action minutes.', 'Record attendance, quorum, motions and decisions.', 'Motions: exact wording, mover, seconder, result.', 'Use past tense and neutral language.', 'Minutes are approved at the next meeting.'],
    examples: ['"Ms. Dela Cruz moved that the office purchase two document scanners. Mr. Tan seconded the motion. The motion was carried unanimously."'],
    exercises: [
      { q: 'What four details must be recorded for every motion?', a: 'Exact wording, mover, seconder, and result (carried or lost).' },
      { q: 'What is a quorum?', a: 'The minimum number of members required to conduct official business.' },
      { q: 'Which type of minutes records only decisions and tasks?', a: 'Action minutes.' },
    ],
    dictation: { title: 'Board Meeting Excerpt', wpm: 80, text: 'The meeting was called to order at two o\'clock in the afternoon by the president, Dr. Santos. The secretary confirmed that a quorum was present. The minutes of the previous meeting were approved as read. Ms. Lopez moved that the association hold its annual seminar on November twelve. Mr. Diaz seconded the motion. After a short discussion, the motion was carried. There being no other business, the meeting was adjourned at three thirty.' },
    speedTest: { wpm: 80, text: 'Mr. Reyes moved that the committee approve the proposed budget for the seminar. The motion was seconded by Ms. Ong and was carried unanimously.' },
    glossary: [['Minutes', 'The official written record of a meeting.'], ['Quorum', 'The minimum number of members required to conduct official business.'], ['Motion', 'A formal proposal made by a member for the group to act on.'], ['Seconder', 'The member who supports a motion so it can be discussed.'], ['Action minutes', 'Minutes that record only decisions and action items.'], ['Robert\'s Rules of Order', 'A widely used manual of parliamentary procedure.'], ['Adjournment', 'The formal ending of a meeting.'], ['Presiding officer', 'The person who chairs a meeting.']],
    quiz: [
      { q: 'Minutes become official when they are…', choices: ['approved at the next meeting', 'typed', 'emailed', 'signed by any member'], answer: 'approved at the next meeting', why: 'The members confirm the accuracy of the record at the following meeting.' },
    ],
    enumeration: { prompt: 'Enumerate the three types of minutes.', answers: ['Verbatim minutes', 'Discussion minutes', 'Action minutes'] },
    practical: { task: 'Prepare the minutes of a 15-minute class meeting.', checklist: ['Heading with organization, date, time, venue', 'Attendance and quorum', 'Motions recorded with mover, seconder and result', 'Action items with responsible persons', 'Adjournment time and signature lines'] },
  },
  {
    id: 'court', no: 19, title: 'Court Reporting Fundamentals', system: 'general', level: 'advanced',
    beginner: 'A court stenographer records every word said in a hearing — the judge, the lawyers and the witnesses — and produces an official transcript. Accuracy and neutrality are essential because the transcript can decide a case on appeal.',
    detailed: 'Role. The court stenographer (court reporter) creates the verbatim record of proceedings. In the Philippines this record is commonly called the Transcript of Stenographic Notes (TSN). The stenographer must be impartial and must never alter testimony.\n\nMethods. Pen shorthand (Gregg or Pitman), machine shorthand (stenotype with computer-aided transcription and realtime output), and voice writing (repeating speech into a mask microphone for speech recognition) are all used in court reporting around the world.\n\nTranscript format (typical elements). Caption: court, branch, case title and number; date and nature of the hearing; appearances of counsel; speaker identification in capitals (COURT:, ATTY. SANTOS:, WITNESS:); question and answer format (Q: and A:) during examination; parenthetical notes for non-verbal events, such as "(Witness pointing to the accused)" or "(Short recess)"; certification by the stenographer that the transcript is true and correct; page and line numbering where required.\n\nChallenges: overlapping speakers, accents and unclear speech, technical and Latin terms, numbers and spellings of names, and long hours. Techniques: prepare word lists before the hearing (names of parties, places, technical terms), ask the court to have exhibits and spellings stated on the record, and mark questionable portions for verification with the audio record if available.\n\nEthics: impartiality, confidentiality, accuracy, punctuality in delivering transcripts and proper custody of notes.',
    visuals: ['tsn-layout'],
    keyPoints: ['Court stenographers create the verbatim record (TSN in the Philippines).', 'Methods: pen, machine (stenotype + CAT), voice writing.', 'Transcript: caption, appearances, speaker IDs, Q and A, parentheticals, certification.', 'Prepare word lists; verify spellings on the record.', 'Impartiality and accuracy are mandatory.'],
    examples: ['Q: Where were you on June 5, 2024? A: At home, sir. (Witness wiping tears)'],
    exercises: [
      { q: 'What is the TSN?', a: 'The Transcript of Stenographic Notes, the official verbatim record of court proceedings in the Philippines.' },
      { q: 'How are questions and answers labeled during witness examination?', a: 'With "Q:" for questions and "A:" for answers.' },
      { q: 'What is a parenthetical in a transcript?', a: 'A note in parentheses describing non-verbal events, e.g., (Witness nodding).' },
    ],
    dictation: { title: 'Direct Examination', wpm: 90, text: 'Q: Please state your name and occupation for the record. A: Maria Elena Cruz, accountant. Q: Where are you employed? A: At the main office of the company in Makati City. Q: What were your duties in March of last year? A: I prepared the monthly financial reports and checked the vouchers. Q: Did you notice anything unusual? A: Yes, sir. Some vouchers had no supporting receipts.' },
    speedTest: { wpm: 100, text: 'Q: Do you recognize the document marked as Exhibit A? A: Yes, sir, that is the voucher I received on March ten. Q: Whose signature appears on it? A: The signature of the treasurer.' },
    glossary: [['Court stenographer', 'The officer who creates the verbatim record of court proceedings.'], ['Transcript of Stenographic Notes', 'The official typed record of court proceedings in the Philippines, commonly called the TSN.'], ['Caption', 'The heading of a transcript naming the court, case title and number.'], ['Appearances', 'The section listing the lawyers present and whom they represent.'], ['Parenthetical', 'A note in parentheses describing a non-verbal event in a transcript.'], ['Realtime reporting', 'Instant translation of machine shorthand into text during proceedings.'], ['Voice writing', 'Court reporting method of repeating speech into a masked microphone for speech recognition.'], ['Exhibit', 'A document or object formally presented as evidence.']],
    quiz: [
      { q: 'A court stenographer must never…', choices: ['alter testimony', 'ask for spellings', 'use a stenotype machine', 'prepare word lists'], answer: 'alter testimony', why: 'The record must be faithful and impartial.' },
    ],
    enumeration: { prompt: 'Give three methods of court reporting.', answers: ['Pen shorthand', 'Machine shorthand', 'Voice writing'] },
    essay: { prompt: 'Why must a court stenographer be impartial and accurate? Discuss the possible consequences of an inaccurate transcript.', keywords: ['impartial', 'verbatim', 'appeal', 'justice', 'accuracy'] },
  },
  {
    id: 'documentation', no: 20, title: 'Professional Documentation', system: 'general', level: 'advanced',
    beginner: 'Professional documentation means producing, checking, filing and protecting the documents that come from your stenographic work — so that anyone can find them later and trust that they are correct.',
    detailed: 'Quality. Every document should be accurate, complete, consistently formatted, dated and properly identified (titles, reference numbers, version numbers).\n\nVersion control. Mark drafts clearly (DRAFT, v1, v2), record who changed what, and keep the final approved version distinct. Use file names like 2026-06-14_Minutes_FacultyMeeting_FINAL.pdf.\n\nCustody and confidentiality. Shorthand notebooks, audio recordings and transcripts may contain confidential information. Store them securely, limit access, and follow the retention schedule for how long notes must be kept before secure disposal.\n\nCertification and signatures. Some transcripts require certification by the stenographer. Minutes need the secretary\'s signature and approval. Electronic signatures are recognized under the Electronic Commerce Act (RA 8792), subject to the organization\'s policies.\n\nTemplates and standard operating procedures (SOPs) ensure consistency across the office.\n\nProfessional ethics. Never alter a record after it is final except through a documented correction process; disclose errors promptly; protect personal data under the Data Privacy Act.',
    visuals: [],
    keyPoints: ['Accurate, complete, consistent, identified documents.', 'Clear version control and naming.', 'Secure custody of notes, audio and transcripts.', 'Follow retention schedules and secure disposal.', 'Documented corrections only; protect personal data.'],
    examples: ['A transcript correction log listing page, line, original text, corrected text, date and approving officer.'],
    exercises: [
      { q: 'Give a good file name for final minutes of a June 14, 2026 faculty meeting.', a: '2026-06-14_Minutes_FacultyMeeting_FINAL.pdf (or similar consistent pattern).' },
      { q: 'How should errors in a finalized record be handled?', a: 'Through a documented correction process, not by silent changes.' },
      { q: 'Which law recognizes electronic signatures in the Philippines?', a: 'The Electronic Commerce Act (RA 8792).' },
    ],
    dictation: { title: 'Records Policy', wpm: 80, text: 'All shorthand notebooks and audio recordings shall be kept in a locked cabinet in the records room. Transcripts shall be saved in the shared drive using the approved file naming format. Drafts must be clearly labeled, and only the records officer may release copies to persons outside the office.' },
    speedTest: { wpm: 80, text: 'Every final document must carry a date, a reference number and the approved file name, and it must be stored in the proper folder.' },
    glossary: [['Version control', 'Tracking changes so that drafts and final versions are clearly identified.'], ['Chain of custody', 'The documented control of records from creation to disposal.'], ['Correction log', 'A record of changes made to a finalized document and who approved them.'], ['Certification', 'A signed statement that a transcript is true and correct.'], ['Standard operating procedure', 'Written instructions describing how a routine task is done.']],
    quiz: [
      { q: 'The best way to show the approved final version of minutes is to…', choices: ['label and file it with a consistent FINAL name', 'keep it only in email', 'overwrite earlier drafts without labels', 'print it once'], answer: 'label and file it with a consistent FINAL name', why: 'Clear naming and filing prevents use of outdated drafts.' },
    ],
  },
]

export const lessonById = (id: string) => STENO_LESSONS.find((l) => l.id === id)
