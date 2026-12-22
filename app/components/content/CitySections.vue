<template>
  <div class="space-y-8">
    <div class="city-prose">
      <slot />
    </div>
    <section
      v-if="$slots.details"
      class="rounded-2xl border border-city-line bg-city-surface shadow-city p-6"
    >
      <div class="city-prose">
        <slot name="details" />
      </div>
    </section>
  </div>
</template>
