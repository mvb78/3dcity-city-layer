<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()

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
    <UButton
      v-for="item in availableLocales"
      :key="item.code"
      type="button"
      :aria-label="`${item.label} – ${item.name}`"
      :aria-pressed="locale === item.code"
      size="xs"
      :variant="locale === item.code ? 'solid' : 'ghost'"
      :color="locale === item.code ? 'primary' : 'neutral'"
      class="cursor-pointer rounded-full px-3 font-semibold"
      :class="locale === item.code ? 'bg-city-cta text-city-cta-ink hover:bg-city-cta-hover' : 'text-city-muted hover:text-city-ink'"
      @click="setLocale(item.code as typeof locale)"
    >
      {{ item.label }}
    </UButton>
  </nav>
</template>
