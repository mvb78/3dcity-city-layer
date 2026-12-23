/** Introductions of Wikipedia articles (CC BY-SA 4.0), one request per language and 20 articles. */
import fs from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

/** Longest text taken from an introduction, cut at the end of a sentence. */
const LIMIT = 1600
/** A text under TARGET words is filled up with paragraphs from the body of the article, to at most MAX. */
const TARGET = 120, MAX = 180
/** Sections that hold no running text about the place. */
const SKIP = /^(literatur|weblinks|einzelnachweise|quellen|siehe auch|anmerkungen|galerie|bildergalerie|references|external links|further reading|see also|notes|bibliography|gallery|sources|bronnen|zie ook|externe links?|literatuur|referenties|voetnoten|fotogalerij|trivia|références|voir aussi|liens externes|bibliographie|notes et références|annexes)\b/i

const words = text => text.split(/\s+/).filter(Boolean).length

export function lead(text, limit = LIMIT) {
  const clean = String(text || '').split('\n').map(p => p.trim()).filter(Boolean).join('\n')
  if (clean.length <= limit) return clean
  const cut = clean.slice(0, limit)
  const end = Math.max(...['. ', '.\n', '! ', '? '].map(mark => cut.lastIndexOf(mark)))
  return end > limit / 3 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, ' …')
}

/**
 * @param intro the text the page has so far, @param full the whole article as plain text with "== heading ==" lines.
 * @returns the intro, followed by whole paragraphs of the body until TARGET words are reached.
 */
export function fill(intro, full) {
  const out = [intro]
  let count = words(intro), skip = false, body = false
  for (const line of String(full || '').split('\n').map(p => p.trim())) {
    if (count >= TARGET) break
    const heading = line.match(/^(=+)\s*(.*?)\s*=+$/)
    if (heading) {
      body = true
      if (heading[1].length === 2) skip = SKIP.test(heading[2])
      continue
    }
    // Only running text: no captions, list items or lines that lead into a list.
    if (!body || skip || words(line) < 20 || !/[.!?][”"»“)]?$/.test(line)) continue
    let part = line
    if (count + words(part) > MAX) {
      const sentences = part.split(/(?<=[^\d\s.]{3}[.!?])\s+(?=\p{Lu})/u)
      part = ''
      for (const s of sentences) {
        if (part && count + words(`${part} ${s}`) > MAX) break
        part = part ? `${part} ${s}` : s
      }
    }
    out.push(part)
    count += words(part)
  }
  return out.join('\n')
}

async function ask(lang, titles, extra = { exintro: '1', exlimit: 'max' }) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'extracts|info|pageprops',
    explaintext: '1', inprop: 'url', ppprop: 'wikibase_item|disambiguation', titles: titles.join('|'), ...extra
  })
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?${query}`, {
      headers: { 'user-agent': 'city-sights-sync/1.0' }, signal: AbortSignal.timeout(30000)
    })
    const answer = r.ok ? await r.json() : null
    if (answer?.query) return answer.query
    if ((!r.ok && r.status !== 429 && r.status < 500) || attempt === 10) throw new Error(`Wikipedia (${lang}): ${answer?.error?.code || `HTTP ${r.status}`}`)
    await sleep(Math.max(5000 * attempt, 1000 * Number(r.headers.get('retry-after') || 0)))
  }
}

/**
 * @param wanted [[lang, title], …]
 * @returns Map "lang:title" -> { title, text, url, rev, qid }. A missing article, a redirect to another
 * article or a disambiguation page is an error: the page would show the text of something else.
 */
export async function fetchArticles(wanted) {
  const byLang = new Map()
  for (const [lang, title] of wanted) byLang.set(lang, (byLang.get(lang) || new Set()).add(title))
  const found = new Map()
  await Promise.all([...byLang].map(async ([lang, set]) => {
    const titles = [...set]
    for (let i = 0; i < titles.length; i += 20) {
      const answer = await ask(lang, titles.slice(i, i + 20))
      for (const page of answer.pages) {
        const text = lead(page.extract)
        if (page.missing || !text || page.pageprops?.disambiguation !== undefined || !set.has(page.title)) continue
        found.set(`${lang}:${page.title}`, { title: page.title, text, url: page.fullurl, rev: page.lastrevid, qid: page.pageprops?.wikibase_item })
      }
    }
    const lost = titles.filter(title => !found.has(`${lang}:${title}`))
    if (lost.length) throw new Error(`Wikipedia (${lang}): no article with exactly this title: ${lost.join(', ')}`)
  }))
  return found
}

/**
 * The introduction of one article, filled up from its body when it is short. One request per article, only
 * when needed; the article is kept in .data/wikipedia/ by revision, so the next run asks only for changed ones.
 */
export async function fillFromArticle(lang, title, intro, rev) {
  if (words(intro) >= TARGET) return intro
  const file = rev ? `.data/wikipedia/${lang}-${rev}.txt` : null
  if (file && fs.existsSync(file)) return fill(intro, fs.readFileSync(file, 'utf8'))
  await sleep(1500)
  const full = (await ask(lang, [title], { exsectionformat: 'wiki' })).pages[0].extract || ''
  if (file) {
    fs.mkdirSync('.data/wikipedia', { recursive: true })
    fs.writeFileSync(file, full)
  }
  return fill(intro, full)
}
