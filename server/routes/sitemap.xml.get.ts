import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const { base, defaultLocale, locales } = siteConfig(event)

  // Path without language prefix -> languages the page exists in.
  const pages = new Map<string, Set<string>>([['/', new Set(locales)]])
  for (const locale of locales) {
    // Pages of the city plus the legal pages shipped with this layer.
    for (const name of [`pages_${locale}`, `legal_${locale}`]) {
      const docs: Array<{ path: string }> = await (queryCollection as any)(event, name).select('path').all()
      for (const doc of docs) {
        pages.set(doc.path, (pages.get(doc.path) || new Set()).add(locale))
      }
    }
  }

  const href = (path: string, locale: string) => {
    const prefix = locale === defaultLocale ? '' : `/${locale}`
    return escapeXml(`${base}${prefix}${path === '/' && prefix ? '' : path}`)
  }

  const urls = [...pages].flatMap(([path, available]) => {
    const alternates = [
      ...[...available].map(locale => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${href(path, locale)}"/>`),
      ...(available.has(defaultLocale)
        ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${href(path, defaultLocale)}"/>`]
        : [])
    ]
    return [...available].map(locale => [
      '  <url>',
      `    <loc>${href(path, locale)}</loc>`,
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
