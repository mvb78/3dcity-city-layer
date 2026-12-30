<script setup lang="ts">
const { locale, baseUrl } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const tourLink = useTourLink()
const tours = await useTourList()
const home = await useCityHome()

if (tours.value.length === 0) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const COLORS = ['#e8590c', '#1971c2', '#2f9e44', '#c2255c']
const DASHES = [undefined, '14 10', '4 8', '20 6']
const km = (metres: number) => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(Math.round(metres / 100) / 10)
const text = (map: Record<string, string>) => map[locale.value] || map.de || ''
const tourUrl = (slug: string) => `${baseUrl.value}${localePath({ name: 'tours-slug', params: { slug } })}`

const overview = computed(() => ({
  routes: tours.value.map((tour, index) => ({ points: tour.routeAll, color: COLORS[index % COLORS.length]!, dash: DASHES[index % DASHES.length] })),
  pins: tours.value.map((tour, index) => ({
    x: tour.stops[0]!.pinAll.x,
    y: tour.stops[0]!.pinAll.y,
    label: text(tour.title),
    to: localePath({ name: 'tours-slug', params: { slug: tour.slug } }),
    color: COLORS[index % COLORS.length]
  }))
}))
const overviewMap = computed(() => tours.value.length > 1 ? '/images/tours/_overview.webp' : tours.value[0]!.map)

const hasDay = computed(() => tours.value.some(tour => tour.day))
const heading = computed(() => label(hasDay.value ? 'toursTitleDay' : 'toursTitle'))
const title = computed(() => `${heading.value} – ${city}`)
const description = computed(() => label(hasDay.value ? 'toursMetaDay' : 'toursMeta', { n: tours.value.length, city }))
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })

const pageUrl = computed(() => `${baseUrl.value}${localePath({ name: 'tours' })}`)
useJsonLd(() => ({
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${pageUrl.value}#page`,
      'name': title.value,
      'description': description.value,
      'url': pageUrl.value,
      'inLanguage': locale.value,
      'mainEntity': { '@id': `${pageUrl.value}#list` }
    },
    {
      '@type': 'ItemList',
      '@id': `${pageUrl.value}#list`,
      'numberOfItems': tours.value.length,
      'itemListElement': tours.value.map((tour, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'url': tourUrl(tour.slug),
        'name': text(tour.title)
      }))
    },
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': label('breadcrumbHome'), 'item': `${baseUrl.value}${localePath('/')}` },
        { '@type': 'ListItem', 'position': 2, 'name': heading.value, 'item': pageUrl.value }
      ]
    }
  ]
}))
</script>

<template>
  <div class="flex flex-1 flex-col">
    <CityChrome />

    <main class="mx-auto w-full max-w-[1080px] flex-1 px-5 pt-28 pb-16 md:pt-20">
      <UButton
        :to="localePath('/')"
        variant="ghost"
        color="neutral"
        icon="i-lucide-arrow-left"
        size="sm"
        class="mb-6 text-city-muted hover:text-city-accent"
      >
        {{ home?.footer.backToSiteLabel || label('back') }}
      </UButton>

      <p class="m-0 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
        {{ label('toursKicker', { city }) }}
      </p>
      <h1 class="mt-2 mb-3 text-[clamp(30px,5vw,48px)] leading-[1.05] font-bold tracking-[-0.02em]">
        {{ heading }}
      </h1>
      <p class="m-0 mb-8 max-w-[720px] text-lg text-city-muted">
        {{ label(hasDay ? 'toursIntroDay' : 'toursIntro', { city }) }}
      </p>

      <CityTourMap
        v-if="overviewMap"
        :src="overviewMap"
        :alt="label('toursMapAlt', { city })"
        :routes="overview.routes"
        :pins="overview.pins"
        :caption="`${label('mapCredit')}: © ${label('osm')} (${label('odbl')})`"
        class="mb-10"
      />

      <ul class="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2">
        <li
          v-for="(tour, index) in tours"
          :key="tour.slug"
          class="flex"
        >
          <article class="flex w-full flex-col overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city">
            <NuxtLink
              :to="localePath({ name: 'tours-slug', params: { slug: tour.slug } })"
              class="group block no-underline"
            >
              <img
                v-if="tour.stops.find(stop => stop.image)?.image"
                :src="tour.stops.find(stop => stop.image)!.image"
                :alt="label('tourStopImage', { name: text(tour.stops.find(stop => stop.image)!.name), city })"
                width="1280"
                height="720"
                loading="lazy"
                class="block aspect-video w-full object-cover"
              >
              <span class="block px-5 pt-4">
                <span class="mb-1 flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
                  <span class="size-2.5 rounded-full" :style="{ background: COLORS[index % COLORS.length] }" aria-hidden="true" />
                  {{ tour.badge }} {{ label('tourStops', { n: tour.stops.length }) }}
                </span>
                <span class="block text-[22px] leading-tight font-bold text-city-ink group-hover:text-city-accent">{{ text(tour.title) }}</span>
                <span class="mt-1 block text-[15px] text-city-muted">{{ text(tour.sub) }}</span>
              </span>
            </NuxtLink>
            <p class="m-0 flex flex-wrap gap-x-4 gap-y-1 px-5 pt-3 text-[13.5px] text-city-muted">
              <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-clock" class="size-4 text-city-accent" />{{ label(tour.day ? 'dayWalk' : 'tourMinutes', { n: tour.minutes }) }}</span>
              <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-ruler" class="size-4 text-city-accent" />{{ label('tourKm', { n: km(tour.metres) }) }}</span>
              <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-flag" class="size-4 text-city-accent" />{{ label('tourStops', { n: tour.stops.length }) }}</span>
            </p>
            <ol class="m-0 flex list-none flex-wrap gap-1.5 p-0 px-5 pt-3 text-[13px] text-city-muted">
              <li
                v-for="stop in tour.stops"
                :key="stop.name.de"
                class="rounded-full border border-city-line px-2.5 py-0.5"
              >
                {{ stop.time || stop.stamp }} {{ text(stop.name) }}
              </li>
            </ol>
            <div class="mt-auto flex flex-wrap gap-3 p-5">
              <NuxtLink
                :to="localePath({ name: 'tours-slug', params: { slug: tour.slug } })"
                class="rounded-xl border border-city-line px-4 py-2.5 text-sm font-bold text-city-ink no-underline hover:border-city-accent hover:text-city-accent"
              >
                {{ label('tourDetails') }}
              </NuxtLink>
              <UButton
                :to="tourLink(tour)"
                external
                icon="i-lucide-play"
                class="rounded-xl bg-city-cta px-4 py-2.5 text-sm font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
              >
                {{ label(tour.day ? 'visit3d' : 'tourStart') }}
              </UButton>
            </div>
          </article>
        </li>
      </ul>

      <p class="mt-8 max-w-[720px] text-[13.5px] text-city-muted">
        {{ label('tourNote') }}
      </p>
    </main>

    <CityFooter
      v-if="home"
      :footer="home.footer.text"
      :credits="home.footer.credits"
      :links="home.footer.links"
    />
  </div>
</template>
