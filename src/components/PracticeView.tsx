'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { canAsk, recordAsk, checkTesterLink, LIMIT_MSG } from '@/lib/usage'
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
  // 'nudge' = answer key prepared by Nudge (being checked by teachers), not printed in the book
  answerSource?: 'book' | 'nudge'
  context?: string
  figure?: string
  // the instruction printed above a group of questions (e.g. 'Answer in 30-40 words')
  instr?: string
  needsFigure?: boolean
  // Stored model answers (checked in advance) — shown instantly, free, no AI call
  explain?: { as?: string; en?: string; hi?: string }
}

const T = {
  title: { as: 'অনুশীলন', en: 'Practice' },
  ask: { as: '💬 Nudge ক সোধা', en: '💬 Ask Nudge' },
  pastPapers: { as: '📝 পুৰণি প্ৰশ্নকাকত', en: '📝 Past Papers' },
  bookQs: { as: '📘 কিতাপৰ প্ৰশ্ন', en: '📘 Book Questions' },
  correct: { as: '✅ শুদ্ধ!', en: '✅ Correct!' },
  wrong: { as: '❌ শুদ্ধ নহয়। শুদ্ধ উত্তৰ', en: '❌ Not quite. The correct answer is' },
  fromBook: { as: '(কিতাপৰ উত্তৰমালা অনুসৰি)', en: '(from the textbook answer key)' },
  fromNudge: { as: '(Nudge-ৰ উত্তৰ-চাবি অনুসৰি)', en: "(from Nudge's answer key)" },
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
  thinking: { as: 'Nudge এ ভাবি আছে...', en: 'Nudge is thinking...' },
  loading: { as: 'ল’ড হৈ আছে...', en: 'Loading...' },
  none: { as: 'এই বাছনিত কোনো প্ৰশ্ন নাই', en: 'No questions for this selection' },
  passage: { as: '📖 পাঠ্যাংশ / নিৰ্দেশনা', en: '📖 Passage / instructions' },
  sample: { as: 'নমুনা: এতিয়ালৈ কেইটামান প্ৰশ্নহে যোগ কৰা হৈছে', en: 'Sample: only a few questions added so far' },
  error: { as: 'কিবা ভুল হ’ল। আকৌ চেষ্টা কৰা।', en: 'Something went wrong. Please try again.' },
  bookSoon: {
    as: 'এই কিতাপৰ অনুশীলনীৰ প্ৰশ্নবোৰ সোনকালে যোগ কৰা হ’ব। তেতিয়ালৈকে “Nudge ক সোধা” ত যিকোনো প্ৰশ্ন সুধিব পাৰা — Nudge এ এই কিতাপখনৰ পৰাই উত্তৰ দিব।',
    en: 'Exercise questions for this book are coming soon. Meanwhile, ask anything in “Ask Nudge” — it answers from this book.',
  },
  noPapers9: {
    as: 'নৱম শ্ৰেণীৰ বৰ্ড পৰীক্ষা নাই, সেয়েহে পুৰণি প্ৰশ্নকাকত নাই। “কিতাপৰ প্ৰশ্ন” বা “Nudge ক সোধা” ব্যৱহাৰ কৰা।',
    en: 'Class 9 has no board exam, so there are no past papers. Use “Book Questions” or “Ask Nudge”.',
  },
}

// Papers mark underlined words as _word_; show them underlined
function Rich({ text }: { text: string }) {
  const parts = text.split(/_([^_\n]{1,60})_/g)
  return <>{parts.map((t, i) => (i % 2 ? <u key={i}>{t}</u> : t))}</>
}

async function askNudge(prompt: string, lang: string, cls: ClassNo, subject: Subject): Promise<string> {
  const formData = new FormData()
  formData.append('question', prompt)
  formData.append('language', lang)
  formData.append('cls', String(cls))
  formData.append('subject', subject)
  formData.append('history', '[]')
  const res = await fetch('/api/ask', { method: 'POST', body: formData })
  const json = await res.json()
  if (!json.answer) throw new Error(json.error || 'No answer')
  return json.answer as string
}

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
  const [written, setWritten] = useState('')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [showContext, setShowContext] = useState(false)

  const isMcq = !!q.options?.length
  const isBook = q.source === 'book'
  const subjectEn = SUBJECT_LABEL[subject].en
  const header = isBook
    ? `Class ${cls} ${subjectEn} textbook, ${subject === 'english' ? `lesson "${chapterLabel(cls, subject, q.chapter, 'en')}"` : `Chapter ${q.chapter}`}, exercise question ${q.no}`
    : `HSLC ${subjectEn} ${q.year}, Question ${q.no}${q.alt ? ' (the "Or" alternative)' : ''}${q.marks ? ` (${q.marks} ${q.marks === 1 ? 'mark' : 'marks'})` : ''}`
  const marksText = q.marks ? ` ${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}` : ' marks'
  const fullQuestion =
    (q.context ? `Passage / instructions:\n${q.context}\n\n` : '') +
    (q.figure ? '[The question refers to a picture or chart printed in the paper.]\n' : '') +
    (q.needsFigure ? '[The question refers to a figure or table printed in the textbook.]\n' : '') +
    (q.instr ? `${q.instr}\n` : '') +
    (q.en || q.as || '') +
    (isMcq ? '\n' + q.options!.map((o) => `(${o.label}) ${o.en || o.as}`).join('\n') : '') +
    (q.keyAnswer ? `\n\n[Textbook answer key: ${q.keyAnswer}]` : '')

  const run = async (prompt: string) => {
    if (!canAsk()) return setReply(LIMIT_MSG[lang])
    setBusy(true)
    setReply('')
    try {
      setReply(await askNudge(prompt, replyLang, cls, subject))
      recordAsk()
    } catch {
      setReply(T.error[lang])
    }
    setBusy(false)
  }

  const optText = (o: Option) => o[lang] || o.en || o.as || ''

  const check = () => {
    if (isMcq) {
      if (!picked) return setReply(T.pickFirst[lang])
      const o = q.options!.find((x) => x.label === picked)!
      if (q.answer) {
        const right = q.options!.find((x) => x.label === q.answer)
        const src = q.answerSource === 'nudge' ? T.fromNudge[lang] : T.fromBook[lang]
        const why = q.explain?.[replyLang] || (subject === 'english' ? q.explain?.en : undefined)
        return setReply(
          (picked === q.answer
            ? `${T.correct[lang]} ${src}`
            : `${T.wrong[lang]} (${q.answer}) ${right ? optText(right) : ''} ${src}`) + (why ? `\n\n${why}` : '')
        )
      }
      run(
        `${header}\n${fullQuestion}\n\nThe student chose option (${picked}) ${o.en || o.as}. ` +
          `Say clearly whether this is correct. If it is wrong, give the correct option. ` +
          `Then explain why in 2 to 4 short sentences, based on the textbook.`
      )
    } else {
      if (!written.trim()) return
      run(
        `${header}\n${fullQuestion}\n\nThe student's answer:\n"""${written.trim()}"""\n\n` +
          `Check this answer like a fair HSLC examiner. If a textbook answer key is given above, treat it as correct unless it is clearly a misprint.${q.marks ? ` Give a score out of ${q.marks}.` : ''} ` +
          `Say what is correct, what is missing or wrong, and what to add to get full marks. Be encouraging. ` +
          `Do not just give the whole model answer unless the student's answer is mostly wrong.`
      )
    }
  }

  const explain = () => {
    // English is taught in English, so the stored English explanation serves every reply language
    const stored = q.explain?.[replyLang] || (subject === 'english' ? q.explain?.en : undefined)
    if (stored) {
      setReply(stored)
      return
    }
    run(
      `${header}\n${fullQuestion}\n\nExplain how to answer this question to score full${marksText}. ` +
        `Give the correct answer${isMcq ? ' option' : ''}${q.answer ? ` (the textbook answer key says (${q.answer}))` : ''} and a short explanation based on the textbook.`
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
        <span className="font-semibold text-green-700">
          {isBook ? `${T.question[lang]} ${q.no}` : `${q.year} · Q${q.no}${q.alt ? ` · ${T.or[lang]}` : ''}`}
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
      {q.figure && <img src={`/${q.figure}`} alt="" className="mb-2 w-full rounded-lg border border-gray-100" />}

      {q.instr && <p className="text-[11px] text-gray-500 italic mb-1">{q.instr}</p>}
      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
        <Rich text={q[lang] || q.en || q.as || ''} />
      </p>
      {/* Assamese text comes from a scanned book: for questions with numbers, also show the English wording */}
      {lang === 'as' && q.as && q.en && isBook && cls === 9 && /\d/.test(q.en) && (
        <p className="mt-1 text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">English: {q.en}</p>
      )}

      {isMcq ? (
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
      ) : (
        <textarea
          value={written}
          onChange={(e) => setWritten(e.target.value)}
          placeholder={T.writeHere[lang]}
          rows={4}
          className="mt-3 w-full resize-y rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-green-400"
        />
      )}

      <div className="mt-3 flex gap-2">
        <button
          onClick={check}
          disabled={busy}
          className="flex-1 bg-green-600 text-white text-sm rounded-xl py-2 hover:bg-green-700 disabled:opacity-40"
        >
          {T.check[lang]}
        </button>
        <button
          onClick={explain}
          disabled={busy}
          className="flex-1 border border-green-600 text-green-700 text-sm rounded-xl py-2 hover:bg-green-50 disabled:opacity-40"
        >
          {T.explain[lang]}
        </button>
      </div>

      {(busy || reply) && (
        <div className="mt-3 rounded-xl bg-green-50 border border-green-100 px-3 py-2 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
          {busy ? T.thinking[lang] : reply}
        </div>
      )}
    </div>
  )
}

export default function PracticeView({ mode }: { mode: 'book' | 'papers' }) {
  const isBook = mode === 'book'
  const [lang, setLangState] = useState<Lang>('as')
  // Hindi users see the English questions, but Nudge's explanations come in Hindi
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
      (b.year ?? 0) - (a.year ?? 0) || (isBook ? (a.chapter ?? 0) - (b.chapter ?? 0) : 0) || a.no - b.no || (a.alt ?? 0) - (b.alt ?? 0)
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
  const isSample = !isBook && cls === 10 && subject === 'science'

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto">
      <div className="bg-green-700 text-white p-4 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Nudge 📚</h1>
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
