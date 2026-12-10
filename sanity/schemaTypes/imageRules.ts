import type { ValidationContext } from 'sanity'
import { apiVersion } from '../env'

const MAX_MB = 10

/** File types offered in every image upload dialog. */
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif'
const ALLOWED = IMAGE_ACCEPT.split(',')

type ImageValue = { asset?: { _ref?: string }; alt?: string }

/** Blocks publishing images that are the wrong type, too heavy, or missing alt text. */
export async function checkImage(value: unknown, context: ValidationContext): Promise<true | string> {
  const image = value as ImageValue | undefined
  const ref = image?.asset?._ref
  if (!ref) return true
  if (!image?.alt?.trim()) return 'Add alt text: describe the image for Google and screen readers.'
  const asset = await context
    .getClient({ apiVersion })
    .fetch<{ size?: number; mimeType?: string } | null>('*[_id == $ref][0]{ size, mimeType }', { ref })
  if (asset?.mimeType && !ALLOWED.includes(asset.mimeType)) return 'Use a JPG, PNG, WebP, AVIF or GIF image.'
  if (asset?.size && asset.size > MAX_MB * 1024 * 1024) return `Image is too large. Keep it under ${MAX_MB} MB.`
  return true
}
