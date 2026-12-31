import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useGameStore } from 'stores/game'
import { useTx } from './useTx'

/** Stars, XP and toasts for one physics lab simulation. */
export function useLab(simId) {
  const $q = useQuasar()
  const game = useGameStore()
  const { tx, locale } = useTx()
  const stars = computed(() => game.labStars(simId))
  const has = (starId) => (game.lab[simId]?.stars || []).includes(starId)

  /** Award a star once, with a toast that explains why. */
  function award(starId, message) {
    if (!game.labStar(simId, starId)) return false
    $q.notify({
      message: tx(message),
      caption: '+40 XP',
      icon: 'sym_r_star',
      color: 'amber-9',
      timeout: 4200,
      position: 'top'
    })
    return true
  }
  /** A finished experiment run (smaller XP, tracks the daily mission). */
  const run = () => game.labRun(simId)
  /** Positive/negative feedback toast for a challenge answer. */
  function feedback(ok, message) {
    $q.notify({ message: tx(message), icon: ok ? 'sym_r_check_circle' : 'sym_r_cancel', color: ok ? 'positive' : 'negative', timeout: 3200, position: 'top' })
  }
  return { stars, has, award, run, feedback, tx, locale, game }
}

/** Colormap for dose / activity: dark blue → cyan → green → yellow → red. */
export function jet(v) {
  const x = Math.max(0, Math.min(1, v))
  const stops = [
    [0, 10, 20, 60],
    [0.2, 20, 80, 200],
    [0.4, 30, 200, 210],
    [0.6, 90, 220, 90],
    [0.8, 250, 210, 60],
    [1, 240, 50, 60]
  ]
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) {
      const a = stops[i - 1]
      const b = stops[i]
      const f = (x - a[0]) / (b[0] - a[0])
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f]
    }
  }
  return [240, 50, 60]
}

/** "Hot iron" colormap used for PET. */
export function hot(v) {
  const x = Math.max(0, Math.min(1, v))
  return [Math.min(255, x * 3 * 255), Math.max(0, Math.min(255, (x * 3 - 1) * 255)), Math.max(0, Math.min(255, (x * 3 - 2) * 255))]
}

const scratch = new Map()
/** A reusable off-screen canvas (avoids allocating a new one on every redraw). */
export function scratchCanvas(key, w, h) {
  let c = scratch.get(key)
  if (!c) {
    c = document.createElement('canvas')
    scratch.set(key, c)
  }
  if (c.width !== w) c.width = w
  if (c.height !== h) c.height = h
  return c
}
