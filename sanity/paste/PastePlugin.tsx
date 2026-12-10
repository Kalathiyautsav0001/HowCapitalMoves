'use client'

import { useEditor } from '@portabletext/editor'
import { defineBehavior, effect, raise } from '@portabletext/editor/behaviors'
import { BehaviorPlugin } from '@portabletext/editor/plugins'
import { useToast } from '@sanity/ui/toast'
import { useCallback, useMemo } from 'react'
import { useClient, type PortableTextPluginsProps } from 'sanity'
import { apiVersion } from '../env'
import { ALLOWED_IMAGES, MAX_IMAGE_MB } from '../schemaTypes/imageRules'
import { htmlToBody, type PastedImage } from './htmlToBody'

/** Downloads a pasted image in the editor's own browser. Fails for private, missing or protected files. */
async function download(src: string): Promise<Blob> {
  if (!/^(https?:|data:image\/|blob:)/i.test(src)) throw new Error('not reachable')
  const res = await fetch(src, { credentials: 'omit', signal: AbortSignal.timeout(20_000) })
  const blob = await res.blob()
  if (!res.ok || !ALLOWED_IMAGES.includes(blob.type) || blob.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error('not a usable image')
  return blob
}

/** `uploadFile` stores the image and returns its Sanity asset id. */
export function PasteBehaviors({ uploadFile }: { uploadFile: (file: Blob) => Promise<string> }) {
  const editor = useEditor()
  const toast = useToast()

  const behaviors = useMemo(() => {
    const upload = async (images: PastedImage[]) => {
      const failed: PastedImage[] = []
      await Promise.all(
        images.map(async (image) => {
          try {
            const _ref = await uploadFile(await download(image.src))
            editor.send({ type: 'block.set', at: [{ _key: image.key }], props: { asset: { _type: 'reference', _ref } } })
          } catch {
            failed.push(image)
          }
        }),
      )
      const done = images.length - failed.length
      if (done) toast.push({ status: 'success', title: done === 1 ? '1 image uploaded' : `${done} images uploaded` })
      if (failed.length)
        toast.push({
          status: 'warning',
          duration: 30_000,
          closable: true,
          title: failed.length === 1 ? '1 pasted image could not be loaded' : `${failed.length} pasted images could not be loaded`,
          description: `Open each empty image in the article and upload the file yourself: ${failed.map((f) => f.alt || f.src.slice(0, 80)).join(' • ')}`,
        })
    }

    return [
      defineBehavior({
        on: 'deserialize.data',
        guard: ({ snapshot, event }) => {
          if (event.mimeType !== 'text/html') return false
          // A copied image file arrives without text. Sanity already uploads those.
          const data = event.originEvent.originEvent.dataTransfer
          if (data?.files.length && !data.getData('text/plain')) return false
          return htmlToBody(event.data, snapshot.context.schema, snapshot.context.keyGenerator) ?? false
        },
        actions: [
          ({ event }, { blocks, images }) => [
            raise({ type: 'deserialization.success', mimeType: 'text/html', data: blocks, originEvent: event.originEvent }),
            ...(images.length ? [effect(() => void upload(images))] : []),
          ],
        ],
      }),
    ]
  }, [editor, uploadFile, toast])

  return <BehaviorPlugin behaviors={behaviors} />
}

/** Added to the Article field in schemaTypes/post.ts. */
export function PastePlugin(props: PortableTextPluginsProps) {
  const client = useClient({ apiVersion })
  const uploadFile = useCallback(
    async (file: Blob) => (await client.assets.upload('image', file, { filename: `pasted.${file.type.split('/')[1]}` }))._id,
    [client],
  )
  return (
    <>
      {props.renderDefault(props)}
      <PasteBehaviors uploadFile={uploadFile} />
    </>
  )
}
