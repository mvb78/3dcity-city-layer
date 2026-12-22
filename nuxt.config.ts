import { fileURLToPath } from 'node:url'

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
    preference: 'dark',
    fallback: 'dark',
    classSuffix: ''
  },
  runtimeConfig: {
    public: {
      engineUrl: process.env.NUXT_PUBLIC_ENGINE_URL || 'http://localhost:5173',
      portalUrl: process.env.NUXT_PUBLIC_PORTAL_URL || (process.env.NODE_ENV === 'production' ? 'https://3dcity.live' : 'http://localhost:3030')
    }
  },
  app: {
    head: {
      meta: [
        { name: 'theme-color', content: '#0d1117' }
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
        'lucide:arrow-up-right',
        'lucide:award',
        'lucide:bus',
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
        'lucide:zoom-in'
      ]
    }
  },
  i18n: {
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false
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
