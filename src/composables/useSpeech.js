import { onBeforeUnmount, ref } from 'vue'

const LANGS = { bg: 'bg', en: 'en' }

/**
 * Read text aloud with the browser's speech synthesis.
 * `available(locale)` is false when the device has no voice for that language
 * (many phones and PCs ship without a Bulgarian voice).
 */
export function useSpeech() {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  const speaking = ref(false)
  const voices = ref(synth ? synth.getVoices() : [])
  const onVoices = () => (voices.value = synth.getVoices())
  synth?.addEventListener?.('voiceschanged', onVoices)

  const voiceFor = (locale) => voices.value.find((v) => v.lang?.toLowerCase().startsWith(LANGS[locale] || locale))
  const available = (locale) => !!synth && !!voiceFor(locale)

  function stop() {
    synth?.cancel()
    speaking.value = false
  }

  function speak(text, locale) {
    if (!synth) return
    stop()
    const u = new SpeechSynthesisUtterance(text)
    const v = voiceFor(locale)
    if (v) u.voice = v
    u.lang = v?.lang || (locale === 'bg' ? 'bg-BG' : 'en-GB')
    u.rate = 0.98
    u.onend = u.onerror = () => (speaking.value = false)
    speaking.value = true
    synth.speak(u)
  }

  onBeforeUnmount(() => {
    stop()
    synth?.removeEventListener?.('voiceschanged', onVoices)
  })

  return { speak, stop, speaking, available, supported: !!synth }
}
