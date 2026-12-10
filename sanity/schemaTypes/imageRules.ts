import type { ValidationContext } from 'sanity'
import { apiVersion } from '../env'

export const MAX_IMAGE_MB = 10

/** File types offered in every image upload dialog. */
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif'
export const ALLOWED_IMAGES = IMAGE_ACCEPT.split(',')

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
  if (asset?.mimeType && !ALLOWED_IMAGES.includes(asset.mimeType)) return 'Use a JPG, PNG, WebP, AVIF or GIF image.'
  if (asset?.size && asset.size > MAX_IMAGE_MB * 1024 * 1024) return `Image is too large. Keep it under ${MAX_IMAGE_MB} MB.`
  return true
}

/** An article image with no file yet, e.g. a pasted chart that could not be loaded. Readers never see it. */
export function checkImageFile(value: unknown): true | string {
  const image = value as ImageValue | undefined
  if (!image || image.asset?._ref) return true
  return `This image has no file, so readers will not see it. Upload it here${image.alt ? `: ${image.alt}` : '.'}`
}
