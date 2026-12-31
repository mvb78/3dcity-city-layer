import { fileURLToPath } from 'node:url'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export interface CityContentConfigOptions {
  /**
   * Locale codes enabled for this city website (e.g. `['de', 'en', 'fr', 'nl']`).
   */
  locales?: string[]
}

const DEFAULT_LOCALES = ['de', 'en', 'fr', 'nl']

function createLocalizedTextSchema(locales: string[]) {
  const shape: Record<string, ReturnType<typeof z.string>> = {}
  for (const code of locales) {
    shape[code] = z.string().min(1)
  }
  return z.object(shape)
}

export function defineCityContentConfig(options: CityContentConfigOptions = {}) {
  const locales = options.locales?.length ? options.locales : DEFAULT_LOCALES

  const pageName = z
    .string()
    .trim()
    .optional()
    .editor({ label: 'Name' })
    .describe('Internal name shown in Studio; does not change the website heading or URL.')

  const studioBlocks = z
    .object({
      blocks: z.array(
        z.object({
          id: z.string(),
          label: z.string(),
          type: z.enum(['markdown', 'fields']),
          component: z.string().optional(),
          slot: z.string().optional(),
          field: z.string().optional(),
          icon: z.string().optional(),
          locale: z.string().optional()
        })
      )
    })
    .optional()
    .editor({ hidden: true })

  const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  const sectionEnvelope = z.object({
    id: z.string().regex(uuidV4),
    blockId: z.string().regex(/^@[a-z0-9-]+\/[a-z0-9-]+$/),
    version: z.string().regex(/^[0-9]+\.[0-9]+\.[0-9]+$/),
    data: z.record(z.string(), z.any()),
    studioAvailability: z.record(z.string(), z.any()).optional()
  })

  // Nuxt Content maps integer schemas to TEXT; use number for numeric SQL sorting.
  const sortOrder = z.number().nonnegative().default(10)

  const localizedText = createLocalizedTextSchema(locales)

  // Day of the last change of the content (YYYY-MM-DD, quoted in YAML): `lastmod` in the sitemap.
  const updated = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()

  const mediaImage = z.object({
    src: z.string().min(1).editor({ input: 'media' }),
    alt: z.string().min(1)
  })

  const createHomeSchema = () => z.object({
    pageName,
    title: z.string().min(1),
    description: z.string().min(1),
    updated,
    studio: studioBlocks,
    hero: z.object({
      kicker: z.string().min(1),
      heading: z.string().min(1),
      image: z.string().min(1).editor({ input: 'media' }),
      imageAlt: z.string().min(1),
      ctaLabel: z.string().min(1),
      note: z.string().min(1),
      livebar: z.string().min(1),
      weatherTemplate: z.string().min(1).describe('Use {t} as placeholder for current temperature in °C.'),
      coordinates: z.object({
        lat: z.number().min(-90).max(90),
        lon: z.number().min(-180).max(180)
      })
    }),
    sections: z.array(sectionEnvelope).default([]),
    footer: z.object({
      text: z.string().min(1),
      credits: z.string().min(1),
      backToSiteLabel: z.string().min(1),
      openDirectLabel: z.string().min(1),
      links: z.array(z.object({
        label: z.string().min(1),
        to: z.string().min(1)
      })).default([])
    })
  })

  const createPageSchema = () => z.object({
    pageName,
    title: z.string().min(1),
    description: z.string().optional(),
    updated,
    studio: studioBlocks,
    sections: z.array(sectionEnvelope).optional(),
    navigation: z.object({
      title: z.string().optional(),
      icon: z.string().optional().editor({ input: 'icon' })
    }).optional()
  })

  const imageSchema = z.object({
    pageName,
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    title: z.string().min(1),
    visible: z.boolean().default(true),
    order: sortOrder,
    image: mediaImage,
    thumbnail: mediaImage.optional(),
    categories: z.array(z.string().trim().min(1)).default([]),
    credit: z.string().optional()
  })

  const specialSchema = z.object({
    pageName,
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    kind: z.enum(['xmas', 'tour', 'promo']).default('promo'),
    visible: z.boolean().default(true),
    order: sortOrder,
    icon: z.string().min(1).editor({ input: 'icon' }).default('i-lucide-sparkles'),
    worldQuery: z.string().default(''),
    image: z.string().min(1).editor({ input: 'media' }),
    imageAlt: z.string().min(1),
    title: localizedText,
    description: localizedText,
    daysTemplate: localizedText.optional(),
    ctaLabel: localizedText
  })

  const highlightSchema = z.object({
    pageName,
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    visible: z.boolean().default(true),
    order: sortOrder,
    icon: z.string().min(1).editor({ input: 'icon' }),
    title: localizedText,
    description: localizedText
  })

  const impressionSchema = z.object({
    pageName,
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    visible: z.boolean().default(true),
    order: sortOrder,
    image: z.string().min(1).editor({ input: 'media' }),
    alt: z.string().min(1),
    caption: localizedText
  })

  const localizedLoose = z.record(z.string(), z.string())

  // Generated by `scripts/sync-world.mjs` from the engine city profile and sights list.
  const sightSchema = z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: localizedLoose,
    order: z.number().default(100),
    featured: z.boolean().default(false),
    page: z.boolean().default(false),
    category: z.string(),
    kind: localizedLoose,
    lat: z.number(),
    lon: z.number(),
    e: z.number(),
    n: z.number(),
    wikidata: z.string().optional(),
    image: z.string().optional(),
    thumb: z.string().optional(),
    imageNote: localizedLoose.optional(),
    map: z.string().optional(),
    visit: z.object({
      hours: z.string().optional(),
      checked: z.string().optional(),
      osm: z.string().optional(),
      website: z.string().optional(),
      tickets: z.union([z.string(), z.record(z.string(), z.string())]).optional()
    }).optional(),
    pin: z.object({ x: z.number(), y: z.number() }).optional(),
    note: z.string().optional(),
    texts: z.record(z.string(), z.object({
      text: z.string(),
      title: z.string(),
      url: z.string(),
      rev: z.number().optional(),
      translated: z.boolean().optional(),
      from: z.string().optional()
    })).default({}),
    updated
  })

  const liveDataSchema = z.object({
    slug: z.string(),
    icon: z.string(),
    group: z.enum(['environment', 'mobility', 'city']),
    order: z.number().default(100),
    title: localizedLoose,
    description: localizedLoose,
    interval: localizedLoose,
    sources: z.array(z.object({
      name: z.string(),
      provider: z.string(),
      url: z.string(),
      license: z.string().nullable(),
      licenseUrl: z.string().nullable(),
      fallback: z.boolean().optional()
    })),
    updated
  })

  // Generated by `scripts/sync-world.mjs` from the stamp tours of the 3D world (/tours.json).
  const mapFrame = z.object({ lat: z.number(), lon: z.number(), metresPerPixel: z.number() })
  const percent = z.object({ x: z.number(), y: z.number() })
  const tourSchema = z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    id: z.string(),
    order: z.number().default(100),
    day: z.boolean().optional(),
    badge: z.string(),
    title: localizedLoose,
    sub: localizedLoose,
    metres: z.number(),
    minutes: z.number(),
    worldQuery: z.string(),
    map: z.string().optional(),
    frame: mapFrame,
    frameAll: mapFrame,
    route: z.array(z.array(z.number())),
    routeAll: z.array(z.array(z.number())),
    stops: z.array(z.object({
      name: localizedLoose,
      text: localizedLoose,
      stamp: z.string(),
      time: z.string().optional(),
      minutes: z.number().optional(),
      lat: z.number(),
      lon: z.number(),
      at: z.object({ e: z.number(), n: z.number() }),
      look: z.object({ e: z.number(), n: z.number() }),
      sight: z.string().optional(),
      image: z.string().optional(),
      thumb: z.string().optional(),
      pin: percent,
      pinAll: percent
    })),
    legs: z.record(z.string(), z.object({ metres: z.number(), route: z.array(z.array(z.number())) })).optional(),
    lunch: z.object({
      after: z.number(),
      minutes: z.number(),
      places: z.array(z.object({ name: z.string(), kind: z.string(), metres: z.number(), osm: z.string(), website: z.string().optional(), hours: z.string().optional() }))
    }).optional(),
    updated
  })

  const collections: Record<string, ReturnType<typeof defineCollection>> = {}

  for (const code of locales) {
    collections[`home_${code}`] = defineCollection({
      type: 'page',
      source: `${code}/1.home/1.welcome.md`,
      schema: createHomeSchema()
    })
  }

  for (const code of locales) {
    collections[`pages_${code}`] = defineCollection({
      type: 'page',
      source: {
        include: `${code}/2.pages/*.md`,
        exclude: ['**/.navigation.yml'],
        prefix: '/'
      },
      schema: createPageSchema()
    })
  }

  // Legal pages shipped with the layer (Impressum/Datenschutz).
  // A city can override them by providing its own files in `<locale>/2.pages/`.
  for (const code of locales) {
    collections[`legal_${code}`] = defineCollection({
      type: 'page',
      source: {
        include: '2.pages/*.md',
        exclude: ['**/.navigation.yml'],
        prefix: '/',
        cwd: fileURLToPath(new URL(`../content/${code}`, import.meta.url))
      },
      schema: createPageSchema()
    })
  }

  collections.images = defineCollection({
    type: 'data',
    source: {
      include: '3.images/*.yml',
      exclude: ['**/.navigation.yml']
    },
    schema: imageSchema
  })

  collections.specials = defineCollection({
    type: 'data',
    source: {
      include: '4.specials/*.yml',
      exclude: ['**/.navigation.yml']
    },
    schema: specialSchema
  })

  collections.highlights = defineCollection({
    type: 'data',
    source: {
      include: '5.highlights/*.yml',
      exclude: ['**/.navigation.yml']
    },
    schema: highlightSchema
  })

  collections.impressions = defineCollection({
    type: 'data',
    source: {
      include: '6.impressions/*.yml',
      exclude: ['**/.navigation.yml']
    },
    schema: impressionSchema
  })

  collections.sights = defineCollection({
    type: 'data',
    source: { include: '7.sights/*.json' },
    schema: sightSchema
  })

  collections.liveData = defineCollection({
    type: 'data',
    source: { include: '8.live-data/*.json' },
    schema: liveDataSchema
  })

  collections.tours = defineCollection({
    type: 'data',
    source: { include: '9.tours/*.json' },
    schema: tourSchema
  })

  return defineContentConfig({ collections })
}
