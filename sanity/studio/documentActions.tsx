import { ArchiveIcon } from '@sanity/icons/Archive'
import { RestoreIcon } from '@sanity/icons/Restore'
import { useToast } from '@sanity/ui/toast'
import { useState } from 'react'
import { useClient, type DocumentActionComponent, type DocumentBadgeComponent } from 'sanity'
import { getPostStatus, type RawPost } from '../../lib/post-status'
import { apiVersion } from '../env'

/** Archive hides a blog from the website without deleting it; Restore brings it back. */
export const ArchiveAction: DocumentActionComponent = ({ draft, published }) => {
  const client = useClient({ apiVersion })
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const docs = [draft, published].filter((d) => d !== null)
  if (!docs.length) return null
  const archived = Boolean((published ?? draft)?.archived)

  const run = async () => {
    setOpen(false)
    setBusy(true)
    try {
      // Update both copies together so a later Publish cannot undo the change.
      const tx = client.transaction()
      for (const doc of docs) tx.patch(doc._id, (p) => (archived ? p.unset(['archived']) : p.set({ archived: true })))
      await tx.commit()
      toast.push({ status: 'success', title: archived ? 'Blog restored' : 'Blog archived' })
    } catch (err) {
      console.error(err)
      toast.push({ status: 'error', title: 'That did not work', description: 'Check your connection and try again.' })
    } finally {
      setBusy(false)
    }
  }

  return {
    label: archived ? 'Restore from archive' : 'Archive',
    icon: archived ? RestoreIcon : ArchiveIcon,
    disabled: busy,
    onHandle: () => setOpen(true),
    dialog: open && {
      type: 'confirm',
      tone: archived ? 'primary' : 'caution',
      message: archived
        ? 'Restore this blog? If it was published before, it goes back on the website.'
        : 'Archive this blog? It leaves the website but stays here, and you can restore it any time.',
      confirmButtonText: archived ? 'Restore' : 'Archive',
      onConfirm: run,
      onCancel: () => setOpen(false),
    },
  }
}

/** Same Publish button, but it says "Schedule" when the date is in the future. */
export function withScheduleLabel(publish: DocumentActionComponent): DocumentActionComponent {
  const PublishOrSchedule: DocumentActionComponent = (props) => {
    const action = publish(props)
    const date = (props.draft as RawPost | null)?.publishedAt
    if (!action || action.disabled || !date || Date.parse(date) <= Date.now()) return action
    return { ...action, label: 'Schedule' }
  }
  PublishOrSchedule.action = publish.action
  PublishOrSchedule.displayName = 'PublishOrSchedule'
  return PublishOrSchedule
}

export const StatusBadge: DocumentBadgeComponent = ({ draft, published }) => {
  if ((published ?? draft)?.archived) return { label: 'Archived', color: 'warning' }
  if (published && getPostStatus(published as unknown as RawPost) === 'scheduled') return { label: 'Scheduled', color: 'primary' }
  return null
}
