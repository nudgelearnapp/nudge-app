// Server-only: textbook search data for every class and subject Nudge supports.
import sci10as from '@/data/science-as.json'
import sci10en from '@/data/science10-en.json'
import sci9as from '@/data/science9-as.json'
import sci9en from '@/data/science9-en.json'
import eng10 from '@/data/english10.json'
import eng9 from '@/data/english9.json'

export type Section = {
  id: number
  chapter: number
  chapterTitle: string
  chapterEn: string
  heading: string
  pages: string
  text: string
  keywords?: string[]
}
type Book = { key: string; title: string; subject: 'science' | 'english'; cls: 9 | 10; medium: 'as' | 'en'; sections: Section[] }

const RAW: Book[] = [
  { key: 'science10-as', title: 'ASSEB/SEBA Class 10 Science, Assamese medium', subject: 'science', cls: 10, medium: 'as', sections: (sci10as as { sections: Section[] }).sections },
  { key: 'science10-en', title: 'ASSEB/SEBA Class 10 Science (NCERT), English medium', subject: 'science', cls: 10, medium: 'en', sections: (sci10en as { sections: Section[] }).sections },
  { key: 'science9-as', title: 'ASSEB/SEBA Class 9 Science, Assamese medium', subject: 'science', cls: 9, medium: 'as', sections: (sci9as as { sections: Section[] }).sections },
  { key: 'science9-en', title: 'ASSEB/SEBA Class 9 Science (NCERT), English medium', subject: 'science', cls: 9, medium: 'en', sections: (sci9en as { sections: Section[] }).sections },
  { key: 'english10', title: 'First Flight, Class 10 English textbook (ASSEB/SEBA)', subject: 'english', cls: 10, medium: 'en', sections: (eng10 as { sections: Section[] }).sections },
  { key: 'english9', title: 'Beehive, Class 9 English textbook (ASSEB/SEBA)', subject: 'english', cls: 9, medium: 'en', sections: (eng9 as { sections: Section[] }).sections },
]

/** Which book to search: Science follows the reply language (Assamese → Assamese-medium book). */
export function pickBook(cls: number, subject: string, language: string): Book {
  const c = cls === 9 ? 9 : 10
  if (subject === 'english') return RAW.find((b) => b.key === `english${c}`)!
  return RAW.find((b) => b.key === `science${c}-${language === 'as' ? 'as' : 'en'}`)!
}

// ---- Built-in textbook search (no AI call needed to look things up) ----
export const norm = (t: string) => t.toLowerCase().replace(/[‌‍]/g, '')
export const tokenize = (t: string) => norm(t).match(/[a-z0-9]+|[ঀ-৿]+/g) || []
type Index = { docs: { tokens: string[]; head: string[] }[]; avg: number }
const INDEX = new Map<string, Index>()

function indexOf(book: Book): Index {
  let ix = INDEX.get(book.key)
  if (!ix) {
    const docs = book.sections.map((s) => ({
      tokens: tokenize(s.text),
      head: tokenize(`${s.heading} ${s.chapterEn} ${s.chapterTitle} ${(s.keywords || []).join(' ')}`),
    }))
    ix = { docs, avg: docs.reduce((n, d) => n + d.tokens.length, 0) / Math.max(1, docs.length) }
    INDEX.set(book.key, ix)
  }
  return ix
}

// BM25-style scoring. Terms match word starts, so Assamese suffixes still match
// (e.g. "সালোকসংশ্লেষণ" matches "সালোকসংশ্লেষণৰ").
export function searchBook(book: Book, terms: string[], k: number): Section[] {
  const { docs, avg } = indexOf(book)
  const qs = [...new Set(terms.map(norm).filter((t) => t.length >= 3))].slice(0, 16)
  if (!qs.length) return []
  const scores = new Array(docs.length).fill(0)
  const matched = new Array(docs.length).fill(0)
  for (const q of qs) {
    const tf = docs.map((d) => d.tokens.reduce((n, t) => n + (t.startsWith(q) ? 1 : 0), 0))
    const hf = docs.map((d) => d.head.reduce((n, t) => n + (t.startsWith(q) ? 1 : 0), 0))
    const df = tf.filter((n, i) => n > 0 || hf[i] > 0).length
    if (!df) continue
    const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
    docs.forEach((d, i) => {
      const f = tf[i]
      const bm = (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.tokens.length / avg)))
      scores[i] += idf * (bm + (hf[i] > 0 ? 1.5 : 0))
      if (f > 0 || hf[i] > 0) matched[i]++
    })
  }
  // Prefer sections that match more of the search words, not just one word many times
  return scores
    .map((sc, i) => [sc * (0.4 + matched[i] / qs.length), i] as [number, number])
    .filter(([sc]) => sc > 0)
    .sort((x, y) => y[0] - x[0])
    .slice(0, k)
    .map(([, i]) => book.sections[i])
}
