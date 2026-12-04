import Link from 'next/link'

// Shared layout for the Privacy Policy and Terms pages
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-green-700 text-white px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link href="/" className="text-sm hover:underline">← Naidge</Link>
          <h1 className="font-semibold">{title}</h1>
        </div>
      </header>
      <article className="max-w-2xl mx-auto px-4 py-6 text-[15px] leading-relaxed text-gray-800 space-y-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-green-800 [&_h2]:pt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_a]:text-green-700 [&_a]:underline">
        <p className="text-sm text-gray-500">Last updated: {updated}</p>
        {children}
      </article>
    </main>
  )
}
