<script setup lang="ts">
import type { CityHomeDoc, PageSectionEnvelope } from '../../shared/types'

const { locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()

const { data: home } = await useAsyncData<CityHomeDoc | null>(
  () => `city-home-${locale.value}`,
  () => (queryCollection as (name: string) => any)(`home_${locale.value}`).first(),
  { watch: [locale] }
)

const weatherTemp = ref<number | null>(null)
const xmasState = ref<{ stallCount: number; daysLeft: number } | null>(null)

const weatherLine = computed(() => {
  if (weatherTemp.value === null || !home.value) return ''
  return home.value.hero.weatherTemplate.replace('{t}', String(weatherTemp.value))
})

const portalHref = computed(() => {
  const base = (config.public.portalUrl || 'https://3dcity.live').replace(/\/$/, '')
  return locale.value === 'de' ? `${base}/` : `${base}/${locale.value}`
})

onMounted(async () => {
  const coords = home.value?.hero.coordinates
  if (coords) {
    try {
      const wx = await $fetch<{ current?: { temperature_2m?: number } }>(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m`
      )
      if (typeof wx.current?.temperature_2m === 'number') {
        weatherTemp.value = Math.round(wx.current.temperature_2m)
      }
    } catch {
      // Live weather is optional
    }
  }

  try {
    const data = await $fetch<{
      season?: { from: string; to: string } | null
      stallCount?: number
    } | null>('/api/xmas')
    if (data?.season && typeof data.stallCount === 'number' && data.stallCount > 0) {
      const now = new Date()
      const md = (now.getMonth() + 1) * 100 + now.getDate()
      const from = Number(data.season.from.replace('-', ''))
      const to = Number(data.season.to.replace('-', ''))
      if (md >= from && md <= to) {
        const end = new Date(now.getFullYear(), Math.floor(to / 100) - 1, to % 100)
        const daysLeft = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000))
        xmasState.value = { stallCount: data.stallCount, daysLeft }
      }
    }
  } catch {
    // Engine xmas feed is optional
  }
})

useSeoMeta({
  title: () => home.value?.title || '3DCITY.LIVE',
  description: () => home.value?.description || '',
  ogTitle: () => home.value?.title || '3DCITY.LIVE',
  ogDescription: () => home.value?.description || '',
  ogImageAlt: () => home.value?.hero.heading || '3DCITY.LIVE'
})

const { baseUrl, localeCodes } = useI18n()
useJsonLd(() => home.value && {
  '@type': 'WebApplication',
  'name': home.value.hero.heading,
  'description': home.value.description,
  'url': `${baseUrl.value}${localePath('/')}`,
  'image': `${baseUrl.value}/images/og.jpg`,
  'applicationCategory': 'TravelApplication',
  'operatingSystem': 'Any',
  'browserRequirements': 'Requires JavaScript and WebGL 2',
  'isAccessibleForFree': true,
  'inLanguage': localeCodes.value,
  'contentLocation': {
    '@type': 'Place',
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': home.value.hero.coordinates.lat,
      'longitude': home.value.hero.coordinates.lon
    }
  },
  'isPartOf': {
    '@type': 'WebSite',
    'name': '3DCITY.LIVE',
    'url': `${(config.public.portalUrl || 'https://3dcity.live').replace(/\/$/, '')}/`
  }
})
</script>

<template>
  <div class="flex flex-1 flex-col">
    <a
      :href="portalHref"
      class="fixed top-3 left-3 z-20 rounded-full border border-[#30363d] bg-[#0d1117]/80 px-3.5 py-1.5 text-[13px] font-extrabold tracking-[0.04em] text-[#e6edf3] no-underline backdrop-blur-md hover:border-[#ffb454]"
    >
      3D<b class="text-[#ffb454]">CITY</b>.LIVE
    </a>

    <CityLanguageSwitcher />

    <template v-if="home">
      <header class="relative grid min-h-[88svh] place-items-end justify-items-start bg-black">
        <img
          :src="home.hero.image"
          :alt="home.hero.imageAlt"
          class="absolute inset-0 h-full w-full object-cover object-[32%_center] opacity-92"
          fetchpriority="high"
        >
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.4),transparent_35%,rgba(13,17,23,0.9)_88%)]"
        />
        <div class="relative z-10 max-w-[760px] px-6 pt-28 pb-14">
          <UBadge
            variant="solid"
            color="primary"
            class="rounded-full bg-[#ffb454] px-2.5 py-1 text-xs font-bold tracking-[0.12em] text-[#111] uppercase"
          >
            {{ home.hero.kicker }}
          </UBadge>

          <h1 class="mt-4 mb-3 text-[clamp(38px,7vw,76px)] leading-[1.02] font-bold tracking-[-0.03em] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.95)]">
            {{ home.hero.heading }}
          </h1>

          <ContentRenderer :value="home" />

          <div class="mt-5 flex flex-wrap gap-3">
            <UButton
              :to="localePath('/world')"
              size="xl"
              color="primary"
              variant="solid"
              icon="i-lucide-play"
              class="rounded-xl bg-[#ffb454] px-6 py-3.5 text-lg font-extrabold text-[#141414] hover:bg-[#ffc478]"
            >
              {{ home.hero.ctaLabel }}
            </UButton>
          </div>

          <p class="mt-3 mb-0 text-[13px] text-[#9aa7b4]">
            {{ home.hero.note }}
          </p>
          <p class="mt-2 mb-0 text-[13px] text-[#9aa7b4]">
            {{ home.hero.livebar }}
          </p>
          <!-- Keeps its line before the weather arrives, so nothing jumps. -->
          <p
            class="mt-2 mb-0 min-h-[1lh] text-[13px] font-medium text-[#ffb454]"
          >
            {{ weatherLine }}
          </p>
        </div>
      </header>

      <main class="mx-auto w-full max-w-[1080px] flex-1 px-5 pb-[70px]">
        <SectionRenderer
          :sections="(home.sections || []) as unknown as PageSectionEnvelope[]"
          :xmas-state="xmasState"
        />
      </main>

      <CityFooter
        :footer="home.footer.text"
        :credits="home.footer.credits"
        :links="home.footer.links"
      />
    </template>
  </div>
</template>
