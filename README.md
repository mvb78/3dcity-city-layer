# @3dcity/city-layer

Shared Nuxt 4 + Nuxt UI + Nuxt Content + Marpos Studio layer for [3DCITY.LIVE](https://3dcity.live) city websites (`3dcity-aachen`, `3dcity-duesseldorf`, `3dcity-utrecht`, ...).

## What this layer provides

- Shared pages (`app/pages/index.vue`, `app/pages/world.vue`, `app/pages/[...slug].vue`)
- Shared UI & MDC components (`CityFooter`, `CityLanguageSwitcher`, `SectionRenderer`, `CityHeroIntro`, `Callout`, `CitySections`)
- Shared Marpos Studio section block implementations (`BlocksCitySpecialsBlock`, `BlocksCityHighlightsBlock`, `BlocksCityImpressionsBlock`, `BlocksCityControlsBlock`, `BlocksCitySourcesBlock`)
- Shared Tailwind CSS v4 + Nuxt UI dark theme (`app/assets/css/main.css`)
- Shared `/api/xmas` proxy route (`server/api/xmas.get.ts`)
- Shared legal pages in `content/<locale>/2.pages/` (imprint, privacy). Data processing the privacy page must name, keep both in step: [Open-Meteo](https://open-meteo.com/en/terms) is called from the visitor's browser for the temperature on the home page, and the 3D world shows other visitors live (multiplayer: name, figure, position, held in memory only)
- Shared SEO/LLM output: canonical, `hreflang`, Open Graph, JSON-LD, `/robots.txt`, `/sitemap.xml`, `/llms.txt`
- Shared Nuxt Content collection factory (`@3dcity/city-layer/content` -> `defineCityContentConfig({ locales })`)

## Usage in a city repository

1. Install this layer as a pinned GitHub dependency in `package.json`:

```json
{
  "dependencies": {
    "@3dcity/city-layer": "github:mvb78/3dcity-city-layer#v1.3.1"
  }
}
```

2. Extend the layer in `nuxt.config.ts` and declare the city's locales:

```ts
export default defineNuxtConfig({
  extends: ['@3dcity/city-layer'],
  i18n: {
    baseUrl: 'https://aachen.3dcity.live',
    defaultLocale: 'de',
    locales: [
      { code: 'de', language: 'de-DE', name: 'Deutsch', label: 'DE' },
      { code: 'en', language: 'en-US', name: 'English', label: 'EN' }
    ]
  }
})
```

3. Reuse the shared content schema in `content.config.ts`:

```ts
import { defineCityContentConfig } from '@3dcity/city-layer/content'

export default defineCityContentConfig({
  locales: ['de', 'en']
})
```

## SEO & LLM discoverability

Each city only has to provide two things:

1. `i18n.baseUrl` in its `nuxt.config.ts` (see above): the public origin used for canonical, `hreflang`, Open Graph, sitemap and `llms.txt` URLs. Override with `NUXT_PUBLIC_I18N_BASE_URL`.
2. `public/images/og.jpg` (1200×630): the preview image for shared links.

`/images/**` and `/icons/**` are cached for one day. Titles and descriptions come from the city's content files. `/llms.txt` describes the city website and points to the `llms.txt` of the 3D world (`NUXT_PUBLIC_ENGINE_URL`), which lists all places. City repositories that use `nuxt generate` should add `/robots.txt`, `/sitemap.xml` and `/llms.txt` to their `nitro.prerender.routes`.

## Overriding a city block or component

Any city repository can override a layer component by creating a file at the same path inside its own `app/components/` directory (for example `app/components/blocks/CityHighlightsBlock.vue`).
