'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { searchPosts } from '@/lib/search'
import type { PostSummary } from '@/lib/types'
import { formatDate } from '@/lib/format'

let indexPromise: Promise<PostSummary[]> | null = null
function loadIndex() {
  // Fetched once per session, lazily, from the statically generated index.
  indexPromise ??= fetch('/search-index.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      indexPromise = null
      return []
    })
  return indexPromise
}

export function SearchModal() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => searchPosts(posts, query).slice(0, 8), [posts, query])

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }, [])

  // Global shortcuts: ⌘K / Ctrl+K and "/"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    loadIndex().then(setPosts)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => inputRef.current?.focus())
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const go = (p: PostSummary) => {
    close()
    router.push(`/blog/${p.slug}`)
  }

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      go(results[active])
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => loadIndex()}
        aria-label="Search articles"
        className="group flex h-9 items-center gap-2 rounded-full px-2.5 text-muted transition-colors hover:bg-ink/5 hover:text-ink xl:w-52 xl:border xl:border-line xl:pl-3.5 xl:pr-2.5"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <span className="hidden text-[13px] xl:inline">Search</span>
        <kbd className="ml-auto hidden rounded border border-line px-1.5 py-px font-sans text-[10px] text-subtle xl:inline">⌘K</kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search articles">
          <div className="absolute inset-0 bg-[#0B132B]/40 backdrop-blur-[2px]" onClick={close} aria-hidden />
          <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className="shrink-0 text-subtle" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="Search companies, metrics, pillars…"
                className="h-14 w-full bg-transparent text-[15px] text-ink placeholder:text-subtle focus:outline-none"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `sr-${active}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" onClick={close} className="rounded border border-line px-1.5 py-0.5 text-[11px] text-subtle hover:text-ink">
                Esc
              </button>
            </div>
            <ul ref={listRef} id="search-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <li className="px-3 py-10 text-center text-sm text-subtle">{posts.length ? 'No breakdowns match that search.' : 'Loading…'}</li>
              )}
              {results.map((p, i) => (
                <li key={p.slug} id={`sr-${i}`} data-idx={i} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(p)}
                    className={`flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left ${i === active ? 'bg-ink/[0.05]' : ''}`}
                  >
                    <span className="flex items-center gap-2 text-[11px] text-subtle">
                      <span className="font-semibold uppercase tracking-wider text-gain-ink">{p.pillar}</span>
                      <span aria-hidden>·</span>
                      <span>{formatDate(p.publishedAt)}</span>
                      {p.keyMetricBadge && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="tabular-nums">{p.keyMetricBadge}</span>
                        </>
                      )}
                    </span>
                    <span className="font-serif text-[15px] font-semibold leading-snug text-ink">{p.title}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-subtle">
              <span><kbd className="font-sans">↑↓</kbd> navigate</span>
              <span><kbd className="font-sans">↵</kbd> open</span>
              <span><kbd className="font-sans">esc</kbd> close</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
