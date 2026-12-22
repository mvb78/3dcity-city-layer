<script setup lang="ts">
import type { SpecialItem } from '../../../shared/types'

const props = defineProps<{
  instanceId: string
  blockId: string
  data: {
    eyebrow?: string
    title?: string
    specials?: string[]
  }
  allSpecials: SpecialItem[]
  xmasState: { stallCount: number; daysLeft: number } | null
}>()

const { locale, defaultLocale } = useI18n()
const localePath = useLocalePath()

function pickLocale(map: Record<string, string> | undefined): string {
  if (!map) return ''
  return map[locale.value] || map[defaultLocale] || map.en || map.de || Object.values(map)[0] || ''
}

function worldLink(query?: string) {
  const base = localePath('/world')
  if (!query) return base
  return `${base}?${query.replace(/^\?/, '')}`
}

const resolvedItems = computed(() => {
  const visible = props.allSpecials.filter(item => item.visible !== false)
  const slugs = props.data.specials
  const list = Array.isArray(slugs) && slugs.length > 0
    ? slugs
        .map(slug => visible.find(item => item.slug === slug))
        .filter((item): item is SpecialItem => Boolean(item))
    : visible.slice().sort((a, b) => (a.order ?? 10) - (b.order ?? 10))

  return list.filter((item) => {
    if (item.kind === 'xmas') return Boolean(props.xmasState)
    return true
  })
})

function renderDescription(item: SpecialItem): string {
  const raw = pickLocale(item.description)
  if (item.kind === 'xmas' && props.xmasState) {
    return raw.replace('{s}', String(props.xmasState.stallCount))
  }
  return raw
}

function renderDays(item: SpecialItem): string {
  if (item.kind !== 'xmas' || !props.xmasState || !item.daysTemplate) return ''
  return pickLocale(item.daysTemplate).replace('{n}', String(props.xmasState.daysLeft))
}
</script>

<template>
  <section
    v-if="resolvedItems.length > 0"
    :data-marpos-instance="instanceId"
    :data-marpos-block-id="blockId"
    data-marpos-placement="section"
    class="mt-11 space-y-6"
  >
    <div v-if="data.eyebrow || data.title">
      <p
        v-if="data.eyebrow"
        class="m-0 mb-1 text-xs font-bold tracking-[0.12em] text-city-accent uppercase"
      >
        {{ data.eyebrow }}
      </p>
      <h2
        v-if="data.title"
        class="m-0 text-[clamp(24px,4vw,34px)] font-bold tracking-[-0.02em]"
      >
        {{ data.title }}
      </h2>
    </div>

    <article
      v-for="item in resolvedItems"
      :key="item.slug"
      class="grid grid-cols-1 overflow-hidden rounded-[20px] border border-[var(--city-special-line)] bg-[linear-gradient(120deg,var(--city-special-from),var(--city-special-to))] shadow-city sm:grid-cols-[1.2fr_0.8fr]"
    >
      <div class="p-7">
        <h2 class="m-0 mb-2 text-[clamp(22px,3.4vw,30px)] font-bold tracking-[-0.02em] text-city-ink">
          {{ pickLocale(item.title) }}
        </h2>
        <p class="m-0 mb-2 text-city-muted">
          {{ renderDescription(item) }}
        </p>
        <p
          v-if="renderDays(item)"
          class="m-0 mb-4 font-bold text-city-accent"
        >
          {{ renderDays(item) }}
        </p>
        <div class="mt-4">
          <UButton
            :to="worldLink(item.worldQuery)"
            size="lg"
            color="primary"
            variant="solid"
            :icon="item.icon || 'i-lucide-sparkles'"
            class="rounded-xl bg-city-cta px-5 py-3 font-extrabold text-city-cta-ink hover:bg-city-cta-hover"
          >
            {{ pickLocale(item.ctaLabel) }}
          </UButton>
        </div>
      </div>
      <img
        :src="item.image"
        :alt="item.imageAlt"
        loading="lazy"
        class="h-full min-h-[200px] w-full object-cover"
      >
    </article>
  </section>
</template>
