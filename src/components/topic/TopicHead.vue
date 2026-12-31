<template>
  <header class="th" :style="{ '--c': topic.color }">
    <div class="th__title">
      <q-icon :name="topic.icon" size="34px" class="th__icon" />
      <h1 class="t-h1">{{ tx(topic.name) }}</h1>
    </div>
    <p class="t-body t-muted measure">{{ tx(topic.lead) }}</p>
    <div class="th__bar">
      <div class="th__meter" role="progressbar" :aria-valuenow="done" aria-valuemin="0" :aria-valuemax="total" :aria-label="$t('topic.learned', { n: done, total })">
        <i :style="{ width: (done / Math.max(1, total)) * 100 + '%' }" />
      </div>
      <span class="t-small t-muted">{{ $t('topic.learned', { n: done, total }) }}</span>
      <q-btn unelevated no-caps color="primary" icon="sym_r_quiz" :label="$t('topic.quiz')" :to="{ path: '/quiz', query: { topic: topic.id } }" />
      <span v-if="progress.quizBest[topic.id]" class="t-small th__best">{{ $t('quiz.best', { pct: progress.quizBest[topic.id] }) }}</span>
    </div>
    <p class="t-small t-muted th__note">{{ $t('topic.disclaimer') }}</p>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'

const props = defineProps({ topic: { type: Object, required: true } })
const { tx } = useTx()
const progress = useProgressStore()
const total = computed(() => props.topic.keys.length)
const done = computed(() => props.topic.keys.filter((k) => progress.topics.has(k)).length)
</script>

<style lang="scss" scoped>
.th {
  margin-bottom: 28px;
  &__title {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  &__icon {
    color: var(--c-ink, var(--c));
  }
  > p {
    margin-top: 12px;
  }
  &__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-top: 18px;
  }
  &__meter {
    width: min(240px, 50vw);
    height: 6px;
    border-radius: 3px;
    background: var(--bg-3);
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: var(--c);
      transition: width 0.4s var(--ease);
    }
  }
  &__best {
    color: var(--c-ink, var(--c));
    font-weight: 600;
  }
  &__note {
    margin-top: 10px;
    max-width: 70ch;
  }
}
</style>
