import { queryCollection } from '@nuxt/content/server'
import type { CityHomeDoc, HighlightItem, SpecialItem } from '../../shared/types'

const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 10) - (b.order ?? 10)

export default defineEventHandler(async (event) => {
  const { base, defaultLocale, locales } = siteConfig(event)
  const config = useRuntimeConfig(event)
  const world = (config.public.engineUrl || '').replace(/\/+$/, '')
  const portal = (config.public.portalUrl || 'https://3dcity.live').replace(/\/+$/, '')
  // English is the common denominator for LLM agents; fall back to the city's own language.
  const lang = locales.includes('en') ? 'en' : defaultLocale
  const query = queryCollection as any

  const home: CityHomeDoc | null = await query(event, `home_${lang}`).first()
  const highlights: HighlightItem[] = (await query(event, 'highlights').all())
    .filter((item: HighlightItem) => item.visible !== false).sort(byOrder)
  // Seasonal markets are announced by the 3D world itself while they are open.
  const specials: SpecialItem[] = (await query(event, 'specials').all())
    .filter((item: SpecialItem) => item.visible !== false && item.kind !== 'xmas').sort(byOrder)

  const lines = [
    `# ${home?.hero.heading || '3DCITY.LIVE'}`,
    '',
    `> ${home?.description || ''}`,
    '',
    `Website of a walkable 3D city on 3DCITY.LIVE. The 3D world runs in the browser (WebGL) without login: ${world}/?lang=${lang}`,
    '',
    '## 3D world',
    '',
    `- [Places and deep links](${world}/llms.txt): index of the sights in the 3D world, each with a description and a link that opens the world at that place`,
    ...specials.map(item => `- [${item.title[lang]}](${world}/?${item.worldQuery ? `${item.worldQuery}&` : ''}lang=${lang}): ${item.description[lang]}`),
    '',
    '## What the city offers',
    '',
    ...highlights.map(item => `- **${item.title[lang]}**: ${item.description[lang]}`),
    '',
    '## Languages',
    '',
    ...locales.map(locale => `- [${locale}](${base}${locale === defaultLocale ? '/' : `/${locale}`})`),
    '',
    '## Optional',
    '',
    `- [3DCITY.LIVE](${portal}/llms.txt): overview of all cities`,
    ''
  ]

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return lines.join('\n')
})
