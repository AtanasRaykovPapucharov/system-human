<template>
  <q-btn
    v-if="supported"
    flat
    dense
    round
    :icon="speaking ? 'sym_r_stop_circle' : 'sym_r_volume_up'"
    :disable="!available(locale)"
    :aria-label="speaking ? $t('speech.stop') : $t('speech.read')"
    :aria-pressed="speaking"
    @click="toggle"
  >
    <q-tooltip>{{ !available(locale) ? $t('speech.noVoice') : speaking ? $t('speech.stop') : $t('speech.read') }}</q-tooltip>
  </q-btn>
</template>

<script setup>
import { watch } from 'vue'
import { useSpeech } from 'src/composables/useSpeech'
import { useTx } from 'src/composables/useTx'

const props = defineProps({
  /** function returning the text to read (so it is built in the current language) */
  text: { type: Function, required: true },
  /** changes when the content changes, so reading stops */
  watchKey: { type: [String, Number], default: '' }
})
const { locale } = useTx()
const { speak, stop, speaking, available, supported } = useSpeech()

function toggle() {
  if (speaking.value) stop()
  else speak(props.text(), locale.value)
}
watch(() => [props.watchKey, locale.value], stop)
</script>
