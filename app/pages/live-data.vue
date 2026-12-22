<script setup lang="ts">
import type { LiveFeature } from '../../shared/city-data'

const { locale, baseUrl } = useI18n()
const localePath = useLocalePath()
const label = useCityLabel()
const city = useCityName()
const worldLink = useWorldLink()
const features = await useLiveFeatures()

const home = await useCityHome()

if (features.value.length === 0) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const groups = computed(() =>
  (['environment', 'mobility', 'city'] as const)
    .map(group => ({ group, items: features.value.filter(item => item.group === group) }))
    .filter(entry => entry.items.length > 0)
)

const text = (value: Record<string, string>) => value[locale.value] || value.de || ''
const title = computed(() => `${label('liveTitle')} – ${city}`)
const description = computed(() => label('liveMeta', { n: features.value.length, city }))

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description
})

const pageUrl = computed(() => `${baseUrl.value}${localePath({ name: 'live-data' })}`)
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
      'numberOfItems': features.value.length,
      'itemListElement': features.value.map((item: LiveFeature, index: number) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'item': {
          '@type': 'Dataset',
          'name': text(item.title),
          'description': text(item.description),
          'isAccessibleForFree': true,
          'inLanguage': locale.value,
          'measurementTechnique': text(item.interval),
          'creator': item.sources.map(source => ({ '@type': 'Organization', 'name': source.provider, 'url': source.url })),
          'license': item.sources.map(source => source.licenseUrl).filter(Boolean),
          'isBasedOn': item.sources.map(source => source.url)
        }
      }))
    },
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': label('breadcrumbHome'), 'item': `${baseUrl.value}${localePath('/')}` },
        { '@type': 'ListItem', 'position': 2, 'name': label('liveTitle'), 'item': pageUrl.value }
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
        {{ label('liveKicker') }}
      </p>
      <h1 class="mt-2 mb-3 text-[clamp(30px,5vw,48px)] leading-[1.05] font-bold tracking-[-0.02em]">
        {{ label('liveTitle') }}
      </h1>
      <p class="m-0 mb-10 max-w-[720px] text-lg text-city-muted">
        {{ label('liveIntro', { city }) }}
      </p>

      <section
        v-for="entry in groups"
        :key="entry.group"
        class="mb-10"
      >
        <h2 class="mb-4 text-xl font-bold">
          {{ label(`group${entry.group}`) }}
        </h2>
        <ul class="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
          <li
            v-for="item in entry.items"
            :id="item.slug"
            :key="item.slug"
            class="rounded-xl border border-city-line bg-city-surface shadow-city p-5"
          >
            <div class="flex items-start gap-3">
              <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-city-accent/12 text-city-accent">
                <UIcon
                  :name="item.icon"
                  class="size-5"
                />
              </span>
              <div>
                <h3 class="m-0 text-lg leading-tight font-bold">
                  {{ text(item.title) }}
                </h3>
                <p class="mt-0.5 mb-0 text-[13px] text-city-accent">
                  {{ label('updated') }}: {{ text(item.interval) }}
                </p>
              </div>
            </div>
            <p class="mt-3 mb-4 text-[15px] leading-relaxed text-city-muted">
              {{ text(item.description) }}
            </p>
            <h4 class="mb-2 text-xs font-bold tracking-[0.1em] text-city-muted uppercase">
              {{ label('sources') }}
            </h4>
            <ul class="m-0 flex list-none flex-col gap-2 p-0 text-[14px]">
              <li
                v-for="source in item.sources"
                :key="source.name"
                class="leading-snug"
              >
                <a
                  :href="source.url"
                  target="_blank"
                  rel="noopener"
                  class="font-semibold text-city-ink underline decoration-city-line underline-offset-2 hover:text-city-accent"
                >{{ source.name }}</a>
                <span class="text-city-muted"> · {{ source.provider }}</span>
                <span
                  v-if="source.fallback"
                  class="ml-1 rounded-full border border-city-line px-2 py-px text-[11px] text-city-muted"
                >{{ label('fallback') }}</span>
                <br>
                <span class="text-[13px] text-city-muted">{{ label('license') }}: </span>
                <a
                  v-if="source.license && source.licenseUrl"
                  :href="source.licenseUrl"
                  target="_blank"
                  rel="noopener"
                  class="text-[13px] text-city-muted underline underline-offset-2 hover:text-city-accent"
                >{{ source.license }}</a>
                <span
                  v-else
                  class="text-[13px] text-city-muted"
                >{{ source.license || label('noLicense') }}</span>
              </li>
            </ul>
          </li>
        </ul>
      </section>

      <p class="mb-6 max-w-[720px] text-sm text-city-muted">
        {{ label('liveNote') }}
      </p>
      <UButton
        :to="worldLink()"
        external
        size="lg"
        icon="i-lucide-play"
        class="rounded-xl bg-city-cta px-5 py-3 font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
      >
        {{ label('liveWorld') }}
      </UButton>
    </main>

    <CityFooter
      v-if="home"
      :footer="home.footer.text"
      :credits="home.footer.credits"
      :links="home.footer.links"
    />
  </div>
</template>
