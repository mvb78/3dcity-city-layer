<script setup lang="ts">
const props = defineProps<{
  footer: string
  credits: string
  githubUrl: string
  githubLabel: string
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

function isExternal(url: string) {
  return /^https?:\/\//i.test(url) || url.startsWith('mailto:')
}
</script>

<template>
  <footer class="mt-auto border-t border-[#30363d] px-5 pt-6 pb-11 text-center text-[13.5px] text-[#9aa7b4]">
    <p class="m-0">
      {{ footer }}
    </p>
    <p class="mt-1 mb-0">
      {{ credits }} ·
      <a
        :href="githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="text-[#ffb454] hover:underline"
      >{{ githubLabel }}</a>
    </p>
    <div
      v-if="mergedLinks.length > 0"
      class="mt-3 flex flex-wrap items-center justify-center gap-3"
    >
      <UButton
        v-for="link in mergedLinks"
        :key="`${link.label}-${link.to}`"
        :to="isExternal(link.to) ? link.to : localePath(link.to)"
        :external="isExternal(link.to)"
        variant="link"
        color="neutral"
        size="xs"
        class="text-[#9aa7b4] hover:text-[#ffb454]"
      >
        {{ link.label }}
      </UButton>
    </div>
  </footer>
</template>
