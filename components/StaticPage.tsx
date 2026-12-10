/** Shared shell for About / Disclaimer / Privacy — same reading column as articles. */
export function StaticPage({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <article className="px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
      <header className="mx-auto max-w-article border-b border-line pb-6">
        <p className="eyebrow text-gain-ink">{eyebrow}</p>
        <h1 className="mt-3 font-serif text-[34px] font-semibold leading-tight tracking-tight text-ink sm:text-[44px]">{title}</h1>
        {lead && <p className="mt-4 text-lg leading-relaxed text-muted">{lead}</p>}
      </header>
      <div className="prose prose-editorial mx-auto mt-8 max-w-article text-[17px] leading-reading prose-headings:font-semibold prose-h2:mt-10 prose-h2:text-2xl prose-a:decoration-gain prose-a:underline-offset-4 sm:text-[18px]">
        {children}
      </div>
    </article>
  )
}
