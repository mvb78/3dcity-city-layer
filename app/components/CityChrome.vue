<script setup lang="ts">
// Fixed top bar shared by the layer's own pages: logo pill, section nav, language switcher, theme button.
const config = useRuntimeConfig()
const { locale } = useI18n()
const portalHref = computed(() => {
  const base = (config.public.portalUrl || 'https://3dcity.live').replace(/\/$/, '')
  return locale.value === 'de' ? `${base}/` : `${base}/${locale.value}`
})
</script>

<template>
  <div>
    <a
      :href="portalHref"
      class="fixed top-3 left-3 z-20 rounded-full border border-city-line bg-city-surface/90 px-3.5 py-1.5 text-[13px] font-extrabold tracking-[0.04em] text-city-ink no-underline shadow-city backdrop-blur-sm hover:border-city-accent"
    >
      3D<b class="text-city-accent">CITY</b>.LIVE
    </a>
    <CityNav />
    <div class="fixed top-3 right-3 z-20 flex items-center gap-2">
      <CityLanguageSwitcher />
      <CityThemeToggle />
    </div>
  </div>
</template>
