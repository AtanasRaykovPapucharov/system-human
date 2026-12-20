import { defineStore, acceptHMRUpdate } from 'pinia'
import { persist } from './persist'

function defaultQuality() {
  const mobile = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 768px)').matches
  return mobile ? 'balanced' : 'high'
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    locale: 'bg',
    dark: true,
    /** 'balanced' | 'high' – high enables bloom & full pixel ratio */
    quality: defaultQuality(),
    /** 'female' | 'male' – used for the reproductive system and gonads */
    sex: 'female',
    labels: true,
    autoRotate: false,
    animate: true,
    reducedMotion: (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) || false,
    onboarded: false,
    /** shown as "Dr …" on the ID badge and in shift reports */
    playerName: '',
    /** career track: 'clinical' (doctor) or 'physics' (medical physicist) */
    track: 'clinical'
  }),
  actions: {
    setLocale(l) {
      this.locale = l
    },
    toggleLocale() {
      this.locale = this.locale === 'bg' ? 'en' : 'bg'
    },
    toggleDark() {
      this.dark = !this.dark
    }
  }
})

export function initSettingsPersistence(store) {
  persist(store, 'sh.settings', ['locale', 'dark', 'quality', 'sex', 'labels', 'autoRotate', 'animate', 'onboarded', 'playerName', 'track'])
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSettingsStore, import.meta.hot))
}
