/**
 * Readable form of an OpenStreetMap `opening_hours` value: days, months and the few keywords are
 * translated, the rest stays as written. Returns one line per rule.
 */
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const WORDS: Record<string, { off: string, ph: string, sh: string, always: string }> = {
  de: { off: 'geschlossen', ph: 'Feiertage', sh: 'Schulferien', always: 'durchgehend geöffnet' },
  en: { off: 'closed', ph: 'public holidays', sh: 'school holidays', always: 'open 24 hours' },
  fr: { off: 'fermé', ph: 'jours fériés', sh: 'vacances scolaires', always: 'ouvert 24 h/24' },
  nl: { off: 'gesloten', ph: 'feestdagen', sh: 'schoolvakanties', always: 'dag en nacht open' }
}

// 1 January 2024 was a Monday.
const format = (locale: string, options: Intl.DateTimeFormatOptions, date: Date) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(date).replace(/\.$/, '')

export function openingHours(value: string, locale: string): string[] {
  const words = WORDS[locale] || WORDS.en!
  if (value.trim() === '24/7') return [words.always]
  return value.split(/;|\|\|/).map(rule => rule.trim()).filter(Boolean).map(rule => rule
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, day => format(locale, { weekday: 'short' }, new Date(Date.UTC(2024, 0, 1 + DAYS.indexOf(day)))))
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, month => format(locale, { month: 'short' }, new Date(Date.UTC(2024, MONTHS.indexOf(month), 1))))
    .replace(/\bPH\b/g, words.ph)
    .replace(/\bSH\b/g, words.sh)
    .replace(/\b(off|closed)\b/g, words.off)
    .replace(/(\d)-(\d)/g, '$1–$2')
    .replace(/([\p{L}.])-(?=\p{L})/gu, '$1–')
    .replace(/,(?=\S)/g, ', '))
}
