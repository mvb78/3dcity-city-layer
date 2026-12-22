/** Introductions of Wikipedia articles (CC BY-SA 4.0), one request per language and 20 articles. */
import { setTimeout as sleep } from 'node:timers/promises'

/** Longest text taken from an introduction, cut at the end of a sentence. */
const LIMIT = 1600

export function lead(text, limit = LIMIT) {
  const clean = String(text || '').split('\n').map(p => p.trim()).filter(Boolean).join('\n')
  if (clean.length <= limit) return clean
  const cut = clean.slice(0, limit)
  const end = Math.max(...['. ', '.\n', '! ', '? '].map(mark => cut.lastIndexOf(mark)))
  return end > limit / 3 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, ' …')
}

async function ask(lang, titles) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'extracts|info|pageprops', exintro: '1',
    explaintext: '1', exlimit: 'max', inprop: 'url', ppprop: 'wikibase_item|disambiguation', titles: titles.join('|')
  })
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?${query}`, {
      headers: { 'user-agent': 'city-sights-sync/1.0' }, signal: AbortSignal.timeout(30000)
    })
    if (r.ok) return (await r.json()).query
    if (r.status !== 429 || attempt === 4) throw new Error(`Wikipedia (${lang}): HTTP ${r.status}`)
    await sleep(5000 * attempt)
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
