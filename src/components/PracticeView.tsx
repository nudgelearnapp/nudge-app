'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { checkTesterLink } from '@/lib/usage'
import {
  loadStudy,
  saveStudy,
  chapterNames,
  chapterLabel,
  loadBookQuestions,
  loadPaperQuestions,
  SUBJECT_LABEL,
  CLASS_LABEL,
  type ClassNo,
  type Subject,
} from '@/lib/study'
import StudyPicker from '@/components/StudyPicker'

type Lang = 'as' | 'en'
type Option = { label: string; en?: string; as?: string }
type Question = {
  id: string
  source: string
  year?: number
  no: number
  // sub-question label inside a grouped question, e.g. '1(a)' or '3(iv)'
  part?: string
  sub?: number
  alt?: number
  section?: string
  marks?: number
  chapter?: number
  page?: number
  answer?: string
  en?: string
  as?: string
  options?: Option[]
  keyAnswer?: string
  // 'nudge' = answer key prepared by Naidge (being checked by teachers), not printed in the book
  answerSource?: 'book' | 'nudge'
  context?: string
  figure?: string
  // the instruction printed above a group of questions (e.g. 'Answer in 30-40 words')
  instr?: string
  needsFigure?: boolean
  // where the answer is in the textbook (found once with the built-in search and stored)
  ref?: { as?: string; en?: string; pages?: string }
  // Stored model answers (checked in advance) — shown instantly, free, no AI call
  explain?: { as?: string; en?: string; hi?: string }
}

const T = {
  title: { as: 'অনুশীলন', en: 'Practice' },
  ask: { as: '💬 Naidge ক সোধা', en: '💬 Ask Naidge' },
  pastPapers: { as: '📝 পুৰণি প্ৰশ্নকাকত', en: '📝 Past Papers' },
  bookQs: { as: '📘 কিতাপৰ প্ৰশ্ন', en: '📘 Book Questions' },
  correct: { as: '✅ শুদ্ধ!', en: '✅ Correct!' },
  wrong: { as: '❌ শুদ্ধ নহয়। শুদ্ধ উত্তৰ', en: '❌ Not quite. The correct answer is' },
  fromBook: { as: '(কিতাপৰ উত্তৰমালা অনুসৰি)', en: '(from the textbook answer key)' },
  fromNaidge: { as: '(Naidge-ৰ উত্তৰ-চাবি অনুসৰি)', en: "(from Naidge's answer key)" },
  fromText: { as: '📖 কিতাপত:', en: '📖 In the textbook:' },
  showAnswer: { as: 'উত্তৰ চোৱা', en: 'Show answer' },
  keyLabel: { as: 'কিতাপৰ উত্তৰ:', en: 'Textbook answer:' },
  answerSoon: { as: 'এই প্ৰশ্নৰ উত্তৰ সোনকালে যোগ কৰা হ’ব। তেতিয়ালৈকে “Naidge ক সোধা” ত সুধিব পাৰা।', en: 'The answer to this question is coming soon. Meanwhile you can ask in “Ask Naidge”.' },
  keySoon: { as: 'এই প্ৰশ্নৰ উত্তৰ-চাবি সোনকালে যোগ কৰা হ’ব।', en: 'The answer key for this question is coming soon.' },
  question: { as: 'প্ৰশ্ন', en: 'Q' },
  or: { as: 'অথবা', en: 'Or' },
  page: { as: 'পৃষ্ঠা', en: 'p.' },
  allYears: { as: 'সকলো বছৰ', en: 'All years' },
  allChapters: { as: 'সকলো অধ্যায়', en: 'All chapters' },
  allLessons: { as: 'সকলো পাঠ', en: 'All lessons' },
  section: { as: 'শাখা', en: 'Section' },
  mcq: { as: 'MCQ', en: 'MCQ' },
  marks: { as: 'নম্বৰ', en: 'marks' },
  check: { as: 'উত্তৰ পৰীক্ষা কৰা', en: 'Check my answer' },
  explain: { as: 'বুজাই দিয়া', en: 'Explain' },
  writeHere: { as: 'তোমাৰ উত্তৰ ইয়াত লিখা...', en: 'Write your answer here...' },
  pickFirst: { as: 'প্ৰথমে এটা বিকল্প বাছি লোৱা', en: 'Pick an option first' },
  thinking: { as: 'Naidge এ ভাবি আছে...', en: 'Naidge is thinking...' },
  loading: { as: 'ল’ড হৈ আছে...', en: 'Loading...' },
  none: { as: 'এই বাছনিত কোনো প্ৰশ্ন নাই', en: 'No questions for this selection' },
  passage: { as: '📖 পাঠ্যাংশ / নিৰ্দেশনা', en: '📖 Passage / instructions' },
  sample: { as: 'নমুনা: এতিয়ালৈ কেইটামান প্ৰশ্নহে যোগ কৰা হৈছে', en: 'Sample: only a few questions added so far' },
  error: { as: 'কিবা ভুল হ’ল। আকৌ চেষ্টা কৰা।', en: 'Something went wrong. Please try again.' },
  bookSoon: {
    as: 'এই কিতাপৰ অনুশীলনীৰ প্ৰশ্নবোৰ সোনকালে যোগ কৰা হ’ব। তেতিয়ালৈকে “Naidge ক সোধা” ত যিকোনো প্ৰশ্ন সুধিব পাৰা — Naidge এ এই কিতাপখনৰ পৰাই উত্তৰ দিব।',
    en: 'Exercise questions for this book are coming soon. Meanwhile, ask anything in “Ask Naidge” — it answers from this book.',
  },
  noPapers9: {
    as: 'নৱম শ্ৰেণীৰ বৰ্ড পৰীক্ষা নাই, সেয়েহে পুৰণি প্ৰশ্নকাকত নাই। “কিতাপৰ প্ৰশ্ন” বা “Naidge ক সোধা” ব্যৱহাৰ কৰা।',
    en: 'Class 9 has no board exam, so there are no past papers. Use “Book Questions” or “Ask Naidge”.',
  },
}

// Papers mark underlined words as _word_; show them underlined
function Rich({ text }: { text: string }) {
  const parts = text.split(/_([^_\n]{1,60})_/g)
  return <>{parts.map((t, i) => (i % 2 ? <u key={i}>{t}</u> : t))}</>
}

// Book Questions and Past Papers never call AI: answers and MCQ keys are stored with the questions,
// so these tabs stay free for students and cost nothing to run.
function QuestionCard({
  q,
  lang,
  replyLang,
  cls,
  subject,
}: {
  q: Question
  lang: Lang
  replyLang: 'as' | 'en' | 'hi'
  cls: ClassNo
  subject: Subject
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [showContext, setShowContext] = useState(false)

  const isMcq = !!q.options?.length
  const isBook = q.source === 'book'
  const optText = (o: Option) => o[lang] || o.en || o.as || ''
  // stored explanation in the reader's language, else whichever language we have
  const stored = q.explain?.[replyLang] || q.explain?.[lang] || q.explain?.en || q.explain?.as
  const refHeading = (lang === 'as' ? q.ref?.as : q.ref?.en) || q.ref?.en || q.ref?.as
  const refLine =
    q.chapter && (isBook || q.chapter < 90)
      ? `${T.fromText[lang]} ${chapterLabel(cls, subject, q.chapter, lang)}${refHeading ? ` · ${refHeading}` : ''}${q.ref?.pages ? ` · ${T.page[lang]} ${q.ref.pages}` : ''}`
      : ''

  const check = () => {
    if (!picked) return setReply(T.pickFirst[lang])
    if (!q.answer) return setReply(T.keySoon[lang])
    const right = q.options!.find((x) => x.label === q.answer)
    const src = q.answerSource === 'nudge' ? T.fromNaidge[lang] : T.fromBook[lang]
    setReply(
      (picked === q.answer ? `${T.correct[lang]} ${src}` : `${T.wrong[lang]} (${q.answer}) ${right ? optText(right) : ''} ${src}`) +
        (stored ? `\n\n${stored}` : '')
    )
  }

  const explain = () => setReply(stored || (q.keyAnswer ? `${T.keyLabel[lang]} ${q.keyAnswer}` : T.answerSoon[lang]))

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
        <span className="font-semibold text-green-700">
          {isBook ? `${T.question[lang]} ${q.no}` : `${q.year} · Q${q.no}${q.part ? `(${q.part})` : ''}${q.alt ? ` · ${T.or[lang]}` : ''}`}
        </span>
        {isBook ? q.page && <span>{T.page[lang]} {q.page}</span> : q.marks ? <span>{q.marks} {T.marks[lang]}</span> : null}
      </div>
      {q.chapter && !isBook && <p className="text-[11px] text-gray-400 mb-1">{chapterLabel(cls, subject, q.chapter, lang)}</p>}

      {q.context && (
        <div className="mb-2">
          <button onClick={() => setShowContext(!showContext)} className="text-xs text-green-700 underline">
            {T.passage[lang]} {showContext ? '▲' : '▼'}
          </button>
          {showContext && (
            <p className="mt-1 text-xs text-gray-700 bg-gray-50 rounded-lg p-2 whitespace-pre-wrap leading-relaxed">
              <Rich text={q.context} />
            </p>
          )}
        </div>
      )}
      {q.figure && <img src={`/${q.figure}`} alt="" className="mb-2 w-full max-h-72 object-contain rounded-lg border border-gray-100 bg-white" />}

      {q.instr && <p className="text-[11px] text-gray-500 italic mb-1">{q.instr}</p>}
      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
        <Rich text={q[lang] || q.en || q.as || ''} />
      </p>
      {/* Assamese text comes from a scanned book: for questions with numbers, also show the English wording */}
      {lang === 'as' && q.as && q.en && isBook && cls === 9 && /\d/.test(q.en) && (
        <p className="mt-1 text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">English: {q.en}</p>
      )}

      {isMcq && (
        <div className="mt-3 space-y-2">
          {q.options!.map((o) => (
            <button
              key={o.label}
              onClick={() => setPicked(o.label)}
              className={`w-full text-left text-sm rounded-xl border px-3 py-2 transition-colors ${
                picked === o.label ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <span className="font-semibold mr-2">({o.label})</span>
              {optText(o)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        {isMcq && (
          <button onClick={check} className="flex-1 bg-green-600 text-white text-sm rounded-xl py-2 hover:bg-green-700">
            {T.check[lang]}
          </button>
        )}
        <button
          onClick={explain}
          className={`flex-1 text-sm rounded-xl py-2 ${
            isMcq ? 'border border-green-600 text-green-700 hover:bg-green-50' : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          {isMcq ? T.explain[lang] : T.showAnswer[lang]}
        </button>
      </div>

      {reply && (
        <div className="mt-3 rounded-xl bg-green-50 border border-green-100 px-3 py-2 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
          {reply}
          {refLine && <p className="mt-2 pt-2 border-t border-green-100 text-[11px] text-gray-500">{refLine}</p>}
        </div>
      )}
    </div>
  )
}

export default function PracticeView({ mode }: { mode: 'book' | 'papers' }) {
  const isBook = mode === 'book'
  const [lang, setLangState] = useState<Lang>('as')
  // Hindi users see the English questions, but Naidge's explanations come in Hindi
  const [replyLang, setReplyLang] = useState<'as' | 'en' | 'hi'>('as')
  const [cls, setCls] = useState<ClassNo>(10)
  const [subject, setSubject] = useState<Subject>('science')
  const [all, setAll] = useState<Question[] | null>(null)
  const [loading, setLoading] = useState(true)

  const setLang = (l: Lang) => {
    setLangState(l)
    setReplyLang(l)
    try {
      localStorage.setItem('nudge_lang', l)
    } catch {}
  }
  useEffect(() => {
    checkTesterLink()
    const st = loadStudy()
    setCls(st.cls)
    setSubject(st.subject)
    try {
      const saved = localStorage.getItem('nudge_lang')
      if (saved === 'as' || saved === 'en') {
        setLangState(saved)
        setReplyLang(saved)
      }
      if (saved === 'hi') {
        setLangState('en')
        setReplyLang('hi')
      }
    } catch {}
  }, [])

  // Load only the chosen class + subject's questions (keeps the app light)
  useEffect(() => {
    let live = true
    setLoading(true)
    ;(isBook ? loadBookQuestions(cls, subject) : loadPaperQuestions(cls, subject))
      .then((qs) => live && setAll((qs as Question[]) ?? null))
      .catch(() => live && setAll(null))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [isBook, cls, subject])

  const changeStudy = (c: ClassNo, s: Subject) => {
    setCls(c)
    setSubject(s)
    saveStudy(c, s)
    setChapter('all')
    setYear('all')
    setSection('A')
  }

  const ALL = useMemo(() => all ?? [], [all])
  const names = chapterNames(cls, subject)
  const [year, setYear] = useState<number | 'all'>('all')
  const [section, setSection] = useState<string>('A')
  const [chapter, setChapter] = useState<number | 'all'>('all')
  const years = useMemo(() => [...new Set(ALL.map((q) => q.year).filter((y): y is number => !!y))].sort((a, b) => b - a), [ALL])
  const sections = useMemo(
    () => [...new Set(ALL.filter((q) => year === 'all' || q.year === year).map((q) => q.section).filter((s): s is string => !!s))].sort(),
    [ALL, year]
  )
  const mcqSections = useMemo(
    () => new Set(sections.filter((s) => ALL.filter((q) => q.section === s && (year === 'all' || q.year === year)).every((q) => q.options?.length))),
    [ALL, sections, year]
  )
  const loaded = useMemo(() => new Set(ALL.map((q) => q.chapter).filter((c): c is number => !!c)), [ALL])
  const chapters = useMemo(
    // skill categories (90+: grammar, writing…) exist only in past papers, not in a textbook
    () => (isBook ? Object.keys(names).map(Number).filter((c) => c < 90) : [...loaded].filter((c) => names[c])).sort((a, b) => a - b),
    [isBook, loaded, names]
  )
  // Book mode starts on chapter 1; papers start with all chapters
  useEffect(() => {
    if (isBook && all) setChapter((c) => (c === 'all' ? chapters[0] ?? 'all' : c))
  }, [isBook, all, chapters])
  useEffect(() => {
    if (!isBook && sections.length && !sections.includes(section)) setSection(sections[0])
  }, [isBook, sections, section])
  // Papers open on the newest year (the full list of all years is long on a phone)
  useEffect(() => {
    if (!isBook && all && years.length) setYear((y) => (y === 'all' ? years[0] : y))
  }, [isBook, all, years])

  const list = ALL.filter(
    (q) =>
      (isBook || q.section === section) &&
      (isBook || year === 'all' || q.year === year) &&
      (chapter === 'all' || q.chapter === chapter)
  ).sort(
    (a, b) =>
      (b.year ?? 0) - (a.year ?? 0) || (isBook ? (a.chapter ?? 0) - (b.chapter ?? 0) : 0) || a.no - b.no || (a.sub ?? 0) - (b.sub ?? 0) || (a.alt ?? 0) - (b.alt ?? 0)
  )

  const tab = (href: string, label: string, active: boolean) =>
    active ? (
      <span className="px-3 py-1 rounded-full bg-white text-green-700 font-medium">{label}</span>
    ) : (
      <Link href={href} className="px-3 py-1 rounded-full bg-green-600 hover:bg-green-500">
        {label}
      </Link>
    )

  const emptyMsg = !isBook && cls === 9 ? T.noPapers9[lang] : T.bookSoon[lang]
  const isSample = false // all Science papers 2018–2025 are now loaded

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto">
      <div className="bg-green-700 text-white p-4 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Naidge 📚</h1>
            <p className="text-green-200 text-xs">
              {T.title[lang]} · {CLASS_LABEL[cls][lang]} {SUBJECT_LABEL[subject][lang]}
            </p>
          </div>
          <div className="flex gap-1">
            {(['as', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded text-xs font-medium ${
                  lang === l ? 'bg-white text-green-700' : 'bg-green-600 text-white hover:bg-green-500'
                }`}
              >
                {l === 'as' ? 'অসমীয়া' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <StudyPicker cls={cls} subject={subject} lang={lang} onChange={changeStudy} />
        <div className="mt-2 flex gap-2 text-xs overflow-x-auto whitespace-nowrap">
          {tab('/', T.ask[lang], false)}
          {tab('/book', T.bookQs[lang], isBook)}
          {tab('/practice', T.pastPapers[lang], !isBook)}
        </div>
      </div>

      {all && ALL.length > 0 && (
        <div className="bg-white border-b border-gray-200 px-4 py-3 space-y-2">
          {!isBook && sections.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto">
              {sections.map((s) => (
                <button
                  key={s}
                  onClick={() => setSection(s)}
                  className={`flex-1 min-w-[56px] text-xs rounded-lg py-2 border whitespace-nowrap ${
                    section === s ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {T.section[lang]} {s}
                  {mcqSections.has(s) ? ` (${T.mcq[lang]})` : ''}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            {!isBook && (
              <select
                value={year}
                onChange={(e) => setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="flex-1 text-xs rounded-lg border border-gray-200 px-2 py-2 bg-white"
              >
                <option value="all">{T.allYears[lang]}</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    HSLC {y}
                  </option>
                ))}
              </select>
            )}
            <select
              value={chapter}
              onChange={(e) => setChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="flex-1 min-w-0 text-xs rounded-lg border border-gray-200 px-2 py-2 bg-white"
            >
              {!isBook && <option value="all">{subject === 'english' ? T.allLessons[lang] : T.allChapters[lang]}</option>}
              {chapters.map((c) => (
                <option key={c} value={c}>
                  {chapterLabel(cls, subject, c, lang)}
                  {isBook && !loaded.has(c) ? (lang === 'as' ? ' (সোনকালে)' : ' (coming soon)') : ''}
                </option>
              ))}
            </select>
          </div>
          {isSample && <p className="text-[11px] text-amber-600">{T.sample[lang]}</p>}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <p className="text-center text-sm text-gray-400 mt-8">{T.loading[lang]}</p>
        ) : !all || ALL.length === 0 ? (
          <p className="text-center text-sm text-gray-500 mt-8 px-6 leading-relaxed">{emptyMsg}</p>
        ) : list.length === 0 ? (
          <p className="text-center text-sm text-gray-400 mt-8 px-6">{T.none[lang]}</p>
        ) : (
          list.map((q) => <QuestionCard key={q.id} q={q} lang={lang} replyLang={replyLang} cls={cls} subject={subject} />)
        )}
      </div>
    </div>
  )
}
