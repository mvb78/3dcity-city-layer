# @3dcity/city-layer

Shared Nuxt 4 + Nuxt UI + Nuxt Content + Marpos Studio layer for [3DCITY.LIVE](https://3dcity.live) city websites (`3dcity-aachen`, `3dcity-duesseldorf`, `3dcity-utrecht`, ...).

## What this layer provides

- Shared pages (`app/pages/index.vue`, `app/pages/world.vue`, `app/pages/[...slug].vue`)
- Shared UI & MDC components (`CityFooter`, `CityLanguageSwitcher`, `SectionRenderer`, `CityHeroIntro`, `Callout`, `CitySections`)
- Switching the language loads the page anew (`external` in `CityLanguageSwitcher.vue`). Without it, Chrome goes on translating the new page from the old language after an in-app switch.
- Shared Marpos Studio section block implementations (`BlocksCitySpecialsBlock`, `BlocksCityHighlightsBlock`, `BlocksCityImpressionsBlock`, `BlocksCityControlsBlock`, `BlocksCitySourcesBlock`)
- Shared Tailwind CSS v4 + Nuxt UI design (`app/assets/css/main.css`): same look as the portal, see "Design" below
- Shared `/api/xmas` proxy route (`server/api/xmas.get.ts`)
- Shared legal pages in `content/<locale>/2.pages/` (imprint, privacy), fully translated in all four languages; German is binding, the French and Dutch pages say so at the top. Change all four files together. Data processing the privacy page must name, keep both in step: [Open-Meteo](https://open-meteo.com/en/terms) is called from the visitor's browser for the temperature on the home page, and the 3D world shows other visitors live (multiplayer: name, figure, position, held in memory only)
- Page **Live-Daten** (`/live-daten`, `/en/live-data`, `/fr/donnees-en-direct`, `/nl/live-data`): every live data feed of the 3D world with source, licence and update interval
- Pages **Sehenswürdigkeiten** (`/sehenswuerdigkeiten`, `/en/sights`, `/fr/curiosites`, `/nl/bezienswaardigheden`): directory by category plus one page per sight with Wikipedia text, picture from the 3D world, map and a link straight to the place in the world; a teaser on the home page, `CityNav` in the top bar and footer links
- Pages **Touren** (`/touren`, `/en/tours`, `/fr/visites`, `/nl/tours`): overview with map of all stamp tours of the city, plus one page per tour (`/touren/<slug>`) with the stops in order (text, picture from the 3D world, link to the sight page), route map, length, duration and a button that opens the 3D world at the first stop and starts the tour (`?tour=<id>`)
- Scripts for the city repositories (`scripts/`): `sync-world.mjs`, `capture-sights.mjs`, `capture-tours.mjs`, `render-maps.mjs`, `osm-extract.mjs`, `visit-info.mjs`
- Shared SEO/LLM output: canonical, `hreflang`, Open Graph, JSON-LD, `/robots.txt`, `/sitemap.xml`, `/llms.txt`
- Shared Nuxt Content collection factory (`@3dcity/city-layer/content` -> `defineCityContentConfig({ locales })`)

## Usage in a city repository

1. Install this layer as a pinned GitHub dependency in `package.json`:

```json
{
  "dependencies": {
    "@3dcity/city-layer": "github:mvb78/3dcity-city-layer#v1.17.0"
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

## Day routes and "Plan your visit"

- **Day route** (e.g. "Ein Tag in Aachen"): made by hand in `tours.config.json` under `_days` (`[{ slug, badge, title, sub, stops: [{ sight, time, text, image? }] }]`, texts per language). `sync-world.mjs` turns it into an entry of `content/9.tours/` with `day: true`, so it gets a page under Touren with map, walking distance over the footpath network, a 3D link per stop, sitemap and `llms.txt`.
- **Timeline, stop selection, lunch break**: day route pages show one numbered timeline with the same numbers on the map. With `stay` (suggested minutes) on every stop, visitors can leave stops out; times, distance, map and the 3D walk follow (`shared/day-plan.ts`). `lunch: { after: <sight>, minutes }` adds a break with up to four cafés and restaurants nearby: `visit-info.mjs` picks them by distance from OpenStreetMap (only those with hours or a website) and writes `food.json`.
- **Plan your visit**: `visit-info.mjs` reads opening hours (`opening_hours`) and websites from OpenStreetMap (ODbL), either from the city's Geofabrik extract (`--region=…`) or from an Overpass `out geom` file the engine already has (`--osm=…/data/raw/osm_<area>.json`, also accepted by `render-maps.mjs`). It writes `visit.json`. Where OpenStreetMap has no hours, the page says so. `website` and `tickets` (official page for tours/tickets, one URL or `{ de, en }`) come from `sights.config.json`; `hours: false` or `website: false` there drop a wrong OpenStreetMap value. No affiliate links, no ads.

## Sharing

Sight and tour pages have a share button (`CityShareButton`: share sheet on touch, clipboard on a PC).
Day route pages start a guided walk in the 3D world (`?walk=<slug>,...`, 3dcity-engine).

## Design

All city pages share the design language of the portal (3dcity.live): light by default, a sky band at the top whose colour follows the visitor's local hour (`data-mood` = day / evening / night on `<html>`, set before first paint by the head script in `app/app.vue`), white cards with a soft shadow (`shadow-city`), orange accent, system font. Dark is the visitor's choice (button in the top bar, `CityThemeToggle`; stored by Nuxt colour mode in `localStorage`, so the choice is per site, not shared with the portal).

- Tokens are CSS variables in `app/assets/css/main.css` (`--city-bg`, `--city-surface`, `--city-line`, `--city-ink`, `--city-muted`, `--city-accent`, `--city-cta`, `--sky-*`), exposed to Tailwind as `bg-city-surface`, `text-city-ink`, `border-city-line`, `shadow-city`, `text-sky-ink` and so on. Use these in new components, never hex colours; the `html.dark` block redefines them for the dark theme.
- Text colours meet WCAG AA in both themes (`--city-accent` is a dark orange on light and amber on dark; the bright `--city-cta` is only used as button background with `--city-cta-ink` text).
- `render-maps.mjs` draws the maps in a light palette to match. Close-up maps always show buildings; sections wider than 1.2 m per pixel leave them out. City repositories re-run `npm run sights:maps` (and `tours:maps`) once after updating the layer to get light maps.
- Map data: `--region=<path>` names the city's own [Geofabrik](https://download.geofabrik.de/) extract (OpenStreetMap, ODbL, updated daily), e.g. `europe/germany/nordrhein-westfalen/koeln-regbez`. The script downloads it once to `.data/geofabrik/` (100 to 230 MB, checked by MD5, not in git) and reads it locally. Delete `.data/` for fresh data. Without `--region`, or if the download fails, it asks the public Overpass servers, which are often overloaded.

## Live data and sights

The sections only appear (navigation, footer, home teaser, sitemap) when the city has content in the generated folders `content/8.live-data/`, `content/7.sights/` and `content/9.tours/`. Nothing there is edited by hand: the scripts derive it from the running 3D world of the city (`/cityprofile.json`, `/sights.json`), so the website cannot claim data the world does not have.

```bash
# in the city repository
node node_modules/@3dcity/city-layer/scripts/sync-world.mjs --world=https://world.<city>.3dcity.live
node node_modules/@3dcity/city-layer/scripts/render-maps.mjs --region=europe/netherlands/utrecht   # OpenStreetMap -> own WebP maps (no tile server for visitors)
node node_modules/@3dcity/city-layer/scripts/capture-sights.mjs --world=https://world.<city>.3dcity.live   # pictures from the 3D world
```

Hand-made parts live in `sights.config.json` of the city repository, by sight slug: `wiki` (Wikipedia article per language, e.g. `{ "nl": "Jacobikerk (Utrecht)" }`, where the world has no article or the wrong one; the sync reads these introductions from Wikipedia itself and stops if a title does not exist exactly like that), `texts` (translation where the other language has no article), `from` (language of the translated article, German when missing), `rev` (revision of the translated text; the sync warns when the article has changed), `names`, `category`, `kind` (label per language, if the engine's is wrong), `page` (`false` = directory only), `imageNote` (per language, shown under the picture, e.g. that a figure in the world is an own design and not the original), `skip` (`true` = the website does not list this place at all), `image` (`false` = no picture), `view` (camera `{e, n, up, yaw, pitch}` for the picture). A page exists only for sights with a Wikipedia text. An article introduction under 120 words is followed by whole paragraphs from the body of the same article (at most about 180 words; the article is cached in `.data/wikipedia/` by revision), so `texts` translate the whole text of the `from` language. Wikipedia limits the requests: a first run over a whole city can take many minutes. Tour descriptions over 160 characters drop the tour's subtitle. Texts are shown with attribution and licence (CC BY-SA 4.0); a language without text falls back to German (or the first language there is), marked and `noindex`.

Set `runtimeConfig.public.cityName` (or `NUXT_PUBLIC_CITY_NAME`) to the display name of the city. Where the name differs by language, keep it in `city.names.json` of the city repository (`{ "fr": "Aix-la-Chapelle", "nl": "Aken" }`) and import it as `runtimeConfig.public.cityNames`; the pages and the sync script both use it. Localised URLs are defined in `shared/routes.ts`. Pictures are taken in the world with `?gfx=max`; maps are built from OpenStreetMap data (ODbL) with attribution on every page. Live-data licences are researched per source (`scripts/live-catalogue.mjs`); where a source states no open licence, the page says so.

## Tours

The tour pages come from the stamp tours of the 3D world (`/tours.json`, kept in `cities/<city>/tours.json` of `3dcity-engine`), so texts are not kept twice. `sync-world.mjs` writes `content/9.tours/` (generated, do not edit). A city without tours gets no tour pages. Length and duration are worked out from the footpath network of the world (`/walkways.json`, OpenStreetMap) plus one minute per stop. Hand-made parts live in `tours.config.json` of the city repository, by tour id: `query` (added to the world link and to the pictures, e.g. `hour=20.5` for an evening tour), `slug`, `views` (camera `yaw`/`pitch`/`e`/`n` for a stop number whose standing point looks at a wall).

```bash
node node_modules/@3dcity/city-layer/scripts/sync-world.mjs --world=https://world.<city>.3dcity.live
node node_modules/@3dcity/city-layer/scripts/render-maps.mjs --tours --region=europe/netherlands/utrecht   # tour maps only
node node_modules/@3dcity/city-layer/scripts/capture-tours.mjs --world=https://world.<city>.3dcity.live [--only=slug] [--stops=3]
node node_modules/@3dcity/city-layer/scripts/sync-world.mjs --world=…    # again, to pick up pictures and maps
```

## SEO & LLM discoverability

Each city only has to provide two things:

1. `i18n.baseUrl` in its `nuxt.config.ts` (see above): the public origin used for canonical, `hreflang`, Open Graph, sitemap and `llms.txt` URLs. The sitemap also lists the live-data and sight pages (with `hreflang`) and gives every URL a `lastmod`, the day its content last changed: `updated: "YYYY-MM-DD"` in the front matter of home, content and legal pages (change it with the text), and `updated` in the generated sights, tours and live data, which `sync-world.mjs` sets only when an entry really changed. Without `updated` there is no `lastmod`; `llms.txt` lists all sights, the tours and the live-data page. Tour pages carry `TouristTrip` (with the stops as `itinerary`) and `BreadcrumbList` JSON-LD. Sight pages carry `TouristAttraction` and `BreadcrumbList` JSON-LD (no claim about admission: we have no source for it), the directory an `ItemList`, the live-data page an `ItemList` of `Dataset`. The language switcher consists of real links to the same page in the other languages. Override with `NUXT_PUBLIC_I18N_BASE_URL`.
2. `public/images/og.jpg` (1200×630): the preview image for shared links. Always shoot it in the best weather: blue sky, sun, a few fair clouds, no vapour trails and no vignette (`?gfx=max&look=postkarte&season=summer&wx=dry&sky=fair&planes=0&mp=0&xmas=0&vig=0&sat=1.3&exp=0.75&con=1.1`). Never publish a grey or rainy preview.

`/images/**` and `/icons/**` are cached for one day. Titles and descriptions come from the city's content files. `/llms.txt` describes the city website and points to the `llms.txt` of the 3D world (`NUXT_PUBLIC_ENGINE_URL`), which lists all places. City repositories that use `nuxt generate` should add `/robots.txt`, `/sitemap.xml` and `/llms.txt` to their `nitro.prerender.routes`.

## Overriding a city block or component

Any city repository can override a layer component by creating a file at the same path inside its own `app/components/` directory (for example `app/components/blocks/CityHighlightsBlock.vue`).
