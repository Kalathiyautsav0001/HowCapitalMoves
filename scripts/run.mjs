/**
 * Runs a local tool: `node scripts/run.mjs next dev`.
 *
 * Windows antivirus apps often re-sign HTTPS traffic with their own certificate, which Node rejects by
 * default, so the site could not reach Sanity. NODE_USE_SYSTEM_CA makes Node also trust the operating
 * system's certificate store. Certificate checks stay on.
 */
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const [tool, ...args] = process.argv.slice(2)
const dir = join(import.meta.dirname, '..', 'node_modules', tool)
const { bin } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
const entry = join(dir, typeof bin === 'string' ? bin : bin[tool])

const child = spawn(process.execPath, [entry, ...args], { stdio: 'inherit', env: { NODE_USE_SYSTEM_CA: '1', ...process.env } })
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('exit', (code) => process.exit(code ?? 1))
