<script setup lang="ts">
import type { HighlightItem } from '../../../shared/types'

const props = defineProps<{
  instanceId: string
  blockId: string
  data: {
    title: string
    subtitle?: string
    columns?: number
    highlights?: string[]
  }
  allHighlights: HighlightItem[]
}>()

const { locale, defaultLocale } = useI18n()

function pickLocale(map: Record<string, string> | undefined): string {
  if (!map) return ''
  return map[locale.value] || map[defaultLocale] || map.en || map.de || Object.values(map)[0] || ''
}

const resolvedItems = computed(() => {
  const visible = props.allHighlights.filter(item => item.visible !== false)
  const slugs = props.data.highlights
  if (Array.isArray(slugs) && slugs.length > 0) {
    return slugs
      .map(slug => visible.find(item => item.slug === slug))
      .filter((item): item is HighlightItem => Boolean(item))
  }
  return visible.slice().sort((a, b) => (a.order ?? 10) - (b.order ?? 10))
})

const gridColsClass = computed(() =>
  props.data.columns === 2
    ? 'grid-cols-1 sm:grid-cols-2'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
)
</script>

<template>
  <section
    :data-marpos-instance="instanceId"
    :data-marpos-block-id="blockId"
    data-marpos-placement="section"
    class="mt-14"
  >
    <h2 class="m-0 mb-2 text-[clamp(24px,4vw,34px)] font-bold tracking-[-0.02em]">
      {{ data.title }}
    </h2>
    <p
      v-if="data.subtitle"
      class="m-0 mb-5 max-w-[700px] text-city-muted"
    >
      {{ data.subtitle }}
    </p>

    <div
      class="grid gap-3.5"
      :class="gridColsClass"
    >
      <article
        v-for="item in resolvedItems"
        :key="item.slug"
        class="rounded-2xl border border-city-line bg-city-surface shadow-city p-5"
      >
        <UIcon
          :name="item.icon"
          class="size-7 text-city-accent"
        />
        <h3 class="mt-2.5 mb-1.5 text-[17px] font-semibold text-city-ink">
          {{ pickLocale(item.title) }}
        </h3>
        <p class="m-0 text-[14.5px] text-city-muted">
          {{ pickLocale(item.description) }}
        </p>
      </article>
    </div>
  </section>
</template>
