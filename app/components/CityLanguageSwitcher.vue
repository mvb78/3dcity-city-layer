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
    class="notranslate fixed top-3 right-3 z-20 flex items-center gap-1 rounded-full border border-[#30363d] bg-[#0d1117]/80 p-1 backdrop-blur-md"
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
      :class="locale === item.code ? 'bg-[#ffb454] text-[#111] hover:bg-[#ffc478]' : 'text-[#9aa7b4] hover:text-[#e6edf3]'"
      @click="setLocale(item.code as typeof locale)"
    >
      {{ item.label }}
    </UButton>
  </nav>
</template>
