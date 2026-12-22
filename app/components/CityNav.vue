<script setup lang="ts">
const localePath = useLocalePath()
const { locale } = useI18n()
const features = await useCityFeatures()
const label = useCityLabel()
const route = useRoute()
const getRouteBaseName = useRouteBaseName()

const items = computed(() => [
  ...(features.value.sights ? [{ name: 'sights', label: label('navSights'), icon: 'i-lucide-landmark' }] : []),
  ...(features.value.tours ? [{ name: 'tours', label: label('navTours'), icon: 'i-lucide-route' }] : []),
  ...(features.value.live ? [{ name: 'live-data', label: label('navLive'), icon: 'i-lucide-radio' }] : [])
])

function active(name: string) {
  const current = String(getRouteBaseName(route) || '')
  return current === name || current.startsWith(`${name}-`)
}
</script>

<template>
  <nav
    v-if="items.length > 0"
    :aria-label="cityLabel(locale, 'mainNav')"
    class="fixed top-[52px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-city-line bg-city-surface/90 p-1 shadow-city backdrop-blur-sm md:top-3"
  >
    <NuxtLink
      v-for="item in items"
      :key="item.name"
      :to="localePath({ name: item.name })"
      :aria-current="active(item.name) ? 'page' : undefined"
      class="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap no-underline"
      :class="active(item.name) ? 'bg-city-cta text-city-cta-ink' : 'text-city-muted hover:text-city-ink'"
    >
      <UIcon
        :name="item.icon"
        class="size-3.5"
      />
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>
