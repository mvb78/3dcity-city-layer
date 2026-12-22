<script setup lang="ts">
import type { ImpressionItem } from '../../../shared/types'

const props = defineProps<{
  instanceId: string
  blockId: string
  data: {
    title: string
    subtitle?: string
    impressions?: string[]
  }
  allImpressions: ImpressionItem[]
}>()

const { locale, defaultLocale } = useI18n()
const lightboxOpen = ref(false)
const activeItem = ref<{ image: string; alt: string; caption: string } | null>(null)

function pickLocale(map: Record<string, string> | undefined): string {
  if (!map) return ''
  return map[locale.value] || map[defaultLocale] || map.en || map.de || Object.values(map)[0] || ''
}

const resolvedItems = computed(() => {
  const visible = props.allImpressions.filter(item => item.visible !== false)
  const slugs = props.data.impressions
  if (Array.isArray(slugs) && slugs.length > 0) {
    return slugs
      .map(slug => visible.find(item => item.slug === slug))
      .filter((item): item is ImpressionItem => Boolean(item))
  }
  return visible.slice().sort((a, b) => (a.order ?? 10) - (b.order ?? 10))
})

function openLightbox(item: ImpressionItem) {
  activeItem.value = {
    image: item.image,
    alt: item.alt,
    caption: pickLocale(item.caption)
  }
  lightboxOpen.value = true
}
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

    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      <figure
        v-for="item in resolvedItems"
        :key="item.slug"
        class="group m-0 cursor-zoom-in overflow-hidden rounded-2xl border border-city-line bg-city-surface shadow-city"
        @click="openLightbox(item)"
      >
        <div class="overflow-hidden">
          <img
            :src="item.image"
            :alt="item.alt"
            loading="lazy"
            class="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
          >
        </div>
        <figcaption class="px-3.5 py-2.5 text-sm text-city-muted">
          {{ pickLocale(item.caption) }}
        </figcaption>
      </figure>
    </div>

    <UModal
      v-model:open="lightboxOpen"
      :title="activeItem?.caption || ''"
      :ui="{ content: 'max-w-5xl bg-city-bg ring-city-line' }"
    >
      <template #body>
        <img
          v-if="activeItem"
          :src="activeItem.image"
          :alt="activeItem.alt"
          class="max-h-[80svh] w-full rounded-xl object-contain"
        >
      </template>
    </UModal>
  </section>
</template>
