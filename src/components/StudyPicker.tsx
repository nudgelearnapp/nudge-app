'use client'

import { CLASS_LABEL, SUBJECT_LABEL, type ClassNo, type Subject, type UiLang } from '@/lib/study'

// Classes and subjects Nudge offers. Add new ones here and they appear in the dropdowns.
const CLASSES: ClassNo[] = [10, 9]
const SUBJECTS: Subject[] = ['science', 'english']

const LABEL = {
  cls: { as: 'শ্ৰেণী', hi: 'कक्षा', en: 'Class' },
  subject: { as: 'বিষয়', hi: 'विषय', en: 'Subject' },
}

// Two compact dropdowns in the green header: Class and Subject.
// The medium (Assamese / English book) follows the language chosen at the top.
export default function StudyPicker({
  cls,
  subject,
  lang,
  onChange,
}: {
  cls: ClassNo
  subject: Subject
  lang: UiLang
  onChange: (cls: ClassNo, subject: Subject) => void
}) {
  const box =
    'w-full appearance-none rounded-lg bg-green-800/60 text-white text-xs font-medium pl-2.5 pr-7 py-1.5 border border-green-500/40 focus:outline-none focus:border-yellow-300'
  const arrow = 'pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-green-200 text-[10px]'
  return (
    <div className="mt-2 flex gap-2">
      <label className="relative flex-1 min-w-0">
        <span className="sr-only">{LABEL.cls[lang]}</span>
        <select
          value={cls}
          onChange={(e) => onChange(Number(e.target.value) as ClassNo, subject)}
          className={box}
          aria-label={LABEL.cls[lang]}
        >
          {CLASSES.map((c) => (
            <option key={c} value={c} className="text-gray-900">
              {CLASS_LABEL[c][lang]}
            </option>
          ))}
        </select>
        <span className={arrow}>▼</span>
      </label>
      <label className="relative flex-1 min-w-0">
        <span className="sr-only">{LABEL.subject[lang]}</span>
        <select
          value={subject}
          onChange={(e) => onChange(cls, e.target.value as Subject)}
          className={box}
          aria-label={LABEL.subject[lang]}
        >
          {SUBJECTS.map((s) => (
            <option key={s} value={s} className="text-gray-900">
              {SUBJECT_LABEL[s][lang]}
            </option>
          ))}
        </select>
        <span className={arrow}>▼</span>
      </label>
    </div>
  )
}
