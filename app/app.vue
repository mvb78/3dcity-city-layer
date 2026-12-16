<script setup lang="ts">
const { baseUrl } = useI18n()
// html lang, canonical, hreflang alternates and og:locale/og:url for every page.
const localeHead = useLocaleHead({ seo: true })

useHead(() => ({
  htmlAttrs: { lang: localeHead.value.htmlAttrs.lang },
  link: localeHead.value.link,
  meta: localeHead.value.meta
}))

// Every city provides its own preview image (1200x630) under this path.
useSeoMeta({
  ogSiteName: '3DCITY.LIVE',
  ogType: 'website',
  ogImage: () => `${baseUrl.value}/images/og.jpg`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp>
    <div class="min-h-screen flex flex-col bg-[#0d1117] text-[#e6edf3]">
      <NuxtPage :page-key="route => route.path" />
    </div>
  </UApp>
</template>
