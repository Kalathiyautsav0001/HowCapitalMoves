import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/ArticleCard'
import { JsonLd } from '@/components/JsonLd'
import { PortableBody } from '@/components/PortableBody'
import { YouTubeEmbed } from '@/components/YouTubeEmbed'
import { MetricPill } from '@/components/ui/MetricPill'
import { PillarTag, PostMeta } from '@/components/ui/PostMeta'
import { parseYouTubeId } from '@/lib/format'
import { sectionHref } from '@/lib/pillars'
import { getAllSlugs, getPostBySlug, getRelatedPosts } from '@/lib/posts'
import { postJsonLd, postMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { site } from '@/lib/site'

export const revalidate = 300
// New slugs published after the build are rendered on first request, then cached at the edge.
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slugs = await getAllSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return { title: 'Not found', robots: { index: false } }
  return postMetadata(post, await getSettings())
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const [related, settings] = await Promise.all([getRelatedPosts(post), getSettings()])
  const yt = parseYouTubeId(post.youtubeId)

  return (
    <>
      <article className="px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <JsonLd data={postJsonLd(post, settings)} />
        <header className="mx-auto max-w-article">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <li>
                <Link
                  href="/"
                  className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform group-hover:-translate-x-0.5"
                    aria-hidden
                  >
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                  All breakdowns
                </Link>
              </li>
              <li aria-hidden className="text-line">/</li>
              <li>
                <Link href={sectionHref(post.pillar)} className="hover:underline hover:decoration-gain hover:underline-offset-4" aria-current="page">
                  <PillarTag pillar={post.pillar} />
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="font-serif text-[32px] font-semibold leading-[1.12] tracking-tight text-ink sm:text-[44px]">{post.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted sm:text-xl">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-line py-3.5">
            <span className="text-sm font-medium text-ink">{post.author?.name ?? site.name}</span>
            <PostMeta post={post} />
            <span className="sm:ml-auto">
              <MetricPill value={post.keyMetricBadge} size="md" />
            </span>
          </div>
        </header>

        {post.featuredImage && (
          <figure className="mx-auto mt-8 max-w-article">
            <Image
              src={post.featuredImage.url}
              alt={post.featuredImage.alt ?? ''}
              width={post.featuredImage.width ?? 1440}
              height={post.featuredImage.height ?? 810}
              sizes="(min-width: 768px) 720px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="h-auto w-full rounded-xl border border-line"
            />
            {post.featuredImage.caption && <figcaption className="mt-2 text-center text-xs text-subtle">{post.featuredImage.caption}</figcaption>}
          </figure>
        )}

        {yt && (
          <div className="mx-auto mt-8 max-w-article">
            <YouTubeEmbed id={yt} title={post.title} />
          </div>
        )}

        {post.quickAnswer && (
          <aside aria-labelledby="quick-answer" className="mx-auto mt-8 max-w-article rounded-2xl border border-gain/30 bg-gain/[0.07] p-5 sm:p-6">
            <h2 id="quick-answer" className="eyebrow flex items-center gap-2 font-sans text-gain-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-gain" aria-hidden />
              Quick answer
            </h2>
            <p className="mt-2.5 text-[16px] leading-relaxed text-ink sm:text-[17px]">{post.quickAnswer}</p>
          </aside>
        )}

        <div className="mx-auto mt-8 max-w-article">
          <PortableBody value={post.body as any[]} title={post.title} toc />
        </div>

        {post.tags && post.tags.length > 0 && (
          <ul aria-label="Tags" className="mx-auto mt-10 flex max-w-article flex-wrap gap-2">
            {post.tags.map((t) => (
              <li key={t} className="rounded-full border border-line px-3 py-1 text-[13px] text-muted">{t}</li>
            ))}
          </ul>
        )}

        {post.author?.bio && (
          <aside aria-label="About the author" className="card mx-auto mt-10 max-w-article p-5 sm:p-6">
            <p className="font-medium text-ink">
              {post.author.url ? (
                <a href={post.author.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-gain">{post.author.name}</a>
              ) : (
                post.author.name
              )}
              {post.author.role && <span className="ml-2 text-sm font-normal text-subtle">{post.author.role}</span>}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{post.author.bio}</p>
          </aside>
        )}

        <footer className="mx-auto mt-12 max-w-article border-t border-line pt-6 text-xs leading-relaxed text-subtle">
          Figures are rounded from public filings. Rupee amounts use the exchange rate at the time of writing, as stated in the article (₹84/$ if none is given). This is educational analysis, not investment advice.
        </footer>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="more-heading" className="container-site mt-10">
          <div className="mb-6 flex items-end justify-between border-b border-line pb-4">
            <h2 id="more-heading" className="font-serif text-2xl font-semibold text-ink">More Cash-Flow Breakdowns</h2>
            <Link href="/" className="text-sm text-muted hover:text-ink">View all →</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {related.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
