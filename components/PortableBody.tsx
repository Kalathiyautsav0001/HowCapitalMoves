import Image from 'next/image'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import { urlFor } from '@/sanity/lib/image'
import { DualCurrencyMetric } from './blocks/DualCurrencyMetric'
import { DataPillars } from './blocks/DataPillars'
import { CashFlowBreakdown } from './blocks/CashFlowBreakdown'

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="font-serif">{children}</h2>,
    h3: ({ children }) => <h3 className="font-serif">{children}</h3>,
    blockquote: ({ children }) => <blockquote className="font-serif text-xl not-italic leading-snug">{children}</blockquote>,
  },
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#'
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="decoration-gain underline-offset-4">
          {children}
        </a>
      )
    },
  },
  types: {
    dualCurrencyMetric: ({ value }) => <DualCurrencyMetric value={value} />,
    dataPillars: ({ value }) => <DataPillars value={value} />,
    cashFlowBreakdown: ({ value }) => <CashFlowBreakdown value={value} />,
    divider: () => <hr />,
    code: ({ value }) =>
      value?.code ? (
        <figure className="not-prose my-8 overflow-hidden rounded-xl border border-[#1F2E54] bg-[#0B132B]">
          {value.filename && <figcaption className="border-b border-[#1F2E54] px-4 py-2 text-xs text-[#9FB0D3]">{value.filename}</figcaption>}
          <pre tabIndex={0} className="overflow-x-auto p-4 text-[14px] leading-relaxed text-[#F4F6FA]">
            <code>{value.code}</code>
          </pre>
        </figure>
      ) : null,
    table: ({ value }) => {
      const rows: Array<{ _key?: string; cells?: string[] }> = value?.rows ?? []
      const [head, ...rest] = rows
      if (!head) return null
      return (
        <div tabIndex={0} role="region" aria-label="Table" className="card not-prose my-8 overflow-x-auto">
          <table className="w-full text-left text-[15px] tabular-nums">
            <thead>
              <tr className="border-b border-line">
                {head.cells?.map((c, i) => (
                  <th key={i} scope="col" className="px-4 py-3 text-[13px] font-semibold text-ink">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rest.map((r, i) => (
                <tr key={r._key ?? i} className="border-b border-line last:border-b-0">
                  {r.cells?.map((c, j) => (
                    <td key={j} className="px-4 py-3 align-top text-muted">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    },
    image: ({ value }) => {
      if (!value?.asset) return null
      const dims = value.asset.metadata?.dimensions
      const src = value.asset.url ?? urlFor(value).width(1440).url()
      return (
        <figure className="not-prose my-8">
          <Image
            src={src}
            alt={value.alt || value.caption || ''}
            width={dims?.width ?? 1440}
            height={dims?.height ?? 810}
            sizes="(min-width: 768px) 720px, 100vw"
            className="h-auto w-full rounded-xl border border-line"
          />
          {value.caption && <figcaption className="mt-2 text-center text-xs text-subtle">{value.caption}</figcaption>}
        </figure>
      )
    },
  },
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function PortableBody({ value }: { value: any[] }) {
  return (
    <div className="prose prose-editorial max-w-none text-[17px] leading-reading prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-[26px] prose-p:leading-reading prose-blockquote:border-l-2 prose-blockquote:pl-5 prose-code:rounded prose-code:bg-ink/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:before:content-none prose-code:after:content-none sm:text-[18px]">
      <PortableText value={value} components={components} />
    </div>
  )
}
