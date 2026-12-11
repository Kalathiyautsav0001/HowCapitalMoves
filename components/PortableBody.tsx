import Image from 'next/image'
import { PortableText, type PortableTextBlockComponent, type PortableTextComponents } from '@portabletext/react'
import { cleanBody } from '@/lib/cleanBody'
import { sectionHeadings } from '@/lib/headings'
import { linkify } from '@/lib/linkify'
import { urlFor } from '@/sanity/lib/image'
import { DualCurrencyMetric } from './blocks/DualCurrencyMetric'
import { DataPillars } from './blocks/DataPillars'
import { DataTable } from './blocks/DataTable'
import { CashFlowBreakdown } from './blocks/CashFlowBreakdown'
import { TableOfContents } from './TableOfContents'

/** H2 with an id for the "In this article" links, and a # link to copy the section address. */
function sectionHeading(ids: Record<string, string>): PortableTextBlockComponent {
  return ({ children, value }) => {
    const id = value?._key ? ids[value._key] : undefined
    return (
      <h2 id={id} className="group scroll-mt-4 font-serif">
        {children}
        {id && (
          <a
            href={`#${id}`}
            aria-label="Link to this section"
            className="ml-2 align-middle text-[0.7em] font-normal text-subtle no-underline opacity-0 transition-opacity hover:text-gain-ink focus:opacity-100 group-hover:opacity-100"
          >
            #
          </a>
        )}
      </h2>
    )
  }
}

const blockStyles: Record<string, PortableTextBlockComponent> = {
  h2: ({ children }) => <h2 className="font-serif">{children}</h2>,
  h3: ({ children }) => <h3 className="font-serif">{children}</h3>,
  blockquote: ({ children }) => <blockquote className="font-serif text-xl not-italic leading-snug">{children}</blockquote>,
  // Set by cleanBody: an ALL-CAPS label, and a short bold line that introduces the paragraph below it.
  kicker: ({ children }) => <p className="!mb-2 !mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-gain-ink sm:text-xs">{children}</p>,
  leadIn: ({ children }) => <p className="!mb-1.5 !mt-7 text-ink">{children}</p>,
}

const components: PortableTextComponents = {
  block: blockStyles,
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? '#'
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="decoration-gain underline-offset-4 [overflow-wrap:anywhere]">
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
    table: ({ value }) => <DataTable value={value} />,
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
export function PortableBody({ value, title, toc = false }: { value: any[]; title?: string; toc?: boolean }) {
  const blocks = linkify(cleanBody(value, title))
  const headings = sectionHeadings(blocks)
  const ids = Object.fromEntries(headings.map((h) => [h.key, h.id]))
  const withIds: PortableTextComponents = {
    ...components,
    block: { ...blockStyles, h2: sectionHeading(ids) },
  }
  return (
    <div className="prose prose-editorial max-w-none text-[17px] leading-reading prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mb-4 prose-h2:mt-14 prose-h2:text-[24px] prose-h2:leading-[1.25] prose-h3:mb-2.5 prose-h3:mt-9 prose-h3:text-[19px] prose-h3:leading-snug prose-p:my-[1.05em] prose-p:leading-reading prose-ul:my-4 prose-ol:my-4 prose-li:my-1 prose-li:pl-1 sm:prose-h2:text-[27px] sm:prose-h3:text-[21px] prose-blockquote:border-l-2 prose-blockquote:pl-5 prose-code:rounded prose-code:bg-ink/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:before:content-none prose-code:after:content-none sm:text-[18px]">
      {toc && headings.length >= 3 && <TableOfContents headings={headings} />}
      <PortableText value={blocks} components={withIds} />
    </div>
  )
}
