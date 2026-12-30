<script setup lang="ts">
import type { SightItem } from '../../shared/city-data'
import { openingHours } from '../../shared/opening-hours'

const props = defineProps<{ visit: NonNullable<SightItem['visit']> }>()
const { locale } = useI18n()
const label = useCityLabel()
// A language without its own official page gets the English one, else the German one.
const tickets = computed(() => {
  const t = props.visit.tickets
  return typeof t === 'object' ? t[locale.value] || t.en || t.de : t
})
const lines = computed(() => props.visit.hours ? openingHours(props.visit.hours, locale.value) : [])
const checked = computed(() => props.visit.checked
  ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(props.visit.checked))
  : '')
</script>

<template>
  <div class="rounded-xl border border-city-line bg-city-surface p-4 text-[14.5px] shadow-city">
    <h2 class="mt-0 mb-2 text-base font-bold text-city-ink">
      {{ label('visitTitle') }}
    </h2>
    <template v-if="lines.length">
      <p class="m-0 text-xs font-bold tracking-[0.12em] text-city-muted uppercase">
        {{ label('visitHours') }}
      </p>
      <ul class="m-0 mt-1 mb-1 list-none p-0 text-city-ink">
        <li v-for="line in lines" :key="line">
          {{ line }}
        </li>
      </ul>
      <p class="m-0 text-xs text-city-muted">
        <a
          :href="`https://www.openstreetmap.org/${visit.osm}`"
          target="_blank"
          rel="noopener"
          class="text-city-muted underline underline-offset-2 hover:text-city-accent"
        >{{ label('visitFrom') }}</a>
        <span v-if="checked" class="ml-1">{{ label('visitChecked', { date: checked }) }}</span>
      </p>
    </template>
    <p v-else class="m-0 text-city-muted">
      {{ label('visitNoHours') }}
    </p>
    <ul v-if="visit.website || tickets" class="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
      <li v-if="tickets">
        <a :href="tickets" target="_blank" rel="noopener" class="font-semibold text-city-accent no-underline hover:underline">{{ label('visitTickets') }} ↗</a>
      </li>
      <li v-if="visit.website && visit.website !== tickets">
        <a :href="visit.website" target="_blank" rel="noopener" class="font-semibold text-city-accent no-underline hover:underline">{{ label('visitWebsite') }} ↗</a>
      </li>
    </ul>
  </div>
</template>
