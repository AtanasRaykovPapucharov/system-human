<template>
  <q-page class="page-pad quiz">
    <!-- topic picker -->
    <template v-if="stage === 'pick'">
      <StudyTabs />
      <header class="quiz__head">
        <h1 class="t-h1">{{ $t('quiz.title') }}</h1>
        <p class="t-body t-muted measure">{{ $t('quiz.lead') }}</p>
      </header>
      <h2 class="t-h3 q-mb-md">{{ $t('quiz.chooseSystem') }}</h2>
      <div class="topics">
        <button class="topic" type="button" style="--c: var(--accent)" @click="start('all')">
          <q-icon name="sym_r_accessibility_new" size="26px" />
          <span class="topic__name">{{ $t('quiz.allSystems') }}</span>
          <span class="t-small t-muted">{{ $t('quiz.questions', { n: 10 }) }}</span>
          <span v-if="progress.quizBest.all" class="topic__best t-small">{{ $t('quiz.best', { pct: progress.quizBest.all }) }}</span>
        </button>
        <button class="topic topic--physics" type="button" style="--c: #ffd166" @click="start('physics')">
          <q-icon name="sym_r_radiology" size="26px" />
          <span class="topic__name">{{ $t('quiz.physics') }}</span>
          <span class="t-small t-muted">{{ $t('quiz.physicsText') }}</span>
          <span v-if="progress.quizBest.physics" class="topic__best t-small">{{ $t('quiz.best', { pct: progress.quizBest.physics }) }}</span>
        </button>
        <button v-for="tp in TOPICS" :key="tp.id" class="topic" type="button" :style="{ '--c': tp.color }" @click="start(tp.id)">
          <q-icon :name="tp.icon" size="26px" />
          <span class="topic__name">{{ tx(tp.name) }}</span>
          <span class="t-small t-muted">{{ $t('quiz.questions', { n: 10 }) }}</span>
          <span v-if="progress.quizBest[tp.id]" class="topic__best t-small">{{ $t('quiz.best', { pct: progress.quizBest[tp.id] }) }}</span>
        </button>
        <button v-for="s in systems" :key="s.id" class="topic" type="button" :style="{ '--c': s.color }" @click="start(s.id)">
          <q-icon :name="s.icon" size="26px" />
          <span class="topic__name">{{ tx(s.name) }}</span>
          <span class="t-small t-muted">{{ $t('quiz.questions', { n: 10 }) }}</span>
          <span v-if="progress.quizBest[s.id]" class="topic__best t-small">{{ $t('quiz.best', { pct: progress.quizBest[s.id] }) }}</span>
        </button>
      </div>
      <aside class="quiz__find">
        <q-icon name="sym_r_target" size="28px" />
        <div>
          <h3 class="t-h3">{{ $t('quiz.findMode') }}</h3>
          <p class="t-small t-muted q-mb-sm">{{ $t('quiz.findModeText') }}</p>
          <q-btn outline no-caps :label="$t('quiz.toAtlas')" :to="{ path: '/explore/digestive', query: { mode: 'quiz' } }" class="quiz__btn" />
        </div>
      </aside>
    </template>

    <!-- question -->
    <section v-else-if="stage === 'run'" class="run" :style="{ '--c': color }">
      <div class="run__top">
        <q-btn flat dense no-caps icon="sym_r_close" :label="topicName" class="t-muted" @click="stage = 'pick'" />
        <span class="t-small t-muted">{{ $t('quiz.question', { n: i + 1, total: questions.length }) }}</span>
      </div>
      <div class="run__bar"><i :style="{ width: ((i + (answer !== null ? 1 : 0)) / questions.length) * 100 + '%' }" /></div>

      <h2 class="run__q t-h2">{{ promptText }}</h2>
      <div class="run__opts" role="radiogroup">
        <button
          v-for="(o, k) in current.options"
          :key="o.id"
          type="button"
          class="opt"
          role="radio"
          :aria-checked="answer === o.id"
          :disabled="answer !== null"
          :class="{ ok: answer !== null && o.id === current.answer, bad: answer === o.id && o.id !== current.answer }"
          @click="choose(o.id)"
        >
          <span class="opt__key">{{ (locale === 'bg' ? 'АБВГ' : 'ABCD')[k] }}</span>
          <span>{{ tx(o.label) }}</span>
        </button>
      </div>

      <div v-if="answer !== null" class="run__feedback" role="status">
        <p class="run__verdict" :class="answer === current.answer ? 'ok' : 'bad'">
          {{ answer === current.answer ? $t('quiz.correct') : $t('quiz.wrong', { answer: tx(current.options.find((o) => o.id === current.answer).label) }) }}
        </p>
        <p class="t-small t-muted">{{ tx(current.explain) }}</p>
        <div class="run__actions">
          <q-btn v-if="current.partId" flat no-caps icon="sym_r_accessibility_new" :label="$t('common.showOnModel')" :to="`/explore/${partHome}/${current.partId}`" />
          <q-btn unelevated no-caps color="primary" :label="i + 1 < questions.length ? $t('common.next') : $t('quiz.finish')" @click="next" />
        </div>
      </div>
    </section>

    <!-- result -->
    <section v-else class="result" :style="{ '--c': color, '--p': pct }">
      <div class="result__ring"><span>{{ pct }}%</span></div>
      <h2 class="t-h2">{{ $t('quiz.result', { score, total: questions.length }) }}</h2>
      <p class="t-body t-muted">{{ pct >= 80 ? $t('quiz.great') : pct >= 50 ? $t('quiz.good') : $t('quiz.tryAgain') }}</p>
      <div class="result__actions">
        <q-btn unelevated no-caps color="primary" icon="sym_r_replay" :label="$t('quiz.again')" @click="start(topic)" />
        <q-btn outline no-caps :label="$t('quiz.chooseSystem')" class="quiz__btn" @click="stage = 'pick'" />
        <q-btn v-if="topicsById[topic]" flat no-caps :icon="topicsById[topic].icon" :label="tx(topicsById[topic].name)" :to="topicsById[topic].path" />
        <q-btn v-else flat no-caps :label="topic === 'physics' ? $t('nav.imaging') : $t('quiz.toAtlas')" :to="topic === 'physics' ? '/imaging' : topic === 'all' ? '/explore' : `/explore/${topic}`" />
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { systems, systemsById, partsById } from 'src/data'
import { useProgressStore } from 'stores/progress'
import { useSettingsStore } from 'stores/settings'
import { useGameStore, XP } from 'stores/game'
import { useTx } from 'src/composables/useTx'
import { generateQuiz, generatePhysicsQuiz, generateBankQuiz } from 'src/composables/quizGenerator'
import { TOPICS, topicsById } from 'src/data/topics'
import { useRoute } from 'vue-router'
import StudyTabs from 'components/StudyTabs.vue'

defineOptions({ name: 'QuizPage' })

const { t } = useI18n()
const { tx, locale } = useTx()
const progress = useProgressStore()
const settings = useSettingsStore()
const game = useGameStore()

const stage = ref('pick')
const topic = ref('all')
const questions = ref([])
const i = ref(0)
const answer = ref(null)
const score = ref(0)

const current = computed(() => questions.value[i.value])
const color = computed(() => systemsById[topic.value]?.color || topicsById[topic.value]?.color || 'var(--accent)')
const topicName = computed(() => {
  if (topic.value === 'all') return t('quiz.allSystems')
  if (topic.value === 'physics') return t('quiz.physics')
  return tx((systemsById[topic.value] || topicsById[topic.value]).name)
})
const route = useRoute()
onMounted(() => {
  const q = String(route.query.topic || '')
  if (q === 'physics' || q === 'all' || systemsById[q] || topicsById[q]) start(q)
})
const pct = computed(() => Math.round((score.value / Math.max(1, questions.value.length)) * 100))
const partHome = computed(() => (current.value?.partId ? partsById[current.value.partId].home : ''))
const promptText = computed(() => {
  const p = current.value.prompt
  const params = Object.fromEntries(Object.entries(p.params).map(([k, v]) => [k, tx(v)]))
  return t(p.key, params)
})

function start(id) {
  topic.value = id
  questions.value = id === 'physics' ? generatePhysicsQuiz(10) : topicsById[id] ? generateBankQuiz(topicsById[id].quiz, 10, id) : generateQuiz(id, 10, settings.sex)
  i.value = 0
  score.value = 0
  answer.value = null
  stage.value = 'run'
}
function choose(id) {
  if (answer.value !== null) return
  answer.value = id
  if (id === current.value.answer) {
    score.value++
    game.addXp(XP.quizCorrect, 'quizCorrect')
    game.track('quizCorrect')
  }
}
function next() {
  if (i.value + 1 < questions.value.length) {
    i.value++
    answer.value = null
  } else {
    stage.value = 'done'
    progress.saveQuiz(topic.value, pct.value)
  }
}
</script>

<style lang="scss" scoped>
.quiz {
  &__head {
    margin-bottom: 32px;
    p {
      margin-top: 12px;
    }
  }
  &__find {
    display: flex;
    gap: 16px;
    margin-top: 40px;
    padding: 20px;
    border-radius: var(--radius-m);
    border: 1px dashed var(--line-strong);
    max-width: 640px;
    .q-icon {
      color: var(--accent);
    }
  }
  &__btn {
    color: var(--ink);
  }
}
.topics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}
.topic {
  display: grid;
  grid-template-columns: 34px 1fr;
  grid-template-areas: 'icon name' 'icon meta' 'icon best';
  column-gap: 12px;
  row-gap: 2px;
  padding: 16px;
  border-radius: var(--radius-m);
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s var(--ease);
  .q-icon {
    grid-area: icon;
    color: var(--c-ink, var(--c));
  }
  &__name {
    grid-area: name;
    font-weight: 600;
  }
  &__best {
    grid-area: best;
    color: var(--c-ink, var(--c));
    font-weight: 600;
  }
  &:hover {
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
  }
}
.run {
  max-width: 720px;
  margin: 0 auto;
  &__top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 -8px 10px;
  }
  &__bar {
    height: 4px;
    border-radius: 4px;
    background: var(--line);
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: var(--c);
      transition: width 0.4s var(--ease);
    }
  }
  &__q {
    margin: 36px 0 24px;
  }
  &__opts {
    display: grid;
    gap: 10px;
  }
  &__feedback {
    margin-top: 22px;
    padding: 18px;
    border-radius: var(--radius-m);
    background: var(--bg-2);
    border: 1px solid var(--line);
  }
  &__verdict {
    font-weight: 650;
    margin: 0 0 6px;
    &.ok {
      color: #3ddc84;
    }
    &.bad {
      color: #ff6b7a;
    }
  }
  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: wrap;
  }
}
.opt {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font: 500 1rem/1.4 var(--font-body);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease);
  &:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
  }
  &__key {
    flex: none;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    background: var(--bg-3);
    font: 600 0.8125rem/1 var(--font-display);
  }
  &.ok {
    border-color: #3ddc84;
    background: color-mix(in srgb, #3ddc84 14%, var(--surface-solid));
  }
  &.bad {
    border-color: #ff6b7a;
    background: color-mix(in srgb, #ff6b7a 14%, var(--surface-solid));
  }
  &:disabled {
    cursor: default;
  }
}
.result {
  max-width: 560px;
  margin: 24px auto 0;
  text-align: center;
  &__ring {
    width: 160px;
    height: 160px;
    border-radius: 50%;
    margin: 0 auto 24px;
    display: grid;
    place-items: center;
    background: conic-gradient(var(--c) calc(var(--p) * 1%), var(--line) 0);
    span {
      width: 136px;
      height: 136px;
      border-radius: 50%;
      background: var(--bg);
      display: grid;
      place-items: center;
      font: 600 2.2rem/1 var(--font-display);
    }
  }
  &__actions {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 20px;
  }
}
</style>
