<script setup lang="ts">
const { baseUrl } = useI18n()
// html lang, canonical, hreflang alternates and og:locale/og:url for every page.
const localeHead = useLocaleHead({ seo: true })

// The sky band follows the visitor's local hour. Runs before first paint, so there is no flash.
const moodScript = `(function(){var h=new Date().getHours();document.documentElement.setAttribute('data-mood',h>=7&&h<17?'day':h>=17&&h<20?'evening':'night')})()`

useHead(() => ({
  htmlAttrs: { lang: localeHead.value.htmlAttrs.lang },
  link: localeHead.value.link,
  meta: localeHead.value.meta,
  script: [{ key: 'mood', innerHTML: moodScript, tagPosition: 'head' }]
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
    <div class="relative isolate flex min-h-screen flex-col overflow-x-clip bg-city-bg text-city-ink">
      <div
        class="city-sky"
        aria-hidden="true"
      />
      <div class="relative z-10 flex flex-1 flex-col">
        <NuxtPage :page-key="route => route.path" />
      </div>
    </div>
  </UApp>
</template>
