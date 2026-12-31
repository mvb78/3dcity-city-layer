<script setup lang="ts">
// Map picture with the route(s) and stops on top. Positions are percent of the picture (render-maps.mjs).
const props = defineProps<{
  src: string
  alt: string
  routes: Array<{ points: number[][], color: string, dash?: string }>
  pins?: Array<{ x: number, y: number, label: string, to?: string, color?: string, n?: number }>
  caption?: string
}>()

const path = (points: number[][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
</script>

<template>
  <figure class="relative m-0 overflow-hidden rounded-xl border border-city-line bg-city-surface shadow-city">
    <div class="relative">
      <img
        :src="src"
        :alt="alt"
        width="1200"
        height="900"
        class="block aspect-[4/3] w-full object-cover"
      >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        class="absolute inset-0 size-full"
      >
        <path
          v-for="(route, index) in routes"
          :key="index"
          :d="path(route.points)"
          fill="none"
          :stroke="route.color"
          stroke-width="3.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          :stroke-dasharray="route.dash"
          vector-effect="non-scaling-stroke"
          opacity="0.95"
        />
      </svg>
      <template v-for="(pin, index) in pins || []" :key="index">
        <NuxtLink
          v-if="pin.to"
          :to="pin.to"
          :title="pin.label"
          :aria-label="`${pin.n ?? index + 1}: ${pin.label}`"
          class="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white shadow-sm no-underline hover:scale-125"
          :style="{ left: `${pin.x}%`, top: `${pin.y}%`, background: pin.color || '#e8590c' }"
        >
          {{ pin.n ?? index + 1 }}
        </NuxtLink>
        <span
          v-else
          :title="pin.label"
          class="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white shadow-sm"
          :style="{ left: `${pin.x}%`, top: `${pin.y}%`, background: pin.color || '#e8590c' }"
        >{{ pin.n ?? index + 1 }}</span>
      </template>
    </div>
    <figcaption
      v-if="caption"
      class="px-4 py-2 text-xs text-city-muted"
    >
      {{ caption }}
    </figcaption>
  </figure>
</template>
