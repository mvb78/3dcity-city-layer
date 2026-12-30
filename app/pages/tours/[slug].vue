<script setup lang="ts">
import type { TourItem } from '../../../shared/city-data'

const route = useRoute()
const { locale, baseUrl } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const tourLink = useTourLink()
const slug = computed(() => String(route.params.slug))

const home = await useCityHome()
const tours = await useTourList()
const tour = computed<TourItem | undefined>(() => tours.value.find(item => item.slug === slug.value))

if (!tour.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const text = (map: Record<string, string>) => map[locale.value] || map.de || ''
const km = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(Math.round(tour.value!.metres / 100) / 10))
const sights = await useSightList()
const visitOfStop = (sight?: string) => sights.value.find(item => item.slug === sight)?.visit
const worldLink = useWorldLink()
const walkLink = useWalkLink()
const day = computed(() => Boolean(tour.value!.day))
// A day route has no tour in the world: the world walks past its places (`?walk=`).
const walk = computed(() => day.value ? tour.value!.stops.flatMap(stop => stop.sight ? [stop.sight] : []) : [])
const heading = computed(() => day.value ? label('toursTitleDay') : label('toursTitle'))
const others = computed(() => tours.value.filter(item => item.slug !== slug.value))
const cover = computed(() => tour.value!.stops.find(stop => stop.image)?.image)

const title = computed(() => day.value ? `${text(tour.value!.title)}: ${label('dayKicker', { city })}` : `${text(tour.value!.title)} – ${label('toursTitle')} ${city}`)
/** Search results cut at about 160 characters: a longer description goes without the tour's subtitle. */
const description = computed(() => {
  if (day.value) return label('dayMeta', { title: text(tour.value!.title), city, n: tour.value!.stops.length, km: km.value })
  const sub = text(tour.value!.sub)
  const full = label('tourMeta', { title: text(tour.value!.title), city, n: tour.value!.stops.length, km: km.value, min: tour.value!.minutes, sub })
  return full.length > 160 ? full.slice(0, full.lastIndexOf(sub)).trim() : full
})
const pageUrl = computed(() => `${baseUrl.value}${localePath({ name: 'tours-slug', params: { slug: slug.value } })}`)
const imageUrl = computed(() => cover.value ? `${baseUrl.value}${cover.value}` : `${baseUrl.value}/images/og.jpg`)
const sightUrl = (sight: string) => `${baseUrl.value}${localePath({ name: 'sights-slug', params: { slug: sight } })}`

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'article',
  ogImage: imageUrl,
  ogImageWidth: () => cover.value ? 1280 : 1200,
  ogImageHeight: () => cover.value ? 720 : 630,
  ogImageAlt: () => text(tour.value!.title)
})

useJsonLd(() => {
  const item = tour.value!
  return {
    '@graph': [
      {
        '@type': 'TouristTrip',
        '@id': `${pageUrl.value}#trip`,
        'name': text(item.title),
        'description': description.value,
        'url': pageUrl.value,
        'inLanguage': locale.value,
        ...(item.day ? {} : { isAccessibleForFree: true }),
        'image': imageUrl.value,
        'provider': { '@type': 'Organization', 'name': '3DCITY.LIVE' },
        'itinerary': {
          '@type': 'ItemList',
          'numberOfItems': item.stops.length,
          'itemListElement': item.stops.map((stop, index) => ({
            '@type': 'ListItem',
            'position': index + 1,
            'item': {
              '@type': 'TouristAttraction',
              'name': text(stop.name),
              'description': text(stop.text),
              'geo': { '@type': 'GeoCoordinates', 'latitude': stop.lat, 'longitude': stop.lon },
              ...(stop.sight ? { url: sightUrl(stop.sight) } : {})
            }
          }))
        },
        'containedInPlace': { '@type': 'City', 'name': city }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': label('breadcrumbHome'), 'item': `${baseUrl.value}${localePath('/')}` },
          { '@type': 'ListItem', 'position': 2, 'name': heading.value, 'item': `${baseUrl.value}${localePath({ name: 'tours' })}` },
          { '@type': 'ListItem', 'position': 3, 'name': text(item.title), 'item': pageUrl.value }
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
      v-if="tour"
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
          :to="localePath({ name: 'tours' })"
          class="text-city-muted no-underline hover:text-city-accent"
        >
          {{ heading }}
        </NuxtLink>
      </nav>

      <p class="m-0 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
        {{ tour.badge }} {{ label(day ? 'dayKicker' : 'toursKicker', { city }) }}
      </p>
      <h1 class="mt-2 mb-2 text-[clamp(30px,5vw,48px)] leading-[1.05] font-bold tracking-[-0.02em]">
        {{ text(tour.title) }}
      </h1>
      <p class="m-0 mb-5 text-lg text-city-muted">
        {{ text(tour.sub) }}
      </p>

      <p class="m-0 mb-6 flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-city-muted">
        <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-flag" class="size-4 text-city-accent" />{{ label('tourStops', { n: tour.stops.length }) }}</span>
        <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-clock" class="size-4 text-city-accent" />{{ label(day ? 'dayWalk' : 'tourMinutes', { n: tour.minutes }) }}</span>
        <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-ruler" class="size-4 text-city-accent" />{{ label('tourKm', { n: km }) }}</span>
      </p>

      <div class="mb-8 flex flex-wrap gap-3">
        <UButton
          v-if="!day || walk.length > 1"
          :to="day ? walkLink(walk) : tourLink(tour)"
          external
          size="xl"
          icon="i-lucide-play"
          class="rounded-xl bg-city-cta px-6 py-3.5 font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
        >
          {{ label(day ? 'dayStart3d' : 'tourStart') }}
        </UButton>
        <CityShareButton />
      </div>

      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h2 class="mt-0 mb-4 text-2xl font-bold">
            {{ label(day ? 'dayStops' : 'tourStopsTitle') }}
          </h2>
          <ol class="m-0 flex list-none flex-col gap-6 p-0">
            <li
              v-for="(stop, index) in tour.stops"
              :id="`stop-${index + 1}`"
              :key="stop.name.de"
              class="scroll-mt-24 overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city"
            >
              <img
                v-if="stop.image"
                :src="stop.image"
                :alt="label('tourStopImage', { name: text(stop.name), city })"
                width="1280"
                height="720"
                loading="lazy"
                class="block aspect-video w-full object-cover"
              >
              <div class="p-5">
                <p class="m-0 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
                  {{ label('tourStopN', { n: index + 1 }) }} · {{ day ? stop.time : stop.stamp }}
                </p>
                <h3 class="mt-1 mb-2 text-xl font-bold">
                  {{ text(stop.name) }}
                </h3>
                <p class="m-0 text-[16.5px] leading-[1.65] text-city-ink">
                  {{ text(stop.text) }}
                </p>
                <CityVisitBox
                  v-if="day && visitOfStop(stop.sight)"
                  :visit="visitOfStop(stop.sight)!"
                  class="mt-4 shadow-none"
                />
                <a
                  v-if="day && stop.sight"
                  :href="worldLink(stop.sight)"
                  class="mt-3 mr-4 inline-block rounded-lg bg-city-cta px-4 py-2 text-sm font-extrabold text-city-cta-ink no-underline hover:bg-city-cta-hover"
                >
                  {{ label('visit3d') }}
                </a>
                <NuxtLink
                  v-if="stop.sight"
                  :to="localePath({ name: 'sights-slug', params: { slug: stop.sight } })"
                  class="mt-3 inline-block text-sm font-semibold text-city-accent no-underline hover:underline"
                >
                  {{ label('tourMore') }} →
                </NuxtLink>
              </div>
            </li>
          </ol>
        </section>

        <aside class="flex flex-col gap-5 md:sticky md:top-20 md:self-start">
          <CityTourMap
            v-if="tour.map"
            :src="tour.map"
            :alt="label('tourMapAlt', { title: text(tour.title) })"
            :routes="[{ points: tour.route, color: '#e8590c' }]"
            :pins="tour.stops.map((stop, index) => ({ x: stop.pin.x, y: stop.pin.y, label: text(stop.name), to: `#stop-${index + 1}` }))"
            :caption="`${label('mapCredit')}: © ${label('osm')} (${label('odbl')})`"
          />

          <div class="rounded-xl border border-city-line bg-city-surface shadow-city p-4 text-[14.5px] text-city-muted">
            <h2 class="mt-0 mb-2 text-base font-bold text-city-ink">
              {{ label(day ? 'dayHowTitle' : 'tourHowTitle') }}
            </h2>
            <p class="m-0 leading-relaxed">
              {{ label(day ? 'dayHow' : 'tourHow') }}
            </p>
            <p class="mt-3 mb-0 text-[13px] text-city-muted">
              {{ label(day ? 'dayNote' : 'tourNote') }}
            </p>
          </div>
        </aside>
      </div>

      <section
        v-if="others.length > 0"
        class="mt-12"
      >
        <h2 class="mb-4 text-xl font-bold">
          {{ label('tourOthers') }}
        </h2>
        <ul class="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
          <li
            v-for="item in others"
            :key="item.slug"
          >
            <NuxtLink
              :to="localePath({ name: 'tours-slug', params: { slug: item.slug } })"
              class="group block rounded-xl border border-city-line bg-city-surface shadow-city px-4 py-3.5 no-underline hover:border-city-accent"
            >
              <span class="block font-bold text-city-ink group-hover:text-city-accent">{{ item.badge }} {{ text(item.title) }}</span>
              <span class="block text-[13px] text-city-muted">{{ text(item.sub) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
      <p class="mt-6">
        <NuxtLink
          :to="localePath({ name: 'tours' })"
          class="font-semibold text-city-accent no-underline hover:underline"
        >
          ← {{ label('allTours') }}
        </NuxtLink>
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
