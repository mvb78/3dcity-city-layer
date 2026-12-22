<script setup lang="ts">
// Fixed top bar shared by the layer's own pages: logo pill, section nav, language switcher.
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
      class="fixed top-3 left-3 z-20 rounded-full border border-[#30363d] bg-[#0d1117]/80 px-3.5 py-1.5 text-[13px] font-extrabold tracking-[0.04em] text-[#e6edf3] no-underline backdrop-blur-md hover:border-[#ffb454]"
    >
      3D<b class="text-[#ffb454]">CITY</b>.LIVE
    </a>
    <CityNav />
    <CityLanguageSwitcher />
  </div>
</template>
