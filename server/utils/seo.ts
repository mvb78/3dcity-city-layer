import type { H3Event } from 'h3'

interface I18nConfig {
  baseUrl?: string
  defaultLocale?: string
  locales?: Array<string | { code: string }>
}

/** Public origin and languages of this city website, taken from its `i18n` config. */
export function siteConfig(event: H3Event) {
  const i18n = useRuntimeConfig(event).public.i18n as I18nConfig
  const locales = (i18n.locales || []).map(locale => typeof locale === 'string' ? locale : locale.code)
  return {
    base: siteUrl(event),
    defaultLocale: i18n.defaultLocale || locales[0] || 'de',
    locales
  }
}

/** Origin without trailing slash; falls back to the request host when `i18n.baseUrl` is unset. */
export function siteUrl(event: H3Event): string {
  const i18n = useRuntimeConfig(event).public.i18n as I18nConfig
  return (i18n.baseUrl || getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin).replace(/\/+$/, '')
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
