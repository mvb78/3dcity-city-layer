<script setup lang="ts">
const label = useCityLabel()

// Light is the default; the visitor's choice is remembered by Nuxt's colour mode (localStorage).
const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const text = computed(() => isDark.value ? label('themeLight') : label('themeDark'))

function toggle() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <ClientOnly>
    <button
      type="button"
      class="grid size-9 cursor-pointer place-items-center rounded-full border border-city-line bg-city-surface/90 text-city-ink shadow-city backdrop-blur-sm transition-colors hover:bg-city-chip"
      :aria-label="text"
      :title="text"
      @click="toggle"
    >
      <UIcon
        :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon'"
        class="size-[18px]"
      />
    </button>
    <template #fallback>
      <span
        class="block size-9"
        aria-hidden="true"
      />
    </template>
  </ClientOnly>
</template>
