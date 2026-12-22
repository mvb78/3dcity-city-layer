<script setup lang="ts">
import { SIGHT_CATEGORIES } from '../../../shared/city-data'

const { locale, baseUrl } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const worldLink = useWorldLink()
const sights = await useSightList()

const home = await useCityHome()

if (sights.value.length === 0) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const name = (item: { name: Record<string, string> }) => item.name[locale.value] || item.name.de || ''
const sorted = computed(() => [...sights.value].sort((a, b) => a.order - b.order || name(a).localeCompare(name(b), locale.value)))
const pages = computed(() => sorted.value.filter(item => item.page))

const categories = computed(() =>
  SIGHT_CATEGORIES
    .map(key => ({ key, items: sorted.value.filter(item => item.category === key) }))
    .filter(entry => entry.items.length > 0)
)

const overview = computed(() => pages.value.filter(item => item.pin))

const title = computed(() => `${label('sightsTitle')} – ${city}`)
const description = computed(() => label('sightsMeta', { n: pages.value.length, city }))
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })

const pageUrl = computed(() => `${baseUrl.value}${localePath({ name: 'sights' })}`)
const sightUrl = (slug: string) => `${baseUrl.value}${localePath({ name: 'sights-slug', params: { slug } })}`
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
      'numberOfItems': pages.value.length,
      'itemListElement': pages.value.map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'url': sightUrl(item.slug),
        'name': name(item)
      }))
    },
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': label('breadcrumbHome'), 'item': `${baseUrl.value}${localePath('/')}` },
        { '@type': 'ListItem', 'position': 2, 'name': label('sightsTitle'), 'item': pageUrl.value }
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
        class="mb-6 text-[#9aa7b4] hover:text-[#ffb454]"
      >
        {{ home?.footer.backToSiteLabel || label('back') }}
      </UButton>

      <p class="m-0 text-xs font-bold tracking-[0.12em] text-[#ffb454] uppercase">
        {{ label('sightsKicker', { city }) }}
      </p>
      <h1 class="mt-2 mb-3 text-[clamp(30px,5vw,48px)] leading-[1.05] font-bold tracking-[-0.02em]">
        {{ label('sightsTitle') }}
      </h1>
      <p class="m-0 mb-8 max-w-[720px] text-lg text-[#9aa7b4]">
        {{ label('sightsIntro') }}
      </p>

      <figure
        v-if="overview.length > 0"
        class="relative m-0 mb-8 overflow-hidden rounded-xl border border-[#30363d] bg-[#161b22]"
      >
        <img
          src="/images/sights/_overview.webp"
          :alt="label('overviewAlt', { city })"
          width="1200"
          height="900"
          class="block aspect-[4/3] w-full object-cover"
        >
        <NuxtLink
          v-for="item in overview"
          :key="item.slug"
          :to="localePath({ name: 'sights-slug', params: { slug: item.slug } })"
          :title="name(item)"
          :aria-label="name(item)"
          class="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0d1117] bg-[#ffb454] hover:scale-150 hover:bg-white"
          :style="{ left: `${item.pin!.x}%`, top: `${item.pin!.y}%` }"
        />
        <figcaption class="px-4 py-2 text-xs text-[#9aa7b4]">
          {{ label('mapCredit') }}: © {{ label('osm') }} ({{ label('odbl') }})
        </figcaption>
      </figure>

      <nav
        :aria-label="label('directory')"
        class="mb-8 flex flex-wrap gap-2"
      >
        <a
          v-for="entry in categories"
          :key="entry.key"
          :href="`#${entry.key}`"
          class="rounded-full border border-[#30363d] px-3 py-1 text-[13px] font-semibold text-[#c3cdd6] no-underline hover:border-[#ffb454] hover:text-[#ffb454]"
        >
          {{ label(`cat_${entry.key}`) }} <span class="text-[#9aa7b4]">{{ entry.items.length }}</span>
        </a>
      </nav>

      <section
        v-if="pages.length > 0"
        class="mb-12"
      >
        <ul class="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 md:grid-cols-3">
          <li
            v-for="item in pages"
            :key="item.slug"
          >
            <NuxtLink
              :to="localePath({ name: 'sights-slug', params: { slug: item.slug } })"
              class="group block h-full overflow-hidden rounded-xl border border-[#30363d] bg-[#161b22] no-underline hover:border-[#ffb454]"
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
              <span class="block p-3.5">
                <span class="block text-[16px] leading-tight font-bold text-[#e6edf3] group-hover:text-[#ffb454]">{{ name(item) }}</span>
                <span class="mt-1 block text-[13px] text-[#9aa7b4]">{{ item.kind[locale] || item.kind.de }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <h2 class="mb-1 text-2xl font-bold">
        {{ label('directory') }}
      </h2>
      <p class="mt-0 mb-6 text-[15px] text-[#9aa7b4]">
        {{ label('directoryIntro') }}
      </p>

      <section
        v-for="entry in categories"
        :id="entry.key"
        :key="entry.key"
        class="mb-8 scroll-mt-24"
      >
        <h3 class="mb-3 text-lg font-bold">
          {{ label(`cat_${entry.key}`) }}
          <span class="text-sm font-normal text-[#9aa7b4]">· {{ label('places', { n: entry.items.length }) }}</span>
        </h3>
        <ul class="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-1 p-0 sm:grid-cols-2 md:grid-cols-3">
          <li
            v-for="item in entry.items"
            :key="item.slug"
            class="flex items-baseline justify-between gap-2 border-b border-[#21262d] py-1.5 text-[14.5px]"
          >
            <NuxtLink
              v-if="item.page"
              :to="localePath({ name: 'sights-slug', params: { slug: item.slug } })"
              class="font-semibold text-[#e6edf3] no-underline hover:text-[#ffb454]"
            >
              {{ name(item) }}
            </NuxtLink>
            <span
              v-else
              class="text-[#c3cdd6]"
            >{{ name(item) }}</span>
            <a
              :href="worldLink(item.slug)"
              :aria-label="`${label('visit')}: ${name(item)}`"
              :title="label('visit')"
              class="shrink-0 text-xs font-semibold text-[#9aa7b4] no-underline hover:text-[#ffb454]"
            >{{ label('visitShort') }} ↗</a>
          </li>
        </ul>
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
