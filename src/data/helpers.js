/** Bilingual text pair. */
export const t = (bg, en) => ({ bg, en })

/** List of bilingual pairs: L(['бг', 'en'], ['бг', 'en']) */
export const L = (...pairs) => pairs.map(([bg, en]) => ({ bg, en }))

/** Resolve a bilingual value for a locale (falls back to English, then Bulgarian). */
export function tr(value, locale) {
  if (value == null) return ''
  if (typeof value === 'string') return value
  return value[locale] ?? value.en ?? value.bg ?? ''
}
