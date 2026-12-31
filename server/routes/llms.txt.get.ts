import { queryCollection } from '@nuxt/content/server'
import type { CityHomeDoc, HighlightItem, SpecialItem } from '../../shared/types'
import type { SightItem, TourItem } from '../../shared/city-data'
import { cityPath } from '../../shared/routes'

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

  const sights: SightItem[] = (await query(event, 'sights').all())
    .filter((item: SightItem) => item.page).sort(byOrder)
  const tours: TourItem[] = (await query(event, 'tours').all()).sort(byOrder)
  const liveCount = Number(await query(event, 'liveData').count())
  const prefix = lang === defaultLocale ? '' : `/${lang}`
  const sightsIndex = `${base}${prefix}${cityPath('sights', lang, defaultLocale)}`
  const toursIndex = `${base}${prefix}${cityPath('tours', lang, defaultLocale)}`
  const liveIndex = `${base}${prefix}${cityPath('liveData', lang, defaultLocale)}`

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
    ...(sights.length > 0
      ? [
          '## Sights',
          '',
          `- [All sights](${sightsIndex}): directory by category with a link into the 3D world for every place`,
          ...sights.map(item => `- [${item.name[lang] || item.name.de}](${sightsIndex}/${item.slug}): ${item.kind[lang] || item.kind.de}`),
          ''
        ]
      : []),
    ...(tours.length > 0
      ? [
          '## Tours',
          '',
          `- [All tours](${toursIndex}): day route and guided tours through the city with stops, route and links into the 3D world`,
          ...tours.map(item => `- [${item.title[lang] || item.title.de}](${toursIndex}/${item.slug}): ${item.sub[lang] || item.sub.de}, ${item.stops.length} stops, ${item.day ? `route through the real city, about ${item.minutes} min of walking (first stop in 3D` : `about ${item.minutes} min on foot (start in the 3D world`}: ${world}/?${item.worldQuery}&lang=${lang})`),
          ''
        ]
      : []),
    ...(liveCount > 0
      ? [
          '## Live data',
          '',
          `- [The city in real time](${liveIndex}): every live data feed of the 3D world with source, licence and update interval`,
          ''
        ]
      : []),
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
