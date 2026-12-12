/**
 * Sends every page in the live sitemap to IndexNow (Bing and others) in one go.
 *   npm run indexnow:all
 * Use it once after setting up, or after big changes. Day to day, the daily cron in vercel.json does it.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://howcapitalmoves.vercel.app').replace(/\/$/, '')
const keyFile = readdirSync(join(import.meta.dirname, '..', 'public')).find((f) => /^[a-f0-9]{32}\.txt$/.test(f))
if (!keyFile) throw new Error('No IndexNow key file found in public/')
const key = keyFile.slice(0, -4)

const live = await fetch(`${site}/${keyFile}`).then((r) => r.text())
if (live.trim() !== key) throw new Error(`The key file is not live yet at ${site}/${keyFile}. Push and wait for the deploy first.`)

const xml = await fetch(`${site}/sitemap.xml`).then((r) => r.text())
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${keyFile}`, urlList }),
})
console.log(`IndexNow answered ${res.status} for ${urlList.length} pages${res.status === 200 || res.status === 202 ? ' (accepted)' : ''}`)
if (res.status >= 300) console.log(await res.text())
