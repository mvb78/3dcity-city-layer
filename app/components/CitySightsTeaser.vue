<script setup lang="ts">
const localePath = useLocalePath()
const { locale } = useI18n()
const label = useCityLabel()
const sights = await useSightList()
const features = await useCityFeatures()

const featured = computed(() =>
  sights.value.filter(item => item.page && item.featured && item.thumb).sort((a, b) => a.order - b.order).slice(0, 6)
)
</script>

<template>
  <section
    v-if="featured.length > 0 || features.live || features.tours"
    class="pt-14"
    :aria-label="label('featuredTitle')"
  >
    <template v-if="featured.length > 0">
      <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 class="m-0 text-[clamp(24px,4vw,34px)] font-bold tracking-[-0.02em]">
          {{ label('featuredTitle') }}
        </h2>
        <NuxtLink
          :to="localePath({ name: 'sights' })"
          class="text-sm font-semibold text-city-accent no-underline hover:underline"
        >
          {{ label('featuredAll') }} →
        </NuxtLink>
      </div>
      <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-3">
        <li
          v-for="item in featured"
          :key="item.slug"
        >
          <NuxtLink
            :to="localePath({ name: 'sights-slug', params: { slug: item.slug } })"
            class="group block overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city no-underline hover:border-city-accent"
          >
            <img
              :src="item.thumb"
              :alt="item.name[locale] || item.name.de"
              width="480"
              height="270"
              loading="lazy"
              class="block aspect-video w-full object-cover"
            >
            <span class="block px-3 py-2.5 text-sm font-semibold text-city-ink group-hover:text-city-accent">
              {{ item.name[locale] || item.name.de }}
            </span>
          </NuxtLink>
        </li>
      </ul>
    </template>

    <NuxtLink
      v-if="features.tours"
      :to="localePath({ name: 'tours' })"
      class="mt-6 flex items-center gap-3 rounded-xl border border-city-line bg-city-surface shadow-city px-4 py-3.5 no-underline hover:border-city-accent"
    >
      <UIcon
        name="i-lucide-route"
        class="size-5 shrink-0 text-city-accent"
      />
      <span>
        <span class="block text-[15px] font-semibold text-city-ink">{{ label('tourTeaser') }}</span>
        <span class="block text-[13px] text-city-muted">{{ label('tourTeaserText') }}</span>
      </span>
    </NuxtLink>

    <NuxtLink
      v-if="features.live"
      :to="localePath({ name: 'live-data' })"
      class="mt-3 flex items-center gap-3 rounded-xl border border-city-line bg-city-surface shadow-city px-4 py-3.5 no-underline hover:border-city-accent"
    >
      <UIcon
        name="i-lucide-radio"
        class="size-5 shrink-0 text-city-accent"
      />
      <span>
        <span class="block text-[15px] font-semibold text-city-ink">{{ label('liveTeaser') }}</span>
        <span class="block text-[13px] text-city-muted">{{ label('liveTeaserText') }}</span>
      </span>
    </NuxtLink>
  </section>
</template>
