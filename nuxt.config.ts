import { fileURLToPath } from 'node:url'
import { CITY_I18N_PAGES } from './shared/routes'

const layerCss = fileURLToPath(new URL('./app/assets/css/main.css', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-09-01',
  modules: [
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/i18n'
  ],
  devtools: { enabled: false },
  css: [layerCss],
  colorMode: {
    preference: 'light',
    fallback: 'light',
    classSuffix: ''
  },
  runtimeConfig: {
    public: {
      // Display name of the city for the sights and live-data pages; derived from the engine URL when empty.
      cityName: process.env.NUXT_PUBLIC_CITY_NAME || '',
      // Name in other languages where it differs, e.g. { fr: 'Aix-la-Chapelle', nl: 'Aken' }.
      cityNames: {} as Record<string, string>,
      engineUrl: process.env.NUXT_PUBLIC_ENGINE_URL || 'http://localhost:5173',
      portalUrl: process.env.NUXT_PUBLIC_PORTAL_URL || (process.env.NODE_ENV === 'production' ? 'https://3dcity.live' : 'http://localhost:3030')
    }
  },
  app: {
    head: {
      meta: [
        { name: 'theme-color', content: '#dcedf9' }
      ],
      link: [
        { rel: 'icon', href: '/icons/icon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/favicon.ico', type: 'image/x-icon' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ]
    }
  },
  icon: {
    clientBundle: {
      scan: true,
      icons: [
        'lucide:arrow-left',
        'lucide:activity',
        'lucide:users',
        'lucide:building-2',
        'lucide:leaf',
        'lucide:cloud-rain',
        'lucide:sun',
        'lucide:droplets',
        'lucide:thermometer',
        'lucide:tram-front',
        'lucide:ship',
        'lucide:car',
        'lucide:compass',
        'lucide:map-pin',
        'lucide:zap',
        'lucide:wind',
        'lucide:utensils',
        'lucide:trophy',
        'lucide:triangle-alert',
        'lucide:trash-2',
        'lucide:train-front',
        'lucide:traffic-cone',
        'lucide:square-parking',
        'lucide:plane',
        'lucide:flower',
        'lucide:calendar-days',
        'lucide:bike',
        'lucide:arrow-up-right',
        'lucide:award',
        'lucide:bus',
        'lucide:chevron-right',
        'lucide:camera',
        'lucide:cloud-sun',
        'lucide:database',
        'lucide:expand',
        'lucide:external-link',
        'lucide:file-text',
        'lucide:footprints',
        'lucide:home',
        'lucide:images',
        'lucide:info',
        'lucide:keyboard',
        'lucide:landmark',
        'lucide:layout-grid',
        'lucide:map',
        'lucide:play',
        'lucide:radio',
        'lucide:sparkles',
        'lucide:star',
        'lucide:trees',
        'lucide:x',
        'lucide:zoom-in',
        'lucide:route',
        'lucide:clock',
        'lucide:ruler',
        'lucide:flag',
        'lucide:moon'
      ]
    }
  },
  i18n: {
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    // Localised URLs of the sights and live-data pages (see shared/routes.ts).
    customRoutes: 'config',
    pages: CITY_I18N_PAGES
  },
  // /world redirects to the engine subdomain (preserving query params),
  // so it must not be prerendered to a static page.
  routeRules: {
    // Pictures keep their file names, so cache for a day only.
    '/images/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/icons/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/world': { prerender: false },
    '/en/world': { prerender: false },
    '/fr/world': { prerender: false },
    '/nl/world': { prerender: false }
  },
  nitro: {
    prerender: process.env.NITRO_PRESET === 'node-server'
      ? { crawlLinks: false, routes: [] }
      : {
          crawlLinks: true,
          failOnError: true
        }
  }
})
