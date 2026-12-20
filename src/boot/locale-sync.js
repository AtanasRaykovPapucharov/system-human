import { defineBoot } from '@quasar/app-vite'
import { Quasar, Dark } from 'quasar'
import { watch } from 'vue'
import langBg from 'quasar/lang/bg'
import langEn from 'quasar/lang/en-US'
import { i18n } from './i18n'
import { useSettingsStore, initSettingsPersistence } from 'stores/settings'
import { useProgressStore, initProgressPersistence } from 'stores/progress'
import { useGameStore, initGamePersistence } from 'stores/game'

// Hydrates persisted stores and keeps vue-i18n, Quasar's language pack,
// <html lang> and dark mode in sync with the settings store.
export default defineBoot(() => {
  const settings = useSettingsStore()
  settings.locale = i18n.global.locale.value
  initSettingsPersistence(settings)
  initGamePersistence(useGameStore())
  initProgressPersistence(useProgressStore())

  watch(
    () => settings.locale,
    (loc) => {
      i18n.global.locale.value = loc
      Quasar.lang.set(loc === 'bg' ? langBg : langEn)
      document.documentElement.setAttribute('lang', loc)
    },
    { immediate: true }
  )

  watch(
    () => settings.dark,
    (d) => {
      Dark.set(d)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', d ? '#0a1820' : '#eef4f3')
    },
    { immediate: true }
  )
})
