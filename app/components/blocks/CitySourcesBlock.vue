<script setup lang="ts">
defineProps<{
  instanceId: string
  blockId: string
  data: {
    title: string
    text: string
  }
}>()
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
    <p class="m-0 max-w-[780px] text-city-muted">
      {{ data.text }}
    </p>
  </section>
</template>
