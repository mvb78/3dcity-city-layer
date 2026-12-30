import type { LiveFeature, SightItem, TourItem } from '../../shared/city-data'
import type { CityHomeDoc } from '../../shared/types'
import { cityPath } from '../../shared/routes'

const query = (name: string) => (queryCollection as (name: string) => any)(name)

/** Sight fields without the long texts: enough for lists, the nav and the home teaser. */
export type SightListItem = Omit<SightItem, 'texts'>

const LIST_FIELDS = ['slug', 'name', 'order', 'featured', 'page', 'category', 'kind', 'lat', 'lon', 'image', 'thumb', 'pin', 'visit'] as const

/** Name of the city in the current language (`cityNames`), else its display name (`cityName`). */
export function useCityName(): string {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const own = (config.public.cityNames as Record<string, string> | undefined)?.[locale.value]
  if (own) return own
  const set = String(config.public.cityName || '')
  if (set) return set
  const host = String(config.public.engineUrl || '').match(/\/\/(?:world\.)?([a-z-]+)\./)?.[1] || ''
  return host ? host.charAt(0).toUpperCase() + host.slice(1) : '3DCITY.LIVE'
}

/** Which of the optional layer pages this city has content for. */
export async function useCityFeatures() {
  const { data } = await useAsyncData('city-features', async () => {
    const [sights, live, tours] = await Promise.all([
      query('sights').count() as Promise<number>,
      query('liveData').count() as Promise<number>,
      query('tours').count() as Promise<number>
    ])
    return { sights: Number(sights) > 0, live: Number(live) > 0, tours: Number(tours) > 0 }
  })
  return computed(() => data.value ?? { sights: false, live: false, tours: false })
}

export async function useSightList() {
  const { data } = await useAsyncData('city-sight-list', async () => {
    const items: SightListItem[] = await query('sights').select(...LIST_FIELDS).all()
    return items.map(item => ({ ...item, page: Boolean(item.page), featured: Boolean(item.featured) }))
  })
  return computed(() => data.value ?? [])
}

export async function useLiveFeatures() {
  const { data } = await useAsyncData('city-live-data', async () => {
    const items: LiveFeature[] = await query('liveData').all()
    return items.sort((a, b) => a.order - b.order)
  })
  return computed(() => data.value ?? [])
}

export async function useTourList() {
  const { data } = await useAsyncData('city-tour-list', async () => {
    const items: TourItem[] = await query('tours').all()
    return items.sort((a, b) => a.order - b.order)
  })
  return computed(() => data.value ?? [])
}

/** Link that opens the 3D world at the first stop of a tour and starts it. */
export function useTourLink() {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const base = String(config.public.engineUrl || '').replace(/\/+$/, '')
  return (tour: Pick<TourItem, 'worldQuery'>) => `${base}/?${tour.worldQuery}&lang=${locale.value}`
}

/** Link to a place in the 3D world (engine deep link). */
export function useWorldLink() {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const base = String(config.public.engineUrl || '').replace(/\/+$/, '')
  return (slug?: string) => slug
    ? `${base}/?poi=${encodeURIComponent(slug)}&lang=${locale.value}`
    : `${base}/?lang=${locale.value}`
}

export function useCityLabel() {
  const { locale } = useI18n()
  return (key: string, vars: Record<string, string | number> = {}) => cityLabel(locale.value, key, vars)
}

/** Absolute URL of a localised layer page, for JSON-LD and canonical-like uses. */
export function useAbsolute() {
  const { baseUrl } = useI18n()
  return (path: string) => `${baseUrl.value}${path}`
}

export { cityPath }

/** Home document of the current language: footer texts and the back-to-site label of the layer pages. */
export async function useCityHome() {
  const { locale } = useI18n()
  const { data } = await useAsyncData<CityHomeDoc | null>(
    () => `city-page-chrome-${locale.value}`,
    () => query(`home_${locale.value}`).first(),
    { watch: [locale] }
  )
  return data
}

/** Link that starts a guided walk past these places in the 3D world. */
export function useWalkLink() {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const base = String(config.public.engineUrl || '').replace(/\/+$/, '')
  return (slugs: string[]) => `${base}/?walk=${slugs.map(encodeURIComponent).join(',')}&lang=${locale.value}`
}
