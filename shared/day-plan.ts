import type { TourItem } from './city-data'

/** m/s of a person strolling through the city, as in scripts/tours.mjs. */
const STROLL = 1.25

export interface DayEntry {
  index: number
  /** Time of arrival, "10:00". */
  time: string
  /** Way from the chosen stop before, absent for the first one. */
  leg?: { metres: number, minutes: number }
  /** The lunch break comes before this stop. */
  lunch?: string
}

const minutesOf = (time = '10:00') => time.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
const roundUp = (min: number) => Math.ceil(min / 5) * 5

/**
 * Times of a day route for the chosen stops. Routes without lengths of visit (`minutes`) keep their
 * hand-made times and all stops.
 */
export function dayPlan(tour: TourItem, skipped: ReadonlySet<number>) {
  const planned = Boolean(tour.legs) && tour.stops.every(stop => stop.minutes)
  const chosen = tour.stops.map((_, i) => i).filter(i => !planned || !skipped.has(i))
  const start = minutesOf(tour.stops[0]?.time)
  const entries: DayEntry[] = []
  const route: number[][] = []
  let now = start, metres = 0, lunchDone = false
  chosen.forEach((index, n) => {
    const before = chosen[n - 1]
    const way = planned && before !== undefined ? tour.legs![`${before}-${index}`] : undefined
    let lunch: string | undefined
    // Only between two stops: a day that starts after or ends before the break has none.
    if (planned && tour.lunch && !lunchDone && before !== undefined && before <= tour.lunch.after && index > tour.lunch.after) {
      lunch = clock(roundUp(now))
      now = roundUp(now) + tour.lunch.minutes
      lunchDone = true
    }
    const walk = way ? Math.max(1, Math.round(way.metres / STROLL / 60)) : 0
    now += walk
    const time = planned ? roundUp(now) : minutesOf(tour.stops[index]!.time)
    entries.push({ index, time: clock(time), ...(way ? { leg: { metres: Math.round(way.metres / 10) * 10, minutes: walk } } : {}), ...(lunch ? { lunch } : {}) })
    now = time + (tour.stops[index]!.minutes || 0)
    if (way) {
      metres += way.metres
      route.push(...way.route)
    }
  })
  return {
    planned,
    entries,
    total: now - start,
    metres: planned ? metres : tour.metres,
    route: planned ? route : tour.route
  }
}
