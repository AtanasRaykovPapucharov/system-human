<template>
  <span hidden />
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { allBadges } from 'src/data/badges'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'

// Unlocks achievements as progress changes and celebrates new ones with a toast.
const $q = useQuasar()
const { t } = useI18n()
const { tx } = useTx()
const progress = useProgressStore()
const router = useRouter()

function check(announce) {
  for (const b of allBadges) {
    if (!progress.badges[b.id] && b.test(progress) && progress.unlockBadge(b.id) && announce) {
      $q.notify({
        message: t('badges.unlocked'),
        caption: tx(b.name),
        icon: b.icon,
        color: 'primary',
        timeout: 3200,
        actions: [{ label: t('badges.see'), color: 'white', noCaps: true, handler: () => router.push({ path: '/', hash: '#badges' }) }]
      })
    }
  }
}

onMounted(() => {
  // progress that existed before badges were introduced unlocks silently
  check(false)
  watch(
    () => [progress.studied.size, progress.diseasesSeen.size, JSON.stringify(progress.quizBest), JSON.stringify(progress.findBest), JSON.stringify(progress.cards)],
    () => check(true)
  )
})
</script>
