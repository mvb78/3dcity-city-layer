import { queryCollection } from '@nuxt/content/server'
import { cityPath } from '../../shared/routes'

// Date this server started, i.e. the last deploy; every page ships with it as `lastmod`.
const LASTMOD = new Date().toISOString().slice(0, 10)

export default defineEventHandler(async (event) => {
  const { base, defaultLocale, locales } = siteConfig(event)

  // One entry per page: language -> path without language prefix (the path differs per language
  // for the sights and live-data pages).
  const pages: Array<Map<string, string>> = [new Map(locales.map(locale => [locale, '/']))]
  const byPath = new Map<string, Map<string, string>>()
  for (const locale of locales) {
    // Pages of the city plus the legal pages shipped with this layer.
    for (const name of [`pages_${locale}`, `legal_${locale}`]) {
      const docs: Array<{ path: string }> = await (queryCollection as any)(event, name).select('path').all()
      for (const doc of docs) {
        const entry = byPath.get(doc.path) || new Map<string, string>()
        entry.set(locale, doc.path)
        byPath.set(doc.path, entry)
      }
    }
  }
  pages.push(...byPath.values())

  const liveCount = Number(await (queryCollection as any)(event, 'liveData').count())
  if (liveCount > 0) {
    pages.push(new Map(locales.map(locale => [locale, cityPath('liveData', locale, defaultLocale)])))
  }

  const sights: Array<{ slug: string, page: boolean, texts: Record<string, unknown> }> =
    await (queryCollection as any)(event, 'sights').select('slug', 'page', 'texts').all()
  const sightPages = sights.filter(item => item.page)
  if (sightPages.length > 0) {
    pages.push(new Map(locales.map(locale => [locale, cityPath('sights', locale, defaultLocale)])))
  }
  for (const item of sightPages) {
    // A language without its own text shows German and is kept out of the index.
    const available = locales.filter(locale => item.texts?.[locale])
    pages.push(new Map(available.map(locale => [locale, `${cityPath('sights', locale, defaultLocale)}/${item.slug}`])))
  }

  const tours: Array<{ slug: string }> = await (queryCollection as any)(event, 'tours').select('slug').all()
  if (tours.length > 0) {
    pages.push(new Map(locales.map(locale => [locale, cityPath('tours', locale, defaultLocale)])))
    for (const item of tours) {
      pages.push(new Map(locales.map(locale => [locale, `${cityPath('tours', locale, defaultLocale)}/${item.slug}`])))
    }
  }

  const href = (path: string, locale: string) => {
    const prefix = locale === defaultLocale ? '' : `/${locale}`
    return escapeXml(`${base}${prefix}${path === '/' && prefix ? '' : path}`)
  }

  const urls = pages.flatMap((available) => {
    const alternates = [
      ...[...available].map(([locale, path]) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${href(path, locale)}"/>`),
      ...(available.has(defaultLocale)
        ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${href(available.get(defaultLocale)!, defaultLocale)}"/>`]
        : [])
    ]
    return [...available].map(([locale, path]) => [
      '  <url>',
      `    <loc>${href(path, locale)}</loc>`,
      `    <lastmod>${LASTMOD}</lastmod>`,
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
