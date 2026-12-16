/** Adds a schema.org JSON-LD block to the page head. */
export function useJsonLd(data: () => Record<string, unknown> | null | undefined) {
  useHead(() => {
    const value = data()
    if (!value) return {}
    return {
      script: [{
        key: 'json-ld',
        type: 'application/ld+json',
        // Escape "<" so content can never close the script element.
        innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...value }).replace(/</g, '\\u003c')
      }]
    }
  })
}
