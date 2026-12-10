import Image from 'next/image'
import Link from 'next/link'
import type { PostSummary } from '@/lib/types'
import { MetricPill } from './ui/MetricPill'
import { PillarTag, PostMeta } from './ui/PostMeta'

type Variant = 'lead' | 'compact' | 'grid' | 'wide'

/** Featured photo under a navy wash, so the headline number on top stays readable. */
function CoverImage({ post, sizes }: { post: PostSummary; sizes: string }) {
  if (!post.featuredImage) return null
  return (
    <>
      <Image src={post.featuredImage.url} alt="" fill sizes={sizes} className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-[#0B132B]/75 to-[#0B132B]/25" aria-hidden />
    </>
  )
}

export function ArticleCard({ post, variant = 'grid' }: { post: PostSummary; variant?: Variant }) {
  const href = `/blog/${post.slug}`

  if (variant === 'compact') {
    return (
      <article className="group relative flex flex-col gap-1.5 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <PillarTag pillar={post.pillar} />
          <PostMeta post={post} />
        </div>
        <h3 className="font-serif text-[17px] font-semibold leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gain group-hover:underline-offset-4">
            {post.title}
          </Link>
        </h3>
        <div className="mt-0.5">
          <MetricPill value={post.keyMetricBadge} />
        </div>
      </article>
    )
  }

  if (variant === 'wide') {
    const [usd, inr] = (post.keyMetricBadge ?? '').split('/').map((x) => x.trim())
    return (
      <article className="card group relative grid overflow-hidden md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="relative flex min-h-[170px] flex-col justify-end overflow-hidden bg-[#0B132B] p-6 sm:p-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #1F2E54 1px, transparent 1px), linear-gradient(to bottom, #1F2E54 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
            aria-hidden
          />
          <CoverImage post={post} sizes="(min-width: 768px) 480px, 100vw" />
          {!post.featuredImage && (
            <svg className="pointer-events-none absolute -right-4 top-5 h-24 w-3/4 opacity-60" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden>
              <path d="M0 100 C 60 95, 80 70, 120 72 S 190 40, 230 34 S 280 12, 300 8" fill="none" stroke="#00C805" strokeWidth="2" />
            </svg>
          )}
          <span className="eyebrow relative text-[#9FB0D3]">Newest in section</span>
          {usd && (
            <p className="relative mt-2 text-3xl font-semibold tracking-tight text-[#F4F6FA] tabular-nums">
              {usd}
              {inr && <span className="mt-1 block text-base font-medium text-[#00C805]">{inr}</span>}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <PillarTag pillar={post.pillar} />
            <PostMeta post={post} />
          </div>
          <h2 className="font-serif text-2xl font-semibold leading-tight text-ink sm:text-[28px]">
            <Link href={href} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gain group-hover:decoration-2 group-hover:underline-offset-[6px]">
              {post.title}
            </Link>
          </h2>
          <p className="text-[15px] leading-relaxed text-muted">{post.excerpt}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-ink">
            Read the breakdown
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </span>
        </div>
      </article>
    )
  }

  if (variant === 'lead') {
    return (
      <article className="card group relative flex h-full flex-col overflow-hidden">
        {/* Typographic "cover" — no stock imagery, just the number that matters */}
        <div className="relative flex min-h-[200px] flex-1 flex-col justify-end overflow-hidden border-b border-line bg-[#0B132B] p-6 sm:min-h-[260px] sm:p-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #1F2E54 1px, transparent 1px), linear-gradient(to bottom, #1F2E54 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
            aria-hidden
          />
          <CoverImage post={post} sizes="(min-width: 1024px) 740px, 100vw" />
          {!post.featuredImage && (
            <svg className="pointer-events-none absolute -right-6 top-6 h-40 w-2/3 opacity-60" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden>
              <path d="M0 100 C 60 95, 80 70, 120 72 S 190 40, 230 34 S 280 12, 300 8" fill="none" stroke="#00C805" strokeWidth="2" />
              <path d="M0 100 C 60 95, 80 70, 120 72 S 190 40, 230 34 S 280 12, 300 8 L300 120 L0 120 Z" fill="url(#lg)" />
              <defs>
                <linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#00C805" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#00C805" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          )}
          <span className="eyebrow relative text-[#9FB0D3]">Featured breakdown</span>
          {post.keyMetricBadge && (
            <p className="relative mt-2 font-sans text-3xl font-semibold tracking-tight text-[#F4F6FA] tabular-nums sm:text-4xl">
              {post.keyMetricBadge.split('/')[0].trim()}
              <span className="ml-3 text-lg font-medium text-[#00C805] sm:text-xl">
                {post.keyMetricBadge.split('/')[1]?.trim()}
              </span>
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <PillarTag pillar={post.pillar} />
            <PostMeta post={post} />
          </div>
          <h2 className="font-serif text-2xl font-semibold leading-tight text-ink sm:text-[32px] sm:leading-[1.15]">
            <Link href={href} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gain group-hover:decoration-2 group-hover:underline-offset-[6px]">
              {post.title}
            </Link>
          </h2>
          <p className="text-[15px] leading-relaxed text-muted sm:text-base">{post.excerpt}</p>
        </div>
      </article>
    )
  }

  return (
    <article className="card group relative flex h-full flex-col p-5 transition-shadow hover:shadow-[0_1px_0_rgb(var(--line)),0_8px_24px_-12px_rgb(var(--ink)/0.18)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <PillarTag pillar={post.pillar} />
        <PostMeta post={post} />
      </div>
      <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink">
        <Link href={href} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gain group-hover:underline-offset-4">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>
      <div className="mt-auto pt-5">
        <MetricPill value={post.keyMetricBadge} />
      </div>
    </article>
  )
}
