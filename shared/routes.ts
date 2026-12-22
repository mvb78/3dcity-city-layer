/**
 * Localised paths of the pages the layer adds. Used by the i18n config (route names
 * `live-data`, `sights`, `sights-slug`, `tours`, `tours-slug`) and by the server routes (sitemap, llms.txt).
 */
export const CITY_PATHS = {
  liveData: {
    de: '/live-daten',
    en: '/live-data',
    fr: '/donnees-en-direct',
    nl: '/live-data'
  },
  sights: {
    de: '/sehenswuerdigkeiten',
    en: '/sights',
    fr: '/curiosites',
    nl: '/bezienswaardigheden'
  },
  tours: {
    de: '/touren',
    en: '/tours',
    fr: '/visites',
    nl: '/tours'
  }
} as const satisfies Record<string, Record<string, string>>

/** Page-name -> path per language for `i18n.pages` (customRoutes: 'config'). */
export const CITY_I18N_PAGES: Record<string, Record<string, string>> = {
  'live-data': { ...CITY_PATHS.liveData },
  'sights': { ...CITY_PATHS.sights },
  'sights-slug': Object.fromEntries(
    Object.entries(CITY_PATHS.sights).map(([code, path]) => [code, `${path}/[slug]`])
  ),
  'tours': { ...CITY_PATHS.tours },
  'tours-slug': Object.fromEntries(
    Object.entries(CITY_PATHS.tours).map(([code, path]) => [code, `${path}/[slug]`])
  )
}

export function cityPath(kind: keyof typeof CITY_PATHS, locale: string, fallback = 'de'): string {
  const table = CITY_PATHS[kind] as Record<string, string>
  return table[locale] ?? table[fallback]!
}
