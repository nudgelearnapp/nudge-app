'use client'

import { CLASS_LABEL, SUBJECT_LABEL, type ClassNo, type Subject, type UiLang } from '@/lib/study'

// Two small switches in the green header: Class 9 / 10 and Science / English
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
  const chip = (active: boolean) =>
    `px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
      active ? 'bg-yellow-300 text-green-900' : 'bg-green-800/60 text-green-50 hover:bg-green-600'
    }`
  return (
    <div className="mt-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
      {([10, 9] as ClassNo[]).map((c) => (
        <button key={c} onClick={() => onChange(c, subject)} className={chip(cls === c)}>
          {CLASS_LABEL[c][lang]}
        </button>
      ))}
      <span className="text-green-300 px-0.5">·</span>
      {(['science', 'english'] as Subject[]).map((s) => (
        <button key={s} onClick={() => onChange(cls, s)} className={chip(subject === s)}>
          {SUBJECT_LABEL[s][lang]}
        </button>
      ))}
    </div>
  )
}
