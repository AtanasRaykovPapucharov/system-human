import { defineBoot } from '@quasar/app-vite'
import { createI18n } from 'vue-i18n'
import messages from 'src/i18n'

export const SUPPORTED_LOCALES = ['bg', 'en']

function initialLocale() {
  try {
    const saved = JSON.parse(localStorage.getItem('sh.settings') || '{}').locale
    if (SUPPORTED_LOCALES.includes(saved)) return saved
  } catch {
    /* ignore */
  }
  const nav = (navigator.language || 'bg').slice(0, 2).toLowerCase()
  return nav === 'en' ? 'en' : 'bg'
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: initialLocale(),
  fallbackLocale: 'en',
  messages
})

export default defineBoot(({ app }) => {
  app.use(i18n)
})
