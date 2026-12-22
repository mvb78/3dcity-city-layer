<script setup lang="ts">
const props = defineProps<{
  footer: string
  credits: string
  links?: Array<{ label: string; to: string }>
}>()

const localePath = useLocalePath()
const { locale } = useI18n()

const legalLabels: Record<string, { imprint: string, privacy: string }> = {
  de: { imprint: 'Impressum', privacy: 'Datenschutz' },
  en: { imprint: 'Imprint', privacy: 'Privacy Policy' },
  fr: { imprint: 'Mentions légales', privacy: 'Confidentialité' },
  nl: { imprint: 'Impressum', privacy: 'Privacy' }
}

const mergedLinks = computed(() => {
  const links = props.links ?? []
  const labels = legalLabels[locale.value] ?? legalLabels.de!
  const legal = [
    { label: labels.imprint, to: '/impressum' },
    { label: labels.privacy, to: '/datenschutz' }
  ]
  return [...links, ...legal.filter(entry => !links.some(link => link.to === entry.to))]
})

const features = await useCityFeatures()
const label = useCityLabel()
const cityPages = computed(() => [
  ...(features.value.sights ? [{ label: label('navSights'), name: 'sights' }] : []),
  ...(features.value.tours ? [{ label: label('navTours'), name: 'tours' }] : []),
  ...(features.value.live ? [{ label: label('navLive'), name: 'live-data' }] : [])
])

function isExternal(url: string) {
  return /^https?:\/\//i.test(url) || url.startsWith('mailto:')
}
</script>

<template>
  <footer class="mt-auto border-t border-city-line px-5 pt-6 pb-11 text-center text-[13.5px] text-city-muted">
    <p class="m-0">
      {{ footer }}
    </p>
    <p class="mt-1 mb-0">
      {{ credits }}
    </p>
    <div
      v-if="mergedLinks.length > 0 || cityPages.length > 0"
      class="mt-3 flex flex-wrap items-center justify-center gap-3"
    >
      <UButton
        v-for="entry in cityPages"
        :key="entry.name"
        :to="localePath({ name: entry.name })"
        variant="link"
        color="neutral"
        size="xs"
        class="text-city-muted hover:text-city-accent"
      >
        {{ entry.label }}
      </UButton>
      <UButton
        v-for="link in mergedLinks"
        :key="`${link.label}-${link.to}`"
        :to="isExternal(link.to) ? link.to : localePath(link.to)"
        :external="isExternal(link.to)"
        variant="link"
        color="neutral"
        size="xs"
        class="text-city-muted hover:text-city-accent"
      >
        {{ link.label }}
      </UButton>
    </div>
  </footer>
</template>
