<template>
  <div class="fq" :style="{ '--c': system.color }">
    <template v-if="!q.active">
      <h2 class="t-h2">{{ $t('modes.quiz') }}</h2>
      <p class="t-body">{{ $t('explorer.quizIntro', { n: rounds }) }}</p>
      <p v-if="best" class="t-small t-muted">{{ $t('explorer.quizBest', { pct: best }) }}</p>
      <q-btn unelevated color="primary" no-caps icon="sym_r_target" :label="$t('common.start')" class="q-mt-sm" :disable="!rounds" @click="start" />
    </template>

    <template v-else-if="!q.done">
      <div class="fq__top">
        <span class="t-small t-muted">{{ q.index + 1 }} / {{ q.queue.length }}</span>
        <span class="t-small">{{ $t('explorer.quizScore') }}: <b>{{ q.score }}</b></span>
      </div>
      <q-linear-progress :value="(q.index + (q.answered !== null ? 1 : 0)) / q.queue.length" rounded size="4px" :style="{ '--c': system.color, color: 'var(--c-ink, var(--c))' }" class="q-mb-md" />
      <div class="fq__prompt">
        <span class="t-small t-muted">{{ $t('explorer.quizFind') }}</span>
        <div class="t-h2">{{ tx(target?.name) }}</div>
      </div>
      <div v-if="q.answered !== null" class="fq__feedback" :class="q.answered ? 'ok' : 'bad'" role="status">
        <q-icon :name="q.answered ? 'sym_r_check_circle' : 'sym_r_cancel'" size="20px" />
        {{ q.answered ? $t('explorer.quizCorrect') : $t('explorer.quizWrong') }}
      </div>
      <div class="fq__actions">
        <q-btn v-if="q.answered === null" flat no-caps :label="$t('explorer.quizSkip')" @click="skip" />
        <q-btn v-else unelevated color="primary" no-caps :label="$t('explorer.quizNext')" @click="explorer.nextQuiz()" />
      </div>
    </template>

    <template v-else>
      <h2 class="t-h2">{{ $t('explorer.quizDone', { score: q.score, total: q.queue.length }) }}</h2>
      <div class="fq__score" :style="{ '--p': pct }">
        <span>{{ pct }}%</span>
      </div>
      <p v-if="best" class="t-small t-muted">{{ $t('explorer.quizBest', { pct: best }) }}</p>
      <q-btn unelevated color="primary" no-caps icon="sym_r_replay" :label="$t('explorer.quizAgain')" @click="start" />
    </template>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { partsById, partVisibleForSex } from 'src/data'
import { useExplorerStore } from 'stores/explorer'
import { useProgressStore } from 'stores/progress'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'

const props = defineProps({ system: { type: Object, required: true } })
const emit = defineEmits(['skip'])
const explorer = useExplorerStore()
const progress = useProgressStore()
const settings = useSettingsStore()
const { tx } = useTx()

const q = computed(() => explorer.quiz)
const target = computed(() => explorer.quizTarget)
// the skin wraps everything, so it is only a valid target in the integumentary system
const pool = computed(() => props.system.partIds.filter((id) => (id !== 'skin' || props.system.id === 'integumentary') && partVisibleForSex(partsById[id], settings.sex)))
const rounds = computed(() => Math.min(8, pool.value.length))
const pct = computed(() => Math.round((q.value.score / Math.max(1, q.value.queue.length)) * 100))
const best = computed(() => progress.findBest[props.system.id] || 0)

function start() {
  explorer.startQuiz(pool.value, rounds.value)
}
function skip() {
  emit('skip')
}
watch(
  () => q.value.done,
  (d) => d && progress.saveFind(props.system.id, pct.value)
)
</script>

<style lang="scss" scoped>
.fq {
  &__top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  &__prompt {
    padding: 16px;
    border-radius: 16px;
    background: color-mix(in srgb, var(--c) 12%, var(--bg-2));
    border: 1px solid color-mix(in srgb, var(--c) 35%, transparent);
  }
  &__feedback {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    font-weight: 600;
    &.ok {
      color: #3ddc84;
    }
    &.bad {
      color: #ff6b7a;
    }
  }
  &__actions {
    margin-top: 14px;
    display: flex;
    justify-content: flex-end;
  }
  &__score {
    --size: 120px;
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    margin: 18px 0;
    display: grid;
    place-items: center;
    background: conic-gradient(var(--c) calc(var(--p) * 1%), var(--line) 0);
    span {
      width: calc(var(--size) - 18px);
      height: calc(var(--size) - 18px);
      border-radius: 50%;
      background: var(--surface-solid);
      display: grid;
      place-items: center;
      font: 600 1.6rem/1 var(--font-display);
    }
  }
}
</style>
