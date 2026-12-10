import { formatDate } from '@/lib/format'
import type { PostSummary } from '@/lib/types'

export function PillarTag({ pillar }: { pillar: string }) {
  return <span className="eyebrow text-gain-ink">{pillar}</span>
}

export function PostMeta({ post, className = '' }: { post: Pick<PostSummary, 'publishedAt' | 'readTime'>; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-xs text-subtle ${className}`}>
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      {post.readTime && (
        <>
          <span aria-hidden>·</span>
          <span>{post.readTime}</span>
        </>
      )}
    </span>
  )
}
