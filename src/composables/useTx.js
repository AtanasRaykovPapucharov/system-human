import { useI18n } from 'vue-i18n'
import { tr } from 'src/data'

/** Returns a resolver for bilingual { bg, en } content objects in the current locale. */
export function useTx() {
  const { locale } = useI18n({ useScope: 'global' })
  const tx = (v) => tr(v, locale.value)
  return { tx, locale }
}
