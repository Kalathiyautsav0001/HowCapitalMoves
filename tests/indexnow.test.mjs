import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

test('IndexNow key file in public/ matches the key in lib/indexnow.ts', () => {
  const files = readdirSync('public').filter((f) => /^[a-f0-9]{32}\.txt$/.test(f))
  assert.equal(files.length, 1, 'exactly one key file')
  const key = files[0].slice(0, -4)
  assert.equal(readFileSync(`public/${files[0]}`, 'utf8').trim(), key)
  assert.match(readFileSync('lib/indexnow.ts', 'utf8'), new RegExp(`INDEXNOW_KEY = '${key}'`))
})

test('the daily IndexNow cron points at an existing route', () => {
  const { crons } = JSON.parse(readFileSync('vercel.json', 'utf8'))
  assert.ok(crons.some((c) => c.path === '/api/indexnow'))
  assert.ok(readdirSync('app/api/indexnow').includes('route.ts'))
})
