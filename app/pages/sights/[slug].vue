<script setup lang="ts">
import type { SightItem } from '../../../shared/city-data'

const route = useRoute()
const { locale, baseUrl } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const worldLink = useWorldLink()
const slug = computed(() => String(route.params.slug))

const home = await useCityHome()

const { data: sight } = await useAsyncData<SightItem | null>(
  () => `city-sight-${slug.value}`,
  async () => {
    const item: SightItem | null = await (queryCollection as (name: string) => any)('sights').where('slug', '=', slug.value).first()
    return item && item.page ? item : null
  },
  { watch: [slug] }
)

if (!sight.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const all = await useSightList()

const name = (item: { name: Record<string, string> }) => item.name[locale.value] || item.name.de || ''
const own = computed(() => sight.value!.texts[locale.value])
// A language without its own text shows the German one (or the first there is), marked as such and kept out of the index.
const fallbackLang = computed(() => sight.value!.texts.de ? 'de' : Object.keys(sight.value!.texts)[0] || 'de')
const shown = computed(() => own.value || sight.value!.texts[fallbackLang.value])
const isForeign = computed(() => !own.value)
const paragraphs = computed(() => (shown.value?.text || '').split('\n').filter(Boolean))
const textLang = computed(() => isForeign.value ? fallbackLang.value : locale.value)

const wikiOrigin = computed(() => shown.value ? new URL(shown.value.url).origin : '')
const historyUrl = computed(() => shown.value ? `${shown.value.url}${shown.value.url.includes('?') ? '&' : '?'}action=history` : '')
const versionUrl = computed(() => shown.value?.rev ? `${wikiOrigin.value}/w/index.php?oldid=${shown.value.rev}` : '')

const nearby = computed(() => {
  const here = sight.value!
  const cos = Math.cos(here.lat * Math.PI / 180)
  const sorted = all.value
    .filter(item => item.page && item.slug !== here.slug)
    .map(item => ({ item, d: Math.hypot((item.lat - here.lat) * 111_000, (item.lon - here.lon) * 111_000 * cos) }))
    .sort((a, b) => a.d - b.d)
    .map(entry => entry.item)
  // Neighbours with a picture first; a place without one only fills up.
  const withPicture = sorted.filter(item => item.thumb)
  return (withPicture.length >= 4 ? withPicture : [...withPicture, ...sorted.filter(item => !item.thumb)]).slice(0, 4)
})

const description = computed(() => {
  const first = paragraphs.value[0] || ''
  const flat = first.replace(/\s+/g, ' ').trim()
  if (flat.length <= 158) return flat
  return `${flat.slice(0, 155).replace(/\s+\S*$/, '')}…`
})
const title = computed(() => `${name(sight.value!)} – ${city}`)
const pageUrl = computed(() => `${baseUrl.value}${localePath({ name: 'sights-slug', params: { slug: slug.value } })}`)
const imageUrl = computed(() => sight.value!.image ? `${baseUrl.value}${sight.value!.image}` : `${baseUrl.value}/images/og.jpg`)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'article',
  ogImage: imageUrl,
  ogImageWidth: () => sight.value!.image ? 1280 : 1200,
  ogImageHeight: () => sight.value!.image ? 720 : 630,
  ogImageAlt: () => label('imageCaption', { name: name(sight.value!), city }),
  robots: () => isForeign.value ? 'noindex, follow' : 'index, follow'
})

useJsonLd(() => {
  const item = sight.value!
  return {
    '@graph': [
      {
        '@type': 'TouristAttraction',
        '@id': `${pageUrl.value}#place`,
        'name': name(item),
        'description': description.value,
        'url': pageUrl.value,
        'inLanguage': textLang.value,
        'geo': { '@type': 'GeoCoordinates', 'latitude': item.lat, 'longitude': item.lon },
        ...(item.image ? { image: imageUrl.value } : {}),
        'sameAs': [
          shown.value?.url,
          item.wikidata ? `https://www.wikidata.org/entity/${item.wikidata}` : null
        ].filter(Boolean),
        'containedInPlace': { '@type': 'City', 'name': city }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': label('breadcrumbHome'), 'item': `${baseUrl.value}${localePath('/')}` },
          { '@type': 'ListItem', 'position': 2, 'name': label('sightsTitle'), 'item': `${baseUrl.value}${localePath({ name: 'sights' })}` },
          { '@type': 'ListItem', 'position': 3, 'name': name(item), 'item': pageUrl.value }
        ]
      }
    ]
  }
})
</script>

<template>
  <div class="flex flex-1 flex-col">
    <CityChrome />

    <main
      v-if="sight"
      class="mx-auto w-full max-w-[1080px] flex-1 px-5 pt-28 pb-16 md:pt-20"
    >
      <nav
        aria-label="Breadcrumb"
        class="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-city-muted"
      >
        <NuxtLink
          :to="localePath('/')"
          class="text-city-muted no-underline hover:text-city-accent"
        >
          {{ label('breadcrumbHome') }}
        </NuxtLink>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-3.5"
        />
        <NuxtLink
          :to="localePath({ name: 'sights' })"
          class="text-city-muted no-underline hover:text-city-accent"
        >
          {{ label('sightsTitle') }}
        </NuxtLink>
      </nav>

      <p class="m-0 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
        {{ sight.kind[locale] || sight.kind.de }}
      </p>
      <h1 class="mt-2 mb-6 text-[clamp(30px,5vw,48px)] leading-[1.05] font-bold tracking-[-0.02em]">
        {{ name(sight) }}
      </h1>

      <figure
        v-if="sight.image"
        class="m-0 mb-8 overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city"
      >
        <img
          :src="sight.image"
          :alt="label('imageCaption', { name: name(sight), city })"
          width="1280"
          height="720"
          fetchpriority="high"
          class="block aspect-video w-full object-cover"
        >
        <figcaption class="px-4 py-2 text-xs text-city-muted">
          {{ label('imageCaption', { name: name(sight), city }) }}
          <template v-if="sight.imageNote">
            · {{ sight.imageNote[locale] || sight.imageNote.de }}
          </template>
        </figcaption>
      </figure>

      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_340px]">
        <article>
          <div
            :lang="textLang"
            class="text-[17px] leading-[1.7] text-city-ink"
          >
            <p
              v-for="(paragraph, index) in paragraphs"
              :key="index"
              class="mt-0 mb-4"
            >
              {{ paragraph }}
            </p>
          </div>

          <p
            v-if="isForeign"
            class="rounded-lg border border-city-line px-3 py-2 text-sm text-city-muted"
          >
            {{ label('otherLanguageNote', { language: label(`in_${fallbackLang}`) }) }}
          </p>
          <p
            v-else-if="shown?.translated"
            class="rounded-lg border border-city-line px-3 py-2 text-sm text-city-muted"
          >
            {{ label('translatedNote', { language: label(`from_${shown.from || 'de'}`) }) }}
          </p>

          <p
            v-if="shown"
            class="mt-4 text-[13px] leading-relaxed text-city-muted"
          >
            {{ label('textFrom') }}:
            <a
              :href="shown.url"
              target="_blank"
              rel="noopener"
              class="text-city-muted underline underline-offset-2 hover:text-city-accent"
            >{{ label('wikipedia') }}, „{{ shown.title }}“</a>,
            <a
              :href="historyUrl"
              target="_blank"
              rel="noopener"
              class="text-city-muted underline underline-offset-2 hover:text-city-accent"
            >{{ label('authors') }}</a><template v-if="versionUrl">,
              <a
                :href="versionUrl"
                target="_blank"
                rel="noopener"
                class="text-city-muted underline underline-offset-2 hover:text-city-accent"
              >{{ label('version') }}</a></template>,
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener"
              class="text-city-muted underline underline-offset-2 hover:text-city-accent"
            >CC BY-SA 4.0</a>
          </p>
        </article>

        <aside class="flex flex-col gap-5">
          <UButton
            :to="worldLink(sight.slug)"
            external
            size="xl"
            icon="i-lucide-play"
            class="justify-center rounded-xl bg-city-cta px-5 py-3.5 font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
          >
            {{ label('visit') }}
          </UButton>

          <CityShareButton />

          <CityVisitBox
            v-if="sight.visit"
            :visit="sight.visit"
          />

          <figure
            v-if="sight.map"
            class="m-0 overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city"
          >
            <div class="relative">
              <img
                :src="sight.map"
                :alt="label('mapAlt', { name: name(sight) })"
                width="800"
                height="450"
                loading="lazy"
                class="block aspect-video w-full object-cover"
              >
              <span
                aria-hidden="true"
                class="absolute top-1/2 left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-city-cta shadow-[0_0_0_3px_rgba(255,180,84,0.35)]"
              />
            </div>
            <figcaption class="px-3 py-2 text-xs text-city-muted">
              {{ label('mapCredit') }}: © {{ label('osm') }} ({{ label('odbl') }})
            </figcaption>
          </figure>
        </aside>
      </div>

      <section
        v-if="nearby.length > 0"
        class="mt-12"
      >
        <h2 class="mb-4 text-xl font-bold">
          {{ label('nearby') }}
        </h2>
        <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
          <li
            v-for="item in nearby"
            :key="item.slug"
          >
            <NuxtLink
              :to="localePath({ name: 'sights-slug', params: { slug: item.slug } })"
              class="group block overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city no-underline hover:border-city-accent"
            >
              <img
                v-if="item.thumb"
                :src="item.thumb"
                :alt="name(item)"
                width="480"
                height="270"
                loading="lazy"
                class="block aspect-video w-full object-cover"
              >
              <span class="block px-3 py-2.5 text-sm font-semibold text-city-ink group-hover:text-city-accent">{{ name(item) }}</span>
            </NuxtLink>
          </li>
        </ul>
        <p class="mt-5">
          <NuxtLink
            :to="localePath({ name: 'sights' })"
            class="font-semibold text-city-accent no-underline hover:underline"
          >
            ← {{ label('allSights') }}
          </NuxtLink>
        </p>
      </section>
    </main>

    <CityFooter
      v-if="home"
      :footer="home.footer.text"
      :credits="home.footer.credits"
      :links="home.footer.links"
    />
  </div>
</template>
