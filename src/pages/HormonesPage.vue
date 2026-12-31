<template>
  <q-page class="page-pad topic-page">
    <StudyTabs />
    <TopicHead :topic="topic" />

    <!-- ── hormone classes ── -->
    <section class="cls" aria-labelledby="cls-title">
      <h2 id="cls-title" class="t-h2">{{ tx(T.classes) }}</h2>
      <div class="cls__grid">
        <div v-for="(c, id) in CLASSES" :key="id" class="cls__item" :style="{ '--k': c.color }">
          <h3 class="t-h3"><i class="cls__dot" />{{ tx(c.name) }}</h3>
          <p class="t-small t-muted q-ma-none">{{ tx(c.text) }}</p>
        </div>
      </div>
    </section>

    <!-- ── feedback axes: diagnosis challenge ── -->
    <section class="ax" :style="{ '--c': topic.color }" aria-labelledby="ax-title">
      <div class="ax__intro">
        <h2 id="ax-title" class="t-h2">{{ tx(T.axTitle) }}</h2>
        <p class="t-small t-muted measure">{{ tx(T.axLead) }}</p>
      </div>
      <div class="ax__tabs scroll-x" role="tablist">
        <button v-for="a in AXES" :key="a.id" type="button" role="tab" class="chip-btn" :class="{ 'is-active': axis.id === a.id }" :aria-selected="axis.id === a.id" @click="setAxis(a)">{{ tx(a.name) }}</button>
      </div>

      <div class="ax__body">
        <svg class="ax__svg" viewBox="0 0 300 280" role="img" :aria-label="tx(axis.name)">
          <defs>
            <marker id="ax-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ax__head" /></marker>
            <marker id="ax-neg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ax__neghead" /></marker>
          </defs>
          <g v-for="(lv, k) in LEVELS" :key="k" :class="['ax__lvl', { bad: revealed && current.lesion === k }]">
            <rect :x="40" :y="20 + k * 96" width="150" height="54" rx="12" />
            <text x="115" :y="20 + k * 96 + 23" text-anchor="middle" class="ax__organ">{{ tx(lv) }}</text>
            <text x="115" :y="20 + k * 96 + 42" text-anchor="middle" class="ax__hormone">{{ tx(axis.levels[k]) }}</text>
            <text v-if="labFor(k)" x="200" :y="20 + k * 96 + 36" class="ax__lab" :class="labFor(k).v">{{ arrow(labFor(k).v) }}</text>
            <line v-if="k < 2" x1="115" :y1="20 + k * 96 + 56" x2="115" :y2="20 + (k + 1) * 96 - 4" class="ax__down" marker-end="url(#ax-arr)" />
            <text v-if="k < 2" x="124" :y="20 + k * 96 + 80" class="ax__plus">+</text>
          </g>
          <!-- negative feedback from the end hormone -->
          <path d="M40,239 C4,220 4,80 38,52" class="ax__fb" marker-end="url(#ax-neg)" />
          <path d="M40,239 C18,225 18,165 38,148" class="ax__fb" marker-end="url(#ax-neg)" />
          <text x="6" y="160" class="ax__minus">−</text>
          <g v-if="revealed && current.lesion === -1" class="ax__ext">
            <rect x="200" y="212" width="94" height="54" rx="12" />
            <text x="247" y="236" text-anchor="middle">{{ tx(T.external) }}</text>
            <text x="247" y="253" text-anchor="middle" class="ax__hormone">{{ tx(T.drug) }}</text>
          </g>
        </svg>

        <div class="ax__case">
          <p class="ax__kicker t-small">{{ tx(T.caseKicker) }}</p>
          <dl class="ax__labs">
            <div v-for="l in axis.labs" :key="l.id" :class="current.labs[l.id]">
              <dt>{{ tx(l.name) }}</dt>
              <dd>{{ arrow(current.labs[l.id]) }} {{ tx(T[current.labs[l.id]]) }}</dd>
            </div>
          </dl>
          <p class="t-small q-mb-sm">{{ tx(T.ask) }}</p>
          <div class="ax__opts" role="radiogroup">
            <button
              v-for="c in options"
              :key="c.id"
              type="button"
              role="radio"
              class="ax__opt"
              :aria-checked="picked === c.id"
              :disabled="revealed"
              :class="{ ok: revealed && c.id === current.id, bad: revealed && picked === c.id && c.id !== current.id }"
              @click="answer(c.id)"
            >
              {{ tx(c.name) }}
            </button>
          </div>
          <div v-if="revealed" class="ax__why" role="status">
            <p class="ax__verdict" :class="picked === current.id ? 'ok' : 'bad'">{{ tx(picked === current.id ? T.right : T.wrong) }}</p>
            <p class="t-small q-ma-none">{{ tx(current.why) }}</p>
            <q-btn unelevated no-caps color="primary" icon="sym_r_shuffle" :label="tx(T.next)" class="q-mt-sm" @click="nextCase" />
          </div>
          <p class="t-small t-muted ax__score">{{ tx(T.solved) }} {{ solved }} / {{ totalCases }}</p>
        </div>
      </div>
    </section>

    <TopicSections topic="hormones" :sections="sections" :color="topic.color" />
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { AXES, CLASSES, GLANDS, HORMONES, PRINCIPLES } from 'src/data/hormones'
import { topicsById } from 'src/data/topics'
import { partsById } from 'src/data'
import { t } from 'src/data/helpers'
import { useProgressStore } from 'stores/progress'
import { useGameStore, XP } from 'stores/game'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'
import TopicHead from 'components/topic/TopicHead.vue'
import TopicSections from 'components/topic/TopicSections.vue'

defineOptions({ name: 'HormonesPage' })

const topic = topicsById.hormones
const { tx } = useTx()
const progress = useProgressStore()
const game = useGameStore()

const T = {
  classes: t('Четири химични класа', 'Four chemical classes'),
  axTitle: t('Оси и обратни връзки: прочети профила', 'Axes and feedback: read the panel'),
  axLead: t('Хормоналната диагностика се основава на отрицателната обратна връзка. Ако жлезата е повредена, хормонът над нея се покачва. Ако е повредена хипофизата, и двата са ниски. Ако туморът отделя хормон самостоятелно, той потиска горния. Виж резултатите и постави диагнозата.', 'Endocrine diagnosis runs on negative feedback: if the gland fails, the hormone above it rises; if the pituitary fails, both are low; if a tumour secretes on its own, it suppresses the one above. Read the results and make the diagnosis.'),
  caseKicker: t('Пациент – резултати', 'Patient – results'),
  ask: t('Коя е най-вероятната причина?', 'What is the most likely cause?'),
  high: t('високо', 'high'),
  low: t('ниско', 'low'),
  normal: t('норма', 'normal'),
  right: t('Вярно! Виж кое ниво е засегнато на схемата.', 'Correct! See which level is affected on the diagram.'),
  wrong: t('Не точно – виж схемата и обяснението.', 'Not quite – check the diagram and the explanation.'),
  next: t('Следващ пациент', 'Next patient'),
  solved: t('Решени случаи:', 'Cases solved:'),
  external: t('Външен', 'External'),
  drug: t('хормон', 'hormone')
}
const LEVELS = [t('Хипоталамус', 'Hypothalamus'), t('Хипофиза', 'Pituitary'), t('Жлеза', 'Gland')]

const shuffle = (a) => {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const axis = ref(AXES[0])
const current = ref(AXES[0].cases[0])
const options = ref([])
const picked = ref(null)
const revealed = ref(false)

function setAxis(a) {
  axis.value = a
  nextCase()
}
function nextCase() {
  const pool = axis.value.cases.filter((c) => c.id !== current.value.id)
  current.value = pool[Math.floor(Math.random() * pool.length)] || axis.value.cases[0]
  options.value = shuffle(axis.value.cases)
  picked.value = null
  revealed.value = false
}
nextCase()

function answer(id) {
  if (revealed.value) return
  picked.value = id
  revealed.value = true
  if (id === current.value.id) {
    game.addXp(XP.quizCorrect, 'quizCorrect')
    game.track('quizCorrect')
    progress.markTopic(`hormones:case:${id}`)
  }
}
const allCases = AXES.flatMap((a) => a.cases)
const totalCases = allCases.length
const solved = computed(() => allCases.filter((c) => progress.topics.has(`hormones:case:${c.id}`)).length)

/** lab arrows beside the pituitary (first lab) and the gland (second lab) */
const labFor = (k) => (k === 1 ? { v: current.value.labs[axis.value.labs[0].id] } : k === 2 ? { v: current.value.labs[axis.value.labs[1].id] } : null)
const arrow = (v) => (v === 'high' ? '↑' : v === 'low' ? '↓' : '↔')

const sections = computed(() => [
  { id: 'principles', name: t('Как работят хормоните', 'How hormones work'), items: PRINCIPLES },
  ...GLANDS.map((g) => {
    const part = partsById[g.part]
    return {
      id: g.id,
      name: g.name,
      link: part ? `/explore/${part.home}/${part.id}` : null,
      items: HORMONES.filter((h) => h.gland === g.id).map((h) => ({
        id: h.id,
        title: h.abbr ? { bg: `${h.name.bg} (${h.abbr})`, en: `${h.name.en} (${h.abbr})` } : h.name,
        tag: CLASSES[h.cls].name,
        tagColor: CLASSES[h.cls].color,
        text: h.action,
        facts: [h.excess && [t('Излишък', 'Excess'), h.excess], h.deficit && [t('Недостиг', 'Deficiency'), h.deficit]].filter(Boolean)
      }))
    }
  })
])
</script>

<style lang="scss" scoped>
.cls {
  margin-bottom: 32px;
  &__grid {
    margin-top: 14px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 18px 32px;
  }
  &__item h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 6px;
  }
  &__dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--k);
  }
}
.ax {
  margin-bottom: 36px;
  padding: 22px;
  border-radius: var(--radius-l);
  border: 1px solid var(--line);
  background: var(--surface);
  &__intro p {
    margin-top: 8px;
  }
  &__tabs {
    display: flex;
    gap: 8px;
    margin: 16px 0;
  }
  &__body {
    display: grid;
    grid-template-columns: minmax(240px, 320px) 1fr;
    gap: 28px;
    align-items: start;
  }
  &__svg {
    width: 100%;
    height: auto;
    font: 600 12px var(--font-body);
  }
  &__lvl {
    rect {
      fill: var(--bg-2);
      stroke: var(--line-strong);
      transition: fill 0.3s var(--ease), stroke 0.3s var(--ease);
    }
    &.bad rect {
      fill: color-mix(in srgb, #ff6b81 18%, var(--bg-2));
      stroke: #ff6b81;
    }
  }
  &__organ {
    fill: var(--ink);
    font-size: 13px;
  }
  &__hormone {
    fill: var(--c-ink, var(--c));
    font-size: 12px;
  }
  &__down {
    stroke: var(--muted);
    stroke-width: 1.5;
  }
  &__head {
    fill: var(--muted);
  }
  &__plus {
    fill: var(--muted);
    font-size: 15px;
  }
  &__fb {
    fill: none;
    stroke: #ff8fa3;
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  &__neghead {
    fill: #ff8fa3;
  }
  &__minus {
    fill: #ff8fa3;
    font-size: 18px;
  }
  &__lab {
    font: 700 24px var(--font-display);
    &.high {
      fill: #ff8a5b;
    }
    &.low {
      fill: #5ec8ff;
    }
    &.normal {
      fill: var(--muted);
    }
  }
  &__ext {
    rect {
      fill: color-mix(in srgb, #ff6b81 18%, var(--bg-2));
      stroke: #ff6b81;
    }
    text {
      fill: var(--ink);
    }
  }
  &__kicker {
    margin: 0 0 8px;
    color: var(--c-ink, var(--c));
    font-weight: 650;
  }
  &__labs {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0 0 14px;
    > div {
      min-width: 140px;
      padding: 10px 14px;
      border-radius: 12px;
      background: var(--bg-2);
      border: 1px solid var(--line);
    }
    dt {
      font-size: 0.8125rem;
      color: var(--muted);
    }
    dd {
      margin: 2px 0 0;
      font: 650 1.125rem var(--font-display);
    }
    .high dd {
      color: #ff8a5b;
    }
    .low dd {
      color: #5ec8ff;
    }
  }
  &__opts {
    display: grid;
    gap: 8px;
  }
  &__opt {
    text-align: left;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--bg-2);
    color: var(--ink);
    font: 600 0.9375rem var(--font-body);
    cursor: pointer;
    &:hover:not(:disabled) {
      border-color: var(--c);
    }
    &:disabled {
      cursor: default;
    }
    &.ok {
      border-color: #3ddc84;
      background: color-mix(in srgb, #3ddc84 14%, var(--bg-2));
    }
    &.bad {
      border-color: #ff6b81;
      background: color-mix(in srgb, #ff6b81 14%, var(--bg-2));
    }
    &:focus-visible {
      outline: 2px solid var(--c);
      outline-offset: 2px;
    }
  }
  &__why {
    margin-top: 14px;
  }
  &__verdict {
    margin: 0 0 6px;
    font-weight: 700;
    &.ok {
      color: #3ddc84;
    }
    &.bad {
      color: #ff8fa3;
    }
  }
  &__score {
    margin-top: 14px;
  }
}
@media (max-width: 800px) {
  .ax {
    padding: 16px;
    &__body {
      grid-template-columns: 1fr;
    }
    &__svg {
      max-width: 300px;
      margin: 0 auto;
    }
  }
}
</style>
