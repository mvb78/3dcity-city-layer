#!/usr/bin/env node
/**
 * Pictures of the tour stops from the running 3D world, always with ?gfx=max:
 *
 *   node capture-tours.mjs --world=https://world.aachen.3dcity.live [--only=tour-slug] [--stops=3,4]
 *
 * Reads content/9.tours (sync-world.mjs) and writes public/images/tours/<tour>-<n>.webp (1280x720) and
 * <tour>-<n>-s.webp (480x270). The camera stands where the tour stops (`at`) and looks at the sight (`look`),
 * the same view the visitor gets in the world. `query` of a tour in tours.config.json (e.g. `hour=21.5` for a
 * night tour) is added. Run sync-world.mjs again afterwards. Needs Google Chrome and a real GPU.
 */
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, sleep } from './chrome.mjs'

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split(/=(.*)/s)))
const WORLD = String(args.world || '').replace(/\/+$/, '')
if (!WORLD) throw new Error('--world=https://world.<city>.3dcity.live is missing')
const only = args.only?.split(',')
const OUT = 'public/images/tours'
fs.mkdirSync(OUT, { recursive: true })

const config = fs.existsSync('tours.config.json') ? JSON.parse(fs.readFileSync('tours.config.json', 'utf8')) : {}
const tours = fs.readdirSync('content/9.tours').filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join('content/9.tours', f), 'utf8')))
  // Day routes show the pictures of their sights.
  .filter(t => !t.day)
  .filter(t => !only || only.includes(t.slug))

// A clear September noon without market stalls and other visitors, unless the tour sets its own time.
const BASE = { gfx: 'max', look: 'postkarte', hour: '13.5', season: 'summer', wx: 'dry', sky: 'fair', planes: '0', vig: '0', xmas: '0', mp: '0', lang: 'de' }
const stops = args.stops?.split(',').map(Number)
const jobs = tours.flatMap(t => t.stops.map((stop, i) => ({ t, stop, i }))).filter(j => !stops || stops.includes(j.i + 1))

/** Runs in the page: puts the camera at the stop, looking at the sight, without walking physics. */
function setView(v) {
  const { player, world } = window.__aachen
  const x = v.e - world.originE, z = world.originN - v.n
  player.free = true
  player.velocity.set(0, 0, 0)
  player.position.set(x, player.floorAt(x, z) + 1.7, z)
  player.yaw = v.yaw
  player.pitch = v.pitch
}

/** Runs in the page: only the picture, no menus, tour cards and info boards. */
function cleanStage() {
  const a = window.__aachen
  const style = document.createElement('style')
  style.textContent = 'body *{visibility:hidden!important} canvas.stage{visibility:visible!important}'
  document.head.append(style)
  a.renderer.domElement.classList.add('stage')
  a.scene.getObjectByName('sights')?.traverse((o) => { o.visible = false })
}

const chrome = await launchChrome({ port: 9342 })
const failed = []
async function worker() {
  const page = await chrome.tab(1280, 720)
  for (let job; (job = jobs.shift());) {
    const { t, stop, i } = job
    const t0 = Date.now()
    try {
      const view = {
        e: stop.at.e, n: stop.at.n,
        yaw: Math.round(Math.atan2(stop.at.e - stop.look.e, stop.look.n - stop.at.n) * 1000) / 1000,
        pitch: 0.1,
        // Another direction or height for a stop whose standing point looks at a wall: tours.config.json
        // { "<tour id>": { "views": { "<stop number>": { "yaw": -0.42, "pitch": 0.1 } } } }
        ...config[t.id]?.views?.[i + 1]
      }
      const query = new URLSearchParams({ ...BASE, ...Object.fromEntries(new URLSearchParams(config[t.id]?.query || '')), e: stop.at.e, n: stop.at.n, yaw: view.yaw })
      await page.send('Page.navigate', { url: `${WORLD}/?${query}` })
      await sleep(400)
      if (!await page.waitFor('!!window.__aachen?.player && document.getElementById("loadbox")?.classList.contains("gone") === true', 90000)) throw new Error('world did not load')
      await page.evaluate(`document.getElementById('start-btn')?.click(); (${cleanStage})()`)
      await page.evaluate(`(${setView})(${JSON.stringify(view)})`)
      await sleep(1200)
      await page.waitFor('!document.getElementById("loadpill")?.classList.contains("on")', 25000)
      await page.evaluate(`(${cleanStage})(); (${setView})(${JSON.stringify(view)})`)
      await sleep(1300)
      const name = path.join(OUT, `${t.slug}-${i + 1}`)
      await page.shot(`${name}.webp`)
      await page.shot(`${name}-s.webp`, { scale: 0.375, quality: 78 })
      console.log(`ok ${t.slug} ${i + 1} ${((Date.now() - t0) / 1000).toFixed(1)} s`)
    } catch (err) {
      failed.push(`${t.slug}-${i + 1}`)
      console.error(`failed ${t.slug} ${i + 1}: ${err.message}`)
    }
  }
}
const total = jobs.length
await Promise.all([worker(), worker(), worker()])
await chrome.close()
console.log(`${total - failed.length} of ${total} pictures`)
process.exit(failed.length ? 1 : 0)
