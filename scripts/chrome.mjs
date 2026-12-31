/** Minimal DevTools client for a headless Chrome on the real GPU (Node >= 22, no dependencies). */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function launchChrome({ port = 9340, bin = process.env.CHROME || 'google-chrome' } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), '3dcity-chrome-'))
  const child = spawn(bin, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--hide-scrollbars',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    'about:blank'
  ], { stdio: 'ignore' })
  for (let i = 0; ; i++) {
    try { await fetch(`http://127.0.0.1:${port}/json/version`); break }
    catch (e) { if (i > 100) throw e; await sleep(200) }
  }
  async function tab(width, height) {
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise(r => ws.addEventListener('open', r, { once: true }))
    let id = 0
    const pending = new Map()
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data)
      pending.get(m.id)?.(m)
      pending.delete(m.id)
    })
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      pending.set(++id, m => m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result))
      ws.send(JSON.stringify({ id, method, params }))
    })
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    }
    const waitFor = async (expression, ms) => {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(250)) if (await evaluate(expression).catch(() => false)) return true
      return false
    }
    /** PNG or WebP of the page; `scale` < 1 makes a thumbnail. */
    const shot = async (file, { format = 'webp', quality = 82, scale = 1 } = {}) => {
      // Headless Chrome now and then returns a single colour (a black sight card); such a picture
      // compresses to about a byte per 160 pixels, a real view of the world to many times that.
      const smallest = format === 'webp' ? width * height * scale * scale / 100 : 0
      for (let attempt = 1; ; attempt++) {
        const { data } = await send('Page.captureScreenshot', { format, ...(format === 'webp' ? { quality } : {}), clip: { x: 0, y: 0, width, height, scale } })
        const picture = Buffer.from(data, 'base64')
        if (picture.length >= smallest) return fs.writeFileSync(file, picture)
        if (attempt === 3) throw new Error(`blank screenshot: ${file}`)
        await sleep(1500)
      }
    }
    await send('Page.enable')
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    await send('Emulation.setFocusEmulationEnabled', { enabled: true })
    return { send, evaluate, waitFor, shot }
  }
  const close = async () => {
    child.kill()
    await new Promise(r => child.once('exit', r))
    await sleep(500) // Chrome's helper processes still write to the profile for a moment
    try { fs.rmSync(profile, { recursive: true, force: true }) } catch { /* left in the temp folder */ }
  }
  return { tab, close }
}
