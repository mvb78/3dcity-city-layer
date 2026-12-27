#!/usr/bin/env node
/**
 * Pictures of the sights from the running 3D world, always with ?gfx=max:
 *
 *   node capture-sights.mjs --world=https://world.aachen.3dcity.live [--only=slug,slug]
 *   node capture-sights.mjs --world=… --candidates=/tmp/views    several views per sight to choose from
 *
 * Writes public/images/sights/<slug>.webp (1280x720) and <slug>-s.webp (480x270). The camera stands
 * on a footpath with a free line to the sight. To pick another view, copy the `view` a candidate
 * prints into sights.config.json. Needs Google Chrome and a real GPU.
 */
import fs from 'node:fs'
import path from 'node:path'
import { launchChrome, sleep } from './chrome.mjs'

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split(/=(.*)/s)))
const WORLD = String(args.world || '').replace(/\/+$/, '')
if (!WORLD) throw new Error('--world=https://world.<city>.3dcity.live is missing')
const only = args.only?.split(',')
const candidates = args.candidates
const OUT = candidates || 'public/images/sights'
fs.mkdirSync(OUT, { recursive: true })

const config = fs.existsSync('sights.config.json') ? JSON.parse(fs.readFileSync('sights.config.json', 'utf8')) : {}
const sights = fs.readdirSync('content/7.sights').filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join('content/7.sights', f), 'utf8')))
  .filter(s => s.page && config[s.slug]?.image !== false && (!only || only.includes(s.slug)))

// A sunny September noon under a blue sky (link previews show these pictures), without market stalls and other visitors: comparable pictures all year round.
const QUERY = 'gfx=max&look=postkarte&hour=13.5&season=summer&wx=dry&sky=fair&planes=0&xmas=0&mp=0&vig=0&lang=de'
const SMALL = new Set(['fountains', 'art', 'memorials'])

/** Runs in the page: footpath points around the sight, best views first. */
async function findViews(e, n, small) {
  const a = window.__aachen
  const { originE, originN } = a.world
  const d = await (await fetch('/walkways.json')).json()
  const tx = e - originE, tz = originN - n
  const [near, far, ideal] = small ? [4, 22, 8] : [18, 110, 50]
  const register = await fetch('/trees.json').then(r => r.ok ? r.json() : null).catch(() => null)
  const trees = (register?.trees || []).map(([de, dn, , crown]) => [register.origin[0] + de - originE, originN - register.origin[1] - dn, (crown || 6) / 2 + 1])
    .filter(t => Math.hypot(t[0] - tx, t[1] - tz) < far + 20)
  const points = []
  for (const [i, j] of d.edges) {
    const [e1, n1] = d.nodes[i], [e2, n2] = d.nodes[j]
    if (Math.min(Math.hypot(e1 - e, n1 - n), Math.hypot(e2 - e, n2 - n)) > far + 60) continue
    const steps = Math.max(1, Math.ceil(Math.hypot(e2 - e1, n2 - n1) / 3))
    for (let s = 0; s <= steps; s++) points.push([e1 + (e2 - e1) * s / steps - originE, originN - (n1 + (n2 - n1) * s / steps)])
  }
  const scored = []
  for (const [x, z] of points) {
    const dist = Math.hypot(tx - x, tz - z)
    if (dist < near || dist > far) continue
    const clear = a.world.rayClear(x, z, tx, tz)
    const gap = dist - clear // the sight's own depth when the ray ends on its wall
    if (clear < near / 2 || gap > (small ? 6 : 35)) continue
    // Free view to both sides, so no corner fills half of the picture.
    const dir = Math.atan2(tz - z, tx - x)
    const side = [-0.35, 0.35].map(o => Math.min(clear, a.world.rayClear(x, z, x + Math.cos(dir + o) * clear, z + Math.sin(dir + o) * clear)) / clear)
    const sun = (tz - z) < 0 ? 0.25 : 0 // looking north: the sun is behind the camera
    // Trees between the camera and the sight.
    const ux = (tx - x) / dist, uz = (tz - z) / dist
    const hidden = trees.filter(([a1, b1, r]) => {
      const t = Math.max(0, Math.min(clear, (a1 - x) * ux + (b1 - z) * uz))
      return Math.hypot(x + ux * t - a1, z + uz * t - b1) < r
    }).length
    scored.push({ x, z, dir, dist, score: (small ? -gap / 3 : 0) - 0.8 * Math.min(3, hidden) + side[0] + side[1] + sun - Math.abs((small ? dist : clear) - ideal * (small ? 1 : 0.7)) / ideal })
  }
  scored.sort((p, q) => q.score - p.score)
  const views = []
  for (const s of scored) {
    if (views.some(v => Math.abs(Math.atan2(Math.sin(v.dir - s.dir), Math.cos(v.dir - s.dir))) < 0.6 && Math.abs(v.dist - s.dist) < ideal / 2)) continue
    views.push(s)
    if (views.length === 4) break
  }
  return views.map(v => ({
    e: Math.round((v.x + originE) * 10) / 10, n: Math.round((originN - v.z) * 10) / 10,
    up: small ? 0.3 : 3, yaw: Math.round(Math.atan2(-(tx - v.x), -(tz - v.z)) * 1000) / 1000, pitch: small ? -0.04 : 0.14
  }))
}

/** Runs in the page: puts the camera there, without walking physics. */
function setView(v) {
  const { player, world } = window.__aachen
  const x = v.e - world.originE, z = world.originN - v.n
  player.free = true
  player.velocity.set(0, 0, 0)
  player.position.set(x, player.floorAt(x, z) + 1.7 + v.up, z)
  player.yaw = v.yaw
  player.pitch = v.pitch
}

/** Runs in the page: only the picture, no menus and no info boards. */
function cleanStage() {
  const a = window.__aachen
  const style = document.createElement('style')
  style.textContent = 'body *{visibility:hidden!important} canvas.stage{visibility:visible!important}'
  document.head.append(style)
  a.renderer.domElement.classList.add('stage')
  a.scene.getObjectByName('sights')?.traverse((o) => { o.visible = false })
}

const chrome = await launchChrome()
const queue = [...sights]
const failed = []
async function worker() {
  const page = await chrome.tab(1280, 720)
  for (let s; (s = queue.shift());) {
    const t0 = Date.now()
    try {
      await page.send('Page.navigate', { url: `${WORLD}/?poi=${s.slug}&${QUERY}` })
      await sleep(400)
      if (!await page.waitFor('!!window.__aachen?.player && document.getElementById("loadbox")?.classList.contains("gone") === true', 60000)) throw new Error('world did not load')
      await page.evaluate(`document.getElementById('start-btn')?.click(); (${cleanStage})()`)
      let views = config[s.slug]?.view ? [config[s.slug].view] : await page.evaluate(`(${findViews})(${s.e}, ${s.n}, ${SMALL.has(s.category)})`)
      if (!views.length) throw new Error('no free view found, set `view` by hand')
      if (!candidates) views = views.slice(0, 1)
      for (const [i, v] of views.entries()) {
        await page.evaluate(`(${setView})(${JSON.stringify(v)})`)
        await sleep(1200)
        await page.waitFor('!document.getElementById("loadpill")?.classList.contains("on")', 25000)
        await page.evaluate(`(${cleanStage})(); (${setView})(${JSON.stringify(v)})`)
        await sleep(1300)
        const name = path.join(OUT, candidates ? `${s.slug}.${i}` : s.slug)
        if (!candidates) await page.shot(`${name}.webp`)
        await page.shot(candidates ? `${name}.webp` : `${name}-s.webp`, { scale: 0.375, quality: 78 })
        if (candidates) console.log(`${s.slug}.${i} ${JSON.stringify(v)}`)
      }
      console.log(`ok ${s.slug} ${((Date.now() - t0) / 1000).toFixed(1)} s`)
    } catch (err) {
      failed.push(s.slug)
      console.error(`failed ${s.slug}: ${err.message}`)
    }
  }
}
await Promise.all([worker(), worker(), worker()])
await chrome.close()
console.log(`${sights.length - failed.length} of ${sights.length} sights`)
process.exit(failed.length ? 1 : 0)
