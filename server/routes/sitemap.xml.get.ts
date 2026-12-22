import { queryCollection } from '@nuxt/content/server'
import { cityPath } from '../../shared/routes'

/** A page: language -> path without language prefix, and language -> day of its last change, if known. */
interface Page { paths: Map<string, string>, updated: Map<string, string> }

const newest = (items: Array<{ updated?: string }>) => items.map(item => item.updated || '').sort().at(-1) || undefined

export default defineEventHandler(async (event) => {
  const { base, defaultLocale, locales } = siteConfig(event)

  // One entry per page: language -> path without language prefix (the path differs per language
  // for the sights and live-data pages).
  const query = queryCollection as any
  const pages: Page[] = []
  const add = (available: string[], path: (locale: string) => string, updated?: string) => pages.push({
    paths: new Map(available.map(locale => [locale, path(locale)])),
    updated: new Map(updated ? available.map(locale => [locale, updated]) : [])
  })

  const home: Page = { paths: new Map(locales.map(locale => [locale, '/'])), updated: new Map() }
  pages.push(home)
  const byPath = new Map<string, Page>()
  for (const locale of locales) {
    const doc: { updated?: string } | null = await query(event, `home_${locale}`).select('updated').first()
    if (doc?.updated) home.updated.set(locale, doc.updated)
    // Pages of the city plus the legal pages shipped with this layer.
    for (const name of [`pages_${locale}`, `legal_${locale}`]) {
      const docs: Array<{ path: string, updated?: string }> = await query(event, name).select('path', 'updated').all()
      for (const doc of docs) {
        const entry: Page = byPath.get(doc.path) || { paths: new Map(), updated: new Map() }
        // The city's own page comes first and wins over the legal page of the layer.
        if (entry.paths.has(locale)) continue
        entry.paths.set(locale, doc.path)
        if (doc.updated) entry.updated.set(locale, doc.updated)
        byPath.set(doc.path, entry)
      }
    }
  }
  pages.push(...byPath.values())

  // Overview pages change when one of their entries does.
  const live: Array<{ updated?: string }> = await query(event, 'liveData').select('updated').all()
  if (live.length > 0) add(locales, locale => cityPath('liveData', locale, defaultLocale), newest(live))

  const sights: Array<{ slug: string, page: boolean, texts: Record<string, unknown>, updated?: string }> =
    await query(event, 'sights').select('slug', 'page', 'texts', 'updated').all()
  const sightPages = sights.filter(item => item.page)
  if (sightPages.length > 0) add(locales, locale => cityPath('sights', locale, defaultLocale), newest(sights))
  for (const item of sightPages) {
    // A language without its own text shows another one and is kept out of the index.
    add(locales.filter(locale => item.texts?.[locale]), locale => `${cityPath('sights', locale, defaultLocale)}/${item.slug}`, item.updated)
  }

  const tours: Array<{ slug: string, updated?: string }> = await query(event, 'tours').select('slug', 'updated').all()
  if (tours.length > 0) add(locales, locale => cityPath('tours', locale, defaultLocale), newest(tours))
  for (const item of tours) add(locales, locale => `${cityPath('tours', locale, defaultLocale)}/${item.slug}`, item.updated)

  const href = (path: string, locale: string) => {
    const prefix = locale === defaultLocale ? '' : `/${locale}`
    return escapeXml(`${base}${prefix}${path === '/' && prefix ? '' : path}`)
  }

  const urls = pages.flatMap(({ paths: available, updated }) => {
    const alternates = [
      ...[...available].map(([locale, path]) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${href(path, locale)}"/>`),
      ...(available.has(defaultLocale)
        ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${href(available.get(defaultLocale)!, defaultLocale)}"/>`]
        : [])
    ]
    return [...available].map(([locale, path]) => [
      '  <url>',
      `    <loc>${href(path, locale)}</loc>`,
      ...(updated.has(locale) ? [`    <lastmod>${updated.get(locale)}</lastmod>`] : []),
      ...alternates,
      '  </url>'
    ].join('\n'))
  })

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    ''
  ].join('\n')
})
