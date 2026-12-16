<script setup lang="ts">
import type { CityHomeDoc, CityPageDoc, PageSectionEnvelope } from '../../shared/types'

const route = useRoute()
const { locale, defaultLocale } = useI18n()
const localePath = useLocalePath()

const contentPath = computed(() => {
  const raw = route.path
  if (locale.value !== defaultLocale && raw.startsWith(`/${locale.value}/`)) {
    return raw.slice(locale.value.length + 1)
  }
  if (locale.value !== defaultLocale && raw === `/${locale.value}`) {
    return '/'
  }
  return raw
})

const { data: home } = await useAsyncData<CityHomeDoc | null>(
  () => `city-page-chrome-${locale.value}`,
  () => (queryCollection as (name: string) => any)(`home_${locale.value}`).first(),
  { watch: [locale] }
)

const { data: cityPage } = await useAsyncData<CityPageDoc | null>(
  () => `city-page-${locale.value}-${contentPath.value}`,
  () => (queryCollection as (name: string) => any)(`pages_${locale.value}`).path(contentPath.value).first(),
  { watch: [locale, contentPath] }
)

// Fallback to the legal pages shipped with the layer (Impressum/Datenschutz),
// unless the city provides its own page under the same path.
const { data: legalPage } = await useAsyncData<CityPageDoc | null>(
  () => `city-legal-page-${locale.value}-${contentPath.value}`,
  async () => {
    if (cityPage.value) return null
    try {
      return await (queryCollection as (name: string) => any)(`legal_${locale.value}`).path(contentPath.value).first()
    }
    catch {
      return null
    }
  },
  { watch: [locale, contentPath] }
)

const page = computed(() => cityPage.value ?? legalPage.value)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({
  title: () => {
    const siteName = home.value?.hero.heading || '3DCITY.LIVE'
    return page.value?.title ? `${page.value.title} — ${siteName}` : siteName
  },
  description: () => page.value?.description || home.value?.description || '',
  ogTitle: () => page.value?.title || home.value?.hero.heading || '3DCITY.LIVE',
  ogDescription: () => page.value?.description || home.value?.description || ''
})
</script>

<template>
  <div class="flex flex-1 flex-col">
    <CityLanguageSwitcher />

    <main
      v-if="page"
      class="mx-auto w-full max-w-[1080px] flex-1 px-5 pt-16 pb-16"
    >
      <div class="mx-auto max-w-[820px]">
        <UButton
          :to="localePath('/')"
          variant="ghost"
          color="neutral"
          icon="i-lucide-arrow-left"
          size="sm"
          class="mb-6 text-[#9aa7b4] hover:text-[#ffb454]"
        >
          {{ home?.footer.backToSiteLabel || '3DCITY.LIVE' }}
        </UButton>

        <h1 class="m-0 mb-3 text-[clamp(28px,5vw,44px)] font-bold tracking-[-0.02em] text-[#e6edf3]">
          {{ page.title }}
        </h1>

        <p
          v-if="page.description"
          class="m-0 mb-8 text-lg text-[#9aa7b4]"
        >
          {{ page.description }}
        </p>

        <div class="city-prose">
          <ContentRenderer :value="page" />
        </div>
      </div>

      <SectionRenderer
        v-if="Array.isArray(page.sections) && page.sections.length > 0"
        :sections="page.sections as unknown as PageSectionEnvelope[]"
      />
    </main>

    <CityFooter
      v-if="home"
      :footer="home.footer.text"
      :credits="home.footer.credits"
      :links="home.footer.links"
    />
  </div>
</template>
