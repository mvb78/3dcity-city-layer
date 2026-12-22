<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const config = useRuntimeConfig()

// The 3D world is served by the engine application on its own subdomain
// (e.g. https://world.aachen.3dcity.live). /world only forwards to it,
// preserving the language and any query parameters (e.g. ?xmas=1&hour=17.5).
const engineSrc = computed(() => {
  const base = (config.public.engineUrl || 'http://localhost:5173').replace(/\/$/, '')
  const params = new URLSearchParams()
  params.set('lang', locale.value)
  for (const [key, value] of Object.entries(route.query)) {
    if (key === 'lang' || value == null) continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item != null) params.append(key, String(item))
      }
    } else {
      params.set(key, String(value))
    }
  }
  return `${base}/?${params.toString()}`
})

await navigateTo(engineSrc.value, { external: true, redirectCode: 302 })
</script>

<template>
  <div class="flex h-[100dvh] items-center justify-center bg-city-bg text-city-muted">
    <ULink
      :to="engineSrc"
      external
      class="hover:text-city-accent"
    >
      Weiter zur 3D-Welt …
    </ULink>
  </div>
</template>
