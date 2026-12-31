<script setup lang="ts">
import type { TourItem } from '../../shared/city-data'
import { dayPlan } from '../../shared/day-plan'
import { openingHours } from '../../shared/opening-hours'

/** A day route as one numbered timeline with map; visitors can leave stops out. */
const props = defineProps<{ tour: TourItem }>()
const { locale } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const worldLink = useWorldLink()
const walkLink = useWalkLink()
const sights = await useSightList()
const visitOf = (sight?: string) => sights.value.find(item => item.slug === sight)?.visit

const text = (map: Record<string, string>) => map[locale.value] || map.de || ''
const skipped = ref(new Set<number>())
const plan = computed(() => dayPlan(props.tour, skipped.value))
// All stops stay in the list, a left out one greyed, so it can be taken again.
const rows = computed(() => props.tour.stops.map((stop, index) => ({ stop, index, entry: plan.value.entries.find(e => e.index === index) })))
function toggle(index: number) {
  const next = new Set(skipped.value)
  if (!next.delete(index)) next.add(index)
  skipped.value = next
}
const km = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(Math.round(plan.value.metres / 100) / 10))
const total = computed(() => label('dayTotal', { time: label('dayHours', { h: Math.floor(plan.value.total / 60), m: plan.value.total % 60 }) }))
const walk = computed(() => plan.value.entries.flatMap(e => props.tour.stops[e.index]!.sight ?? []))
const pins = computed(() => plan.value.entries.map(({ index }) => {
  const stop = props.tour.stops[index]!
  return { x: stop.pin.x, y: stop.pin.y, n: index + 1, label: text(stop.name), to: `#stop-${index + 1}` }
}))
</script>

<template>
  <div>
    <p class="m-0 mb-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-city-muted">
      <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-flag" class="size-4 text-city-accent" />{{ label('tourStops', { n: plan.entries.length }) }}</span>
      <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-ruler" class="size-4 text-city-accent" />{{ label('tourKm', { n: km }) }}</span>
      <span class="inline-flex items-center gap-1.5"><UIcon name="i-lucide-clock" class="size-4 text-city-accent" />{{ plan.planned ? total : label('dayWalk', { n: tour.minutes }) }}</span>
    </p>

    <div class="mb-8 flex flex-wrap gap-3">
      <UButton
        v-if="walk.length > 1"
        :to="walkLink(walk)"
        external
        size="xl"
        icon="i-lucide-play"
        class="rounded-xl bg-city-cta px-6 py-3.5 font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
      >
        {{ label('dayStart3d') }}
      </UButton>
      <CityShareButton />
    </div>

    <CityTourMap
      v-if="tour.map"
      :src="tour.map"
      :alt="label('tourMapAlt', { title: text(tour.title) })"
      :routes="[{ points: plan.route, color: '#e8590c' }]"
      :pins="pins"
      :caption="`${label('mapCredit')}: © ${label('osm')} (${label('odbl')})`"
      class="mx-auto mb-10 max-w-[760px]"
    />

    <h2 class="mt-0 mb-1 text-2xl font-bold">
      {{ label('dayStops') }}
    </h2>
    <p v-if="plan.planned" class="mt-0 mb-6 text-sm text-city-muted">
      {{ label('dayAdjust') }}
    </p>

    <ol class="relative m-0 list-none p-0 before:absolute before:top-0 before:bottom-0 before:left-4 before:w-0.5 before:bg-city-accent/50 md:before:left-1/2 md:before:-ml-px">
      <template v-for="{ stop, index, entry } in rows" :key="stop.name.de">
        <li v-if="entry?.lunch && tour.lunch" class="relative mb-6 pl-12 md:pl-0">
          <div class="relative mx-auto max-w-[640px] rounded-xl border border-city-line bg-city-surface p-5 shadow-city">
            <h3 class="m-0 flex items-center gap-2 text-lg font-bold">
              <UIcon name="i-lucide-coffee" class="size-5 text-city-accent" />{{ entry.lunch }} · {{ label('dayLunch') }}
            </h3>
            <p class="m-0 mt-1 text-sm text-city-muted">
              {{ label('dayLunchNear', { n: tour.lunch.minutes }) }}
            </p>
            <ul class="m-0 mt-3 grid list-none gap-3 p-0 sm:grid-cols-2">
              <li v-for="place in tour.lunch.places" :key="place.osm" class="text-[14.5px]">
                <a v-if="place.website" :href="place.website" target="_blank" rel="noopener nofollow" class="font-semibold text-city-accent no-underline hover:underline">{{ place.name }} ↗</a>
                <span v-else class="font-semibold text-city-ink">{{ place.name }}</span>
                <span class="block text-[13px] text-city-muted">{{ label(place.kind === 'cafe' ? 'dayCafe' : 'dayRestaurant') }} · {{ place.metres }} m</span>
                <span v-if="place.hours" class="block text-[13px] text-city-muted">{{ openingHours(place.hours, locale).join(' · ') }}</span>
              </li>
            </ul>
            <p v-if="tour.lunch.places.length" class="m-0 mt-3 text-xs text-city-muted">
              {{ label('dayLunchNote') }}
            </p>
          </div>
        </li>
        <li v-if="entry?.leg" class="relative mb-6 pl-12 text-center md:pl-0">
          <span class="relative inline-flex items-center gap-1.5 rounded-full border border-city-line bg-city-surface px-3 py-1 text-[13px] text-city-muted">
            <UIcon name="i-lucide-footprints" class="size-3.5" />{{ label('dayLeg', { n: entry.leg.minutes, m: entry.leg.metres }) }}
          </span>
        </li>
        <li
          :id="`stop-${index + 1}`"
          class="relative mb-6 scroll-mt-24 pl-12 md:grid md:grid-cols-2 md:gap-14 md:pl-0"
        >
          <span
            aria-hidden="true"
            class="absolute top-3 left-0 flex size-8.5 items-center justify-center rounded-full border-2 border-white text-sm font-extrabold text-white shadow-sm md:top-1/2 md:left-1/2 md:-mt-4 md:-ml-4"
            :class="entry ? 'bg-[#e8590c]' : 'bg-gray-400'"
          >{{ index + 1 }}</span>
          <img
            v-if="stop.image"
            :src="stop.image"
            :alt="label('tourStopImage', { name: text(stop.name), city })"
            width="1280"
            height="720"
            loading="lazy"
            class="mb-3 block aspect-video w-full rounded-xl object-cover shadow-city md:mb-0 md:self-center"
            :class="[index % 2 ? 'md:order-2' : '', entry ? '' : 'opacity-40 grayscale']"
          >
          <div class="md:self-center">
            <p v-if="entry" class="m-0 text-xs font-bold tracking-[0.12em] text-city-accent uppercase">
              {{ entry.time }}<template v-if="stop.minutes"> · {{ label('dayStay', { n: stop.minutes }) }}</template>
            </p>
            <h3 class="mt-1 mb-2 text-xl font-bold" :class="entry ? '' : 'text-city-muted'">
              {{ text(stop.name) }}
            </h3>
            <template v-if="entry">
              <p class="m-0 text-[16px] leading-[1.6] text-city-ink">
                {{ text(stop.text) }}
              </p>
              <a
                v-if="stop.sight"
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
              <details v-if="visitOf(stop.sight)" class="mt-3">
                <summary class="cursor-pointer text-sm font-semibold text-city-muted">
                  {{ label('dayMore') }}
                </summary>
                <CityVisitBox :visit="visitOf(stop.sight)!" class="mt-2 shadow-none" />
              </details>
            </template>
            <label v-if="plan.planned" class="mt-3 flex cursor-pointer items-center gap-2 text-sm text-city-muted">
              <input
                type="checkbox"
                :checked="!!entry"
                :disabled="!!entry && plan.entries.length <= 2"
                @change="toggle(index)"
              >
              {{ label('dayInclude') }}
            </label>
          </div>
        </li>
      </template>
    </ol>

    <div class="rounded-xl border border-city-line bg-city-surface p-4 text-[14.5px] text-city-muted shadow-city">
      <h2 class="mt-0 mb-2 text-base font-bold text-city-ink">
        {{ label('dayHowTitle') }}
      </h2>
      <p class="m-0 leading-relaxed">
        {{ label('dayHow') }}
      </p>
      <p class="mt-3 mb-0 text-[13px]">
        {{ label('dayNote') }}
      </p>
    </div>
  </div>
</template>
