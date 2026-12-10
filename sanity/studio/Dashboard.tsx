import { AddIcon } from '@sanity/icons/Add'
import { Badge, Box, Button, Card, Container, Flex, Heading, Spinner, Stack, Text } from '@sanity/ui'
import { useEffect, useState } from 'react'
import { useClient } from 'sanity'
import { IntentLink } from 'sanity/router'
import { toPostRows, type PostRow, type PostStatus, type RawPost } from '../../lib/post-status'
import { apiVersion } from '../env'

const QUERY = '*[_type == "post"]{ _id, _updatedAt, title, publishedAt, pillar, archived }'

type Filter = PostStatus | 'all'
const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'All blogs' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Drafts' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'archived', label: 'Archived' },
]
const TONE = { published: 'positive', draft: 'default', scheduled: 'primary', archived: 'caution' } as const
const STATUS_LABEL = { published: 'Published', draft: 'Draft', scheduled: 'Scheduled', archived: 'Archived' } as const

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
const when = (iso?: string) => (iso ? dateFmt.format(new Date(iso)) : 'No date')

function BlogRow({ row, date }: { row: PostRow; date: string }) {
  return (
    <IntentLink intent="edit" params={{ id: row.id, type: 'post' }} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <Card paddingX={4} paddingY={3} borderBottom>
        <Flex align="center" gap={3}>
          <Box flex={1} style={{ minWidth: 0 }}>
            <Stack gap={2}>
              <Text size={1} weight="medium" textOverflow="ellipsis">
                {row.title}
              </Text>
              <Text size={1} muted textOverflow="ellipsis">
                {[row.pillar, date].filter(Boolean).join(' · ')}
              </Text>
            </Stack>
          </Box>
          {row.hasUnpublishedEdits && <Badge tone="caution">Unpublished edits</Badge>}
          <Badge tone={TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>
        </Flex>
      </Card>
    </IntentLink>
  )
}

function Panel({ title, rows, empty, date }: { title: string; rows: PostRow[]; empty: string; date: (r: PostRow) => string }) {
  return (
    <Card border radius={3} overflow="hidden">
      <Card padding={4} borderBottom>
        <Heading as="h2" size={1}>
          {title}
        </Heading>
      </Card>
      {rows.length ? (
        rows.map((r) => <BlogRow key={r.id} row={r} date={date(r)} />)
      ) : (
        <Box padding={4}>
          <Text size={1} muted>
            {empty}
          </Text>
        </Box>
      )}
    </Card>
  )
}

export function DashboardView({ rows, error }: { rows: PostRow[] | null; error?: boolean }) {
  const [filter, setFilter] = useState<Filter>('all')

  const list = rows ?? []
  const count = (key: Filter) => (key === 'all' ? list.length : list.filter((r) => r.status === key).length)
  const shown = filter === 'all' ? list : list.filter((r) => r.status === filter)
  const recentlyPublished = list
    .filter((r) => r.status === 'published')
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    .slice(0, 5)

  return (
    <Box style={{ height: '100%', overflowY: 'auto' }}>
      <Container width={3} padding={4} paddingY={5}>
        <Stack gap={5}>
          <Flex align="center" justify="space-between" gap={3} wrap="wrap">
            <Stack gap={3}>
              <Heading as="h1" size={3}>
                Dashboard
              </Heading>
              <Text size={1} muted>
                Click a number to see those blogs.
              </Text>
            </Stack>
            <IntentLink intent="create" params={{ type: 'post' }} style={{ textDecoration: 'none' }}>
              <Button as="span" icon={AddIcon} text="Create new blog" tone="positive" padding={4} />
            </IntentLink>
          </Flex>

          {error && (
            <Card padding={4} radius={3} tone="critical" border>
              <Text size={1}>Could not load your blogs. Check your internet connection and refresh this page.</Text>
            </Card>
          )}
          {!rows && !error && (
            <Flex justify="center" padding={6}>
              <Spinner muted />
            </Flex>
          )}

          {rows && (
            <>
              <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
                {FILTERS.map(({ key, label }) => (
                  <Card
                    key={key}
                    as="button"
                    type="button"
                    padding={4}
                    radius={3}
                    border
                    tone={filter === key ? 'primary' : 'default'}
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    style={{ cursor: 'pointer', textAlign: 'left', boxShadow: 'inset 0 0 0 1px var(--card-border-color)' }}
                  >
                    <Stack gap={3}>
                      <Text size={1} muted>
                        {label}
                      </Text>
                      <Text size={4} weight="semibold">
                        {count(key)}
                      </Text>
                    </Stack>
                  </Card>
                ))}
              </div>

              <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', alignItems: 'start' }}>
                <Panel
                  title={filter === 'all' ? 'Recently updated' : FILTERS.find((f) => f.key === filter)!.label}
                  rows={filter === 'all' ? shown.slice(0, 8) : shown}
                  empty={filter === 'all' ? 'No blogs yet. Press “Create new blog” to write your first one.' : 'Nothing here right now.'}
                  date={(r) => (r.status === 'scheduled' ? `Goes live ${when(r.publishedAt)}` : `Updated ${when(r.updatedAt)}`)}
                />
                <Panel title="Recently published" rows={recentlyPublished} empty="No published blogs yet." date={(r) => when(r.publishedAt)} />
              </div>
            </>
          )}
        </Stack>
      </Container>
    </Box>
  )
}

export function Dashboard() {
  const client = useClient({ apiVersion })
  const [rows, setRows] = useState<PostRow[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const load = async () => {
      try {
        // "raw" returns drafts and published copies separately, so each status can be counted correctly.
        const docs = await client.fetch<RawPost[]>(QUERY, {}, { perspective: 'raw' })
        if (!active) return
        setRows(toPostRows(docs))
        setError(false)
      } catch (err) {
        console.error(err)
        if (active) setError(true)
      }
    }
    load()
    // Refresh when a blog changes, and each minute so scheduled blogs flip to published.
    const reload = () => {
      clearTimeout(timer)
      timer = setTimeout(load, 800)
    }
    const sub = client.listen('*[_type == "post"]', {}, { visibility: 'query', includeResult: false }).subscribe({ next: reload, error: () => {} })
    const interval = setInterval(load, 60_000)
    return () => {
      active = false
      clearTimeout(timer)
      clearInterval(interval)
      sub.unsubscribe()
    }
  }, [client])

  return <DashboardView rows={rows} error={error} />
}
