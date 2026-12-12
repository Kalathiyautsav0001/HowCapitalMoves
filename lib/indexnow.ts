/**
 * IndexNow: tells Bing (and other engines that support it, such as Yandex, Naver and Seznam) that pages
 * are new or changed, so they crawl them within minutes instead of days. Google does not use IndexNow;
 * it reads the sitemap.
 *
 * The key is public by design: search engines check it against public/<key>.txt on this site.
 */
import { site } from './site'

export const INDEXNOW_KEY = '4ef275476047f11993452993a059ce64'

export async function submitToIndexNow(urls: string[]): Promise<{ ok: boolean; status: number; count: number }> {
  const urlList = [...new Set(urls)].filter((u) => u.startsWith(site.url)).slice(0, 10_000)
  if (!urlList.length) return { ok: true, status: 0, count: 0 }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(site.url).host, key: INDEXNOW_KEY, keyLocation: `${site.url}/${INDEXNOW_KEY}.txt`, urlList }),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  })
  // 200 = accepted, 202 = accepted and the key is still being checked.
  return { ok: res.status === 200 || res.status === 202, status: res.status, count: urlList.length }
}
