<template>
  <router-link to="/career" class="cchip" :aria-label="`${$t('nav.career')}: ${tx(game.rankName)}, ${$t('career.level', { n: game.level })}`">
    <span class="cchip__ring" :style="{ '--p': game.levelProgress * 100 }">
      <span class="cchip__lvl">{{ game.level }}</span>
    </span>
    <span v-if="wide" class="cchip__text">
      <span class="cchip__rank">{{ tx(game.rankName) }}</span>
      <span class="cchip__xp">{{ game.xp }} XP</span>
    </span>
    <span v-if="game.streak.count" class="cchip__streak"><q-icon name="sym_r_local_fire_department" size="16px" />{{ game.streak.count }}</span>
    <transition name="gain">
      <span v-if="shownGain" :key="shownGain.id" class="cchip__gain">+{{ shownGain.amount }}</span>
    </transition>
  </router-link>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useGameStore } from 'stores/game'
import { useTx } from 'src/composables/useTx'

defineProps({ wide: Boolean })
const game = useGameStore()
const { tx } = useTx()

// show the latest XP gain briefly next to the level ring
const shownGain = ref(null)
let timer = null
watch(
  () => game.gain,
  (g) => {
    if (!g) return
    shownGain.value = g
    clearTimeout(timer)
    timer = setTimeout(() => (shownGain.value = null), 1400)
  }
)
</script>

<style lang="scss" scoped>
.cchip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 3px;
  border-radius: 999px;
  border: 1px solid var(--line);
  color: var(--ink);
  text-decoration: none;
  transition: border-color 0.2s var(--ease);
  &:hover {
    border-color: var(--accent);
  }
  &__ring {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: conic-gradient(var(--accent) calc(var(--p) * 1%), var(--line) 0);
  }
  &__lvl {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--bg);
    font: 700 0.75rem/1 var(--font-display);
  }
  &__text {
    display: grid;
    line-height: 1.15;
  }
  &__rank {
    font-size: 0.8125rem;
    font-weight: 650;
    white-space: nowrap;
  }
  &__xp {
    font-size: 0.6875rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  &__streak {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font: 700 0.75rem/1 var(--font-body);
    color: #ff8a3d;
  }
  &__gain {
    position: absolute;
    left: 6px;
    top: 100%;
    margin-top: 4px;
    padding: 3px 8px;
    border-radius: 999px;
    background: var(--accent);
    color: #04110f;
    font: 700 0.75rem/1 var(--font-display);
    pointer-events: none;
    white-space: nowrap;
  }
}
.gain-enter-active {
  transition: transform 0.35s var(--ease), opacity 0.35s var(--ease);
}
.gain-leave-active {
  transition: opacity 0.4s var(--ease);
}
.gain-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}
.gain-leave-to {
  opacity: 0;
}
</style>
