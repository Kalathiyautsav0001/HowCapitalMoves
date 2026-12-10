/** One-time repair, run as the logged-in Sanity user: npm run fix:spacex */
import { writeFileSync } from 'node:fs'
import { getCliClient } from 'sanity/cli'
import { repairBody } from './spacex-post.mjs'

const client = getCliClient({ apiVersion: '2025-01-01' }).withConfig({ perspective: 'raw', useCdn: false })
// Matches the live post and, if you have unpublished edits, its draft.
const docs = await client.fetch('*[_type == "post" && slug.current == "how-spacex-makes-money" && !(_id in path("versions.**"))]')
if (!docs.length) throw new Error('Post not found.')

const changes = docs.map((doc) => ({ doc, body: repairBody(doc.body ?? []) })).filter(({ doc, body }) => JSON.stringify(body) !== JSON.stringify(doc.body ?? []))
if (!changes.length) {
  console.log('Nothing to fix: the post is already repaired.')
} else {
  const backup = `spacex-post-backup-${Date.now()}.json`
  writeFileSync(backup, JSON.stringify(docs, null, 2))
  const tx = client.transaction()
  // ifRevisionId stops the change if someone edited the post in the meantime.
  for (const { doc, body } of changes) tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).set({ body }))
  await tx.commit()
  console.log(`Fixed ${changes.map(({ doc }) => (doc._id.startsWith('drafts.') ? 'the draft' : 'the live post')).join(' and ')}. Old version saved in ${backup}.`)
}
