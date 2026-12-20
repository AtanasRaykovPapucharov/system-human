<template>
  <q-dialog :model-value="!!game.levelUp" @update:model-value="close">
    <div v-if="game.levelUp" class="lvl glass" role="alertdialog" aria-labelledby="lvl-title">
      <div class="lvl__badge">
        <q-icon :name="rank.icon" size="44px" />
        <span class="lvl__n">{{ game.levelUp.level }}</span>
      </div>
      <h2 id="lvl-title" class="t-h2">{{ game.levelUp.rankChanged ? $t('career.promotion') : $t('career.levelUp') }}</h2>
      <p class="t-body">
        {{ game.levelUp.rankChanged ? $t('career.newRank', { rank: tx(rankTitle(rank, settings.track)) }) : $t('career.newLevel', { n: game.levelUp.level }) }}
      </p>
      <p class="t-small t-muted">{{ message }}</p>
      <q-btn unelevated no-caps color="primary" :label="$t('career.continue')" @click="close" />
    </div>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore, rankForLevel, rankTitle } from 'stores/game'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'

const game = useGameStore()
const settings = useSettingsStore()
const { tx } = useTx()
const { t } = useI18n()
const rank = computed(() => rankForLevel(game.levelUp?.level || 1))
const message = computed(() => {
  const name = settings.playerName ? t('career.dr', { name: settings.playerName }) : t('career.colleague')
  return t('career.levelMessage', { name })
})
function close() {
  game.levelUp = null
}
</script>

<style lang="scss" scoped>
.lvl {
  width: min(420px, 92vw);
  padding: 32px 28px 24px;
  border-radius: var(--radius-l);
  background: var(--surface-solid);
  color: var(--ink);
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 4px;
  &__badge {
    position: relative;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--accent) 40%, var(--surface-solid)), var(--bg-2));
    border: 2px solid var(--accent);
    color: var(--accent);
    margin-bottom: 12px;
    animation: pop 0.6s var(--ease);
  }
  &__n {
    position: absolute;
    right: -6px;
    bottom: -6px;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: #ffd166;
    color: #0c1a2c;
    font: 700 0.9rem/1 var(--font-display);
  }
  .q-btn {
    margin-top: 12px;
  }
}
@keyframes pop {
  0% {
    transform: scale(0.6);
    opacity: 0;
  }
  70% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lvl__badge {
    animation: none;
  }
}
</style>
