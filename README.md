# @3dcity/city-layer

Shared Nuxt 4 + Nuxt UI + Nuxt Content + Marpos Studio layer for [3DCITY.LIVE](https://www.3dcity.live) city websites (`3dcity-aachen`, `3dcity-duesseldorf`, `3dcity-utrecht`, ...).

## What this layer provides

- Shared pages (`app/pages/index.vue`, `app/pages/world.vue`, `app/pages/[...slug].vue`)
- Shared UI & MDC components (`CityFooter`, `CityLanguageSwitcher`, `SectionRenderer`, `CityHeroIntro`, `Callout`, `CitySections`)
- Shared Marpos Studio section block implementations (`BlocksCitySpecialsBlock`, `BlocksCityHighlightsBlock`, `BlocksCityImpressionsBlock`, `BlocksCityControlsBlock`, `BlocksCitySourcesBlock`)
- Shared Tailwind CSS v4 + Nuxt UI dark theme (`app/assets/css/main.css`)
- Shared `/api/xmas` proxy route (`server/api/xmas.get.ts`)
- Shared Nuxt Content collection factory (`@3dcity/city-layer/content` -> `defineCityContentConfig({ locales })`)

## Usage in a city repository

1. Install this layer as a pinned GitHub dependency in `package.json`:

```json
{
  "dependencies": {
    "@3dcity/city-layer": "github:mvb78/3dcity-city-layer#v1.0.2"
  }
}
```

2. Extend the layer in `nuxt.config.ts` and declare the city's locales:

```ts
export default defineNuxtConfig({
  extends: ['@3dcity/city-layer'],
  i18n: {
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

## Overriding a city block or component

Any city repository can override a layer component by creating a file at the same path inside its own `app/components/` directory (for example `app/components/blocks/CityHighlightsBlock.vue`).
