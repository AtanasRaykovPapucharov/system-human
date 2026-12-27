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
import { partsById } from 'src/data/index'
import { reportBadge, reportBadges, reportStatus } from 'src/hub.js'

// Unlocks achievements as progress changes and celebrates new ones with a toast.
const $q = useQuasar()
const { t } = useI18n()
const { tx } = useTx()
const progress = useProgressStore()
const router = useRouter()

function check(announce) {
  for (const b of allBadges) {
    if (progress.badges[b.id] || !b.test(progress) || !progress.unlockBadge(b.id)) continue
    reportBadge(b.id) // Game Book Hub: трофей в профила
    if (announce) {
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
  // Game Book Hub: старите постижения стават трофеи, а напредъкът – „докъде си стигнал“
  reportBadges(Object.keys(progress.badges))
  reportStatus(progress.studied.size, Object.keys(partsById).length)
  watch(
    () => progress.studied.size,
    (n) => reportStatus(n, Object.keys(partsById).length)
  )
  watch(
    () => [progress.studied.size, progress.diseasesSeen.size, JSON.stringify(progress.quizBest), JSON.stringify(progress.findBest), JSON.stringify(progress.cards)],
    () => check(true)
  )
})
</script>
