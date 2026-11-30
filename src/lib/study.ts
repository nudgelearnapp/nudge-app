// Which class and subject the student is studying. Saved on the phone so all tabs agree.
export type ClassNo = 9 | 10
export type Subject = 'science' | 'english'
export type UiLang = 'as' | 'hi' | 'en'

const CLASS_KEY = 'nudge_class'
const SUBJECT_KEY = 'nudge_subject'

export function loadStudy(): { cls: ClassNo; subject: Subject } {
  try {
    const c = localStorage.getItem(CLASS_KEY)
    const s = localStorage.getItem(SUBJECT_KEY)
    return { cls: c === '9' ? 9 : 10, subject: s === 'english' ? 'english' : 'science' }
  } catch {
    return { cls: 10, subject: 'science' }
  }
}

export function saveStudy(cls: ClassNo, subject: Subject) {
  try {
    localStorage.setItem(CLASS_KEY, String(cls))
    localStorage.setItem(SUBJECT_KEY, subject)
  } catch {}
}

export const CLASS_LABEL: Record<ClassNo, Record<UiLang, string>> = {
  9: { as: 'নৱম শ্ৰেণী', hi: 'कक्षा 9', en: 'Class 9' },
  10: { as: 'দশম শ্ৰেণী', hi: 'कक्षा 10', en: 'Class 10' },
}

export const SUBJECT_LABEL: Record<Subject, Record<UiLang, string>> = {
  science: { as: 'বিজ্ঞান', hi: 'विज्ञान', en: 'Science' },
  english: { as: 'ইংৰাজী', hi: 'अंग्रेज़ी', en: 'English' },
}

type Names = Record<number, { as: string; en: string }>

const SCI10: Names = {
  1: { as: 'ৰাসায়নিক বিক্ৰিয়া আৰু সমীকৰণ', en: 'Chemical Reactions and Equations' },
  2: { as: 'এছিড, ক্ষাৰক আৰু লৱণ', en: 'Acids, Bases and Salts' },
  3: { as: 'ধাতু আৰু অধাতু', en: 'Metals and Non-metals' },
  4: { as: 'কাৰ্বন আৰু তাৰ যৌগ', en: 'Carbon and its Compounds' },
  5: { as: 'মৌলৰ পৰ্যাবৃত্ত শ্ৰেণীবিভাজন', en: 'Periodic Classification of Elements' },
  6: { as: 'জীৱন প্ৰক্ৰিয়া', en: 'Life Processes' },
  7: { as: 'নিয়ন্ত্ৰণ আৰু সমন্বয়', en: 'Control and Coordination' },
  8: { as: 'জীৱই কেনেকৈ বংশবিস্তাৰ কৰে?', en: 'How do Organisms Reproduce?' },
  9: { as: 'বংশগতি আৰু ক্ৰমবিকাশ', en: 'Heredity and Evolution' },
  10: { as: 'পোহৰ: প্ৰতিফলন আৰু প্ৰতিসৰণ', en: 'Light: Reflection and Refraction' },
  11: { as: 'মানুহৰ চকু আৰু বাৰেবৰণীয়া পৃথিৱী', en: 'The Human Eye and the Colourful World' },
  12: { as: 'বিদ্যুত', en: 'Electricity' },
  13: { as: 'বিদ্যুত-প্ৰবাহৰ চুম্বকীয় ক্ৰিয়া', en: 'Magnetic Effects of Electric Current' },
  14: { as: 'শক্তিৰ উৎসসমূহ', en: 'Sources of Energy' },
  15: { as: 'আমাৰ পৰিবেশ', en: 'Our Environment' },
  16: { as: 'প্ৰাকৃতিক সম্পদৰ ব্যৱস্থাপনা', en: 'Management of Natural Resources' },
}

const SCI9: Names = {
  1: { as: 'আমাৰ চাৰিওকাষৰ বস্তুবোৰ', en: 'Matter in Our Surroundings' },
  2: { as: 'আমাৰ চাৰিওকাষৰ পদাৰ্থবোৰ বিশুদ্ধনে?', en: 'Is Matter Around Us Pure?' },
  3: { as: 'অণু আৰু পৰমাণু', en: 'Atoms and Molecules' },
  4: { as: 'পৰমাণুৰ গঠন', en: 'Structure of the Atom' },
  5: { as: 'জীৱৰ মৌলিক একক', en: 'The Fundamental Unit of Life' },
  6: { as: 'কলা', en: 'Tissues' },
  7: { as: 'জীৱৰ বিচিত্ৰতা', en: 'Diversity in Living Organisms' },
  8: { as: 'গতি', en: 'Motion' },
  9: { as: 'বল আৰু গতি বিষয়ক সূত্ৰসমূহ', en: 'Force and Laws of Motion' },
  10: { as: 'মহাকৰ্ষণ', en: 'Gravitation' },
  11: { as: 'কাৰ্য আৰু শক্তি', en: 'Work and Energy' },
  12: { as: 'শব্দ', en: 'Sound' },
  13: { as: 'আমি অসুস্থ হওঁ কিয়?', en: 'Why Do We Fall Ill?' },
  14: { as: 'প্ৰাকৃতিক সম্পদ', en: 'Natural Resources' },
  15: { as: 'খাদ্য সম্পদৰ উৎকৰ্ষ সাধন', en: 'Improvement in Food Resources' },
}

// English lessons keep their English titles in every language
const same = (list: [number, string][]): Names => Object.fromEntries(list.map(([n, t]) => [n, { as: t, en: t }]))

const ENG10: Names = same([
  [1, 'A Letter to God'], [2, 'Dust of Snow'], [3, 'Fire and Ice'], [4, 'Nelson Mandela: Long Walk to Freedom'],
  [5, 'A Tiger in the Zoo'], [6, 'Two Stories about Flying'], [7, 'How to Tell Wild Animals'], [8, 'The Ball Poem'],
  [9, 'From the Diary of Anne Frank'], [10, 'Amanda!'], [11, 'The Hundred Dresses – I'], [12, 'The Hundred Dresses – II'],
  [13, 'Animals'], [14, 'Glimpses of India'], [15, 'The Trees'], [16, 'Mijbil the Otter'], [17, 'Fog'],
  [18, 'Madam Rides the Bus'], [19, 'The Tale of Custard the Dragon'], [20, 'The Sermon at Benares'],
  [21, 'For Anne Gregory'], [22, 'The Proposal'],
  [31, 'A Triumph of Surgery (Footprints)'], [32, "The Thief's Story (Footprints)"], [33, 'The Midnight Visitor (Footprints)'],
  [34, 'A Question of Trust (Footprints)'], [35, 'Footprints without Feet (Footprints)'], [36, 'The Making of a Scientist (Footprints)'],
  [37, 'The Necklace (Footprints)'], [38, 'Bholi (Footprints)'], [39, 'The Book That Saved the Earth (Footprints)'],
  [40, 'The Hack Driver (Footprints)'],
  [90, 'Grammar'], [91, 'Writing (letter, report, essay)'], [92, 'Reading (unseen passage)'], [93, 'Translation'],
])

const ENG9: Names = same([
  [1, 'The Fun They Had'], [2, 'The Sound of Music'], [3, 'The Little Girl'], [4, 'A Truly Beautiful Mind'],
  [5, 'The Snake and the Mirror'], [6, 'My Childhood'], [7, 'Packing'], [8, 'Reach for the Top'], [9, 'The Bond of Love'],
  [10, 'Kathmandu'], [11, 'If I Were You'], [12, 'A Visit to Kaziranga and Sivasagar'],
])

export function chapterNames(cls: ClassNo, subject: Subject): Names {
  if (subject === 'english') return cls === 9 ? ENG9 : ENG10
  return cls === 9 ? SCI9 : SCI10
}

export function chapterLabel(cls: ClassNo, subject: Subject, n: number | undefined, lang: 'as' | 'en'): string {
  const names = chapterNames(cls, subject)
  if (!n || !names[n]) return ''
  if (subject === 'english') return names[n].en
  return `${lang === 'as' ? 'অধ্যায়' : 'Ch'} ${n}: ${names[n][lang]}`
}

/** Practice data that exists for each class + subject (loaded only when chosen). */
export async function loadBookQuestions(cls: ClassNo, subject: Subject): Promise<unknown[] | null> {
  if (cls === 10 && subject === 'science') return (await import('@/data/book-questions.json')).default.questions
  if (cls === 10 && subject === 'english') return (await import('@/data/book-questions-10-english.json')).default.questions
  if (cls === 9 && subject === 'science') return (await import('@/data/book-questions-9-science.json')).default.questions
  if (cls === 9 && subject === 'english') return (await import('@/data/book-questions-9-english.json')).default.questions
  return null
}

export async function loadPaperQuestions(cls: ClassNo, subject: Subject): Promise<unknown[] | null> {
  if (cls !== 10) return null
  if (subject === 'science') return (await import('@/data/papers.json')).default.questions
  return (await import('@/data/papers-en10.json')).default.questions
}
