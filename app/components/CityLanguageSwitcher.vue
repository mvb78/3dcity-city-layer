<script setup lang="ts">
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const availableLocales = computed(() =>
  locales.value.map((entry) => ({
    code: entry.code,
    label: (entry as { label?: string }).label || entry.code.toUpperCase(),
    name: entry.name || entry.code.toUpperCase()
  }))
)
</script>

<template>
  <nav
    aria-label="Language"
    translate="no"
    class="notranslate flex items-center gap-1 rounded-full border border-city-line bg-city-surface/90 p-1 shadow-city backdrop-blur-sm"
  >
    <!-- `:locale="false"`: the path is already localised, the link must not add the current language again.
         `external` loads the page anew: after an in-app switch Chrome would go on translating the new page
         from the old language ("Gebaut with ❤ and open dating."). -->
    <UButton
      v-for="item in availableLocales"
      :key="item.code"
      :to="switchLocalePath(item.code as typeof locale)"
      :locale="false"
      external
      :hreflang="item.code"
      :aria-label="`${item.label} – ${item.name}`"
      :aria-current="locale === item.code ? 'true' : undefined"
      size="xs"
      :variant="locale === item.code ? 'solid' : 'ghost'"
      :color="locale === item.code ? 'primary' : 'neutral'"
      class="cursor-pointer rounded-full px-3 font-semibold"
      :class="locale === item.code ? 'bg-city-cta text-city-cta-ink hover:bg-city-cta-hover' : 'text-city-muted hover:text-city-ink'"
    >
      {{ item.label }}
    </UButton>
  </nav>
</template>
