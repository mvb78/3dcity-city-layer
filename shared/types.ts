export interface PageSectionEnvelope {
  id: string
  blockId: string
  version: string
  data: Record<string, any>
}

export interface SpecialItem {
  slug: string
  kind: 'xmas' | 'tour' | 'promo'
  visible?: boolean
  order?: number
  icon?: string
  worldQuery?: string
  image: string
  imageAlt: string
  title: Record<string, string>
  description: Record<string, string>
  daysTemplate?: Record<string, string>
  ctaLabel: Record<string, string>
}

export interface HighlightItem {
  slug: string
  visible?: boolean
  order?: number
  icon: string
  title: Record<string, string>
  description: Record<string, string>
}

export interface ImpressionItem {
  slug: string
  visible?: boolean
  order?: number
  image: string
  alt: string
  caption: Record<string, string>
}

export interface CityHomeDoc {
  title: string
  description: string
  hero: {
    kicker: string
    heading: string
    image: string
    imageAlt: string
    ctaLabel: string
    note: string
    livebar: string
    weatherTemplate: string
    coordinates: {
      lat: number
      lon: number
    }
  }
  sections?: PageSectionEnvelope[]
  footer: {
    text: string
    credits: string
    backToSiteLabel: string
    openDirectLabel: string
    links?: Array<{ label: string; to: string }>
  }
  [key: string]: any
}

export interface CityPageDoc {
  title: string
  description?: string
  sections?: PageSectionEnvelope[]
  [key: string]: any
}
