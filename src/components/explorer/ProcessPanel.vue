<template>
  <div class="proc" :style="{ '--c': system.color }">
    <h2 class="t-h2">{{ tx(system.process.title) }}</h2>
    <div class="proc__controls">
      <q-btn round unelevated color="primary" :icon="explorer.playing ? 'sym_r_pause' : 'sym_r_play_arrow'" :aria-label="explorer.playing ? $t('explorer.pause') : $t('explorer.play')" @click="explorer.playing = !explorer.playing" />
      <q-btn flat round icon="sym_r_skip_previous" :aria-label="$t('common.prev')" @click="go(-1)" />
      <q-btn flat round icon="sym_r_skip_next" :aria-label="$t('common.next')" @click="go(1)" />
      <span class="t-small t-muted q-ml-sm">{{ $t('explorer.step', { n: explorer.processStep + 1, total: steps.length }) }}</span>
    </div>
    <div class="proc__bar">
      <span v-for="(s, i) in steps" :key="i" class="proc__seg" :class="{ done: i < explorer.processStep, cur: i === explorer.processStep }" :style="i === explorer.processStep ? { '--dur': DURATION + 'ms', '--state': explorer.playing ? 'running' : 'paused' } : null" />
    </div>
    <ol class="proc__steps">
      <li v-for="(s, i) in steps" :key="i" :class="{ cur: i === explorer.processStep }">
        <button type="button" class="proc__step" @click="set(i)">
          <span class="proc__num">{{ i + 1 }}</span>
          <span class="proc__body">
            <span class="proc__title">{{ tx(s.title) }}</span>
            <span v-if="i === explorer.processStep" class="proc__text t-small">{{ tx(s.text) }}</span>
          </span>
        </button>
      </li>
    </ol>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useExplorerStore } from 'stores/explorer'
import { useGameStore, XP } from 'stores/game'
import { useTx } from 'src/composables/useTx'

const props = defineProps({ system: { type: Object, required: true } })
const explorer = useExplorerStore()
const game = useGameStore()
const { tx } = useTx()
const steps = computed(() => props.system.process.steps)
const DURATION = 6500

let timer = null
function schedule() {
  clearTimeout(timer)
  if (explorer.playing) timer = setTimeout(() => go(1), DURATION)
}
function set(i) {
  explorer.processStep = (i + steps.value.length) % steps.value.length
  schedule()
}
function go(d) {
  set(explorer.processStep + d)
}
watch(() => explorer.playing, schedule, { immediate: true })
// watching a whole process counts once per system per day
watch(
  () => explorer.processStep,
  (i) => {
    if (i === steps.value.length - 1) {
      const before = game.day.counts.process || 0
      game.track('process', props.system.id)
      if ((game.day.counts.process || 0) > before) game.addXp(XP.process, 'process')
    }
  }
)
watch(() => props.system.id, () => set(0))
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style lang="scss" scoped>
.proc {
  &__controls {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 14px 0 10px;
  }
  &__bar {
    display: flex;
    gap: 4px;
    margin-bottom: 14px;
  }
  &__seg {
    flex: 1;
    height: 4px;
    border-radius: 4px;
    background: var(--line);
    position: relative;
    overflow: hidden;
    &.done {
      background: var(--c);
    }
    &.cur::after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--c);
      transform-origin: left;
      animation: grow var(--dur) linear forwards;
      animation-play-state: var(--state, running);
    }
  }
  &__steps {
    list-style: none;
    margin: 0;
    padding: 0;
    li {
      border-bottom: 1px solid var(--line);
    }
  }
  &__step {
    display: flex;
    gap: 12px;
    width: 100%;
    padding: 12px 4px;
    border: 0;
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  &__num {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font: 600 0.8125rem/1 var(--font-display);
    border: 1px solid var(--line-strong);
    color: var(--muted);
  }
  li.cur &__num {
    background: var(--c);
    border-color: var(--c);
    color: #0c1a2c;
  }
  &__body {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  &__title {
    font-weight: 600;
  }
  li:not(.cur) &__title {
    color: var(--muted);
  }
  &__text {
    line-height: 1.55;
  }
}
@keyframes grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}
</style>
