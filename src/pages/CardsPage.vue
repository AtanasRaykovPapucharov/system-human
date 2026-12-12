<template>
  <q-page class="page-pad cards">
    <StudyTabs />

    <!-- deck picker -->
    <template v-if="!session">
      <header class="cards__head">
        <h1 class="t-h1">{{ $t('cards.title') }}</h1>
        <p class="t-body t-muted measure">{{ $t('cards.lead') }}</p>
      </header>

      <div class="cards__options">
        <q-toggle v-model="reverse" :label="$t('cards.reverse')" color="primary" />
      </div>

      <div class="decks">
        <button v-for="d in decks" :key="d.id" class="deck" type="button" :style="{ '--c': d.color }" @click="start(d.id)">
          <q-icon :name="d.icon" size="26px" />
          <span class="deck__name">{{ d.name }}</span>
          <span class="deck__boxes" :aria-label="$t('cards.boxes')">
            <i v-for="b in 5" :key="b" :style="{ flex: Math.max(d.boxes[b], 0.0001) }" :class="`b${b}`" />
            <i v-if="d.fresh" :style="{ flex: d.fresh }" class="b0" />
          </span>
          <span class="t-small t-muted">{{ d.due ? $t('cards.due', { n: d.due }) : $t('cards.allDone') }}</span>
        </button>
      </div>
      <p class="t-small t-muted q-mt-md measure">{{ $t('cards.how') }}</p>
    </template>

    <!-- study session -->
    <section v-else-if="index < session.length" class="study" :style="{ '--c': deckColor }">
      <div class="study__top">
        <q-btn flat dense no-caps icon="sym_r_close" :label="deckName" class="t-muted" @click="session = null" />
        <span class="t-small t-muted">{{ index + 1 }} / {{ session.length }}</span>
      </div>
      <div class="study__bar"><i :style="{ width: (index / session.length) * 100 + '%' }" /></div>

      <button class="card" :class="{ flipped }" type="button" :aria-label="$t('cards.flip')" @click="flipped = !flipped">
        <span class="card__face card__front">
          <template v-if="!reverse">
            <span class="card__sys t-small"><span class="sys-dot" :style="{ '--c': sysOf(current).color }" />{{ tx(sysOf(current).name) }}</span>
            <span class="card__name t-h1">{{ tx(current.name) }}</span>
            <span v-if="current.latin" class="t-latin">{{ current.latin }}</span>
            <span class="card__hint t-small t-muted">{{ $t('cards.askFront') }}</span>
          </template>
          <template v-else>
            <span class="card__sys t-small"><span class="sys-dot" :style="{ '--c': sysOf(current).color }" />{{ tx(sysOf(current).name) }}</span>
            <span class="card__desc">{{ masked }}</span>
            <span class="card__hint t-small t-muted">{{ $t('cards.askBack') }}</span>
          </template>
        </span>
        <span class="card__face card__back">
          <span class="card__name t-h2">{{ tx(current.name) }}</span>
          <span class="card__desc t-small">{{ tx(current.desc) }}</span>
          <ul class="card__fn t-small">
            <li v-for="(f, i) in current.functions.slice(0, 3)" :key="i">{{ tx(f) }}</li>
          </ul>
        </span>
      </button>

      <div class="study__actions">
        <template v-if="flipped">
          <q-btn unelevated no-caps class="study__no" icon="sym_r_replay" :label="$t('cards.again')" @click="answer(false)" />
          <q-btn unelevated no-caps color="primary" icon="sym_r_check" :label="$t('cards.know')" @click="answer(true)" />
        </template>
        <q-btn v-else outline no-caps class="study__flip" icon="sym_r_flip" :label="$t('cards.flip')" @click="flipped = true" />
      </div>
      <p class="t-small t-muted study__kbd">{{ $t('cards.keys') }}</p>
    </section>

    <!-- summary -->
    <section v-else class="result" :style="{ '--c': deckColor }">
      <q-icon name="sym_r_style" size="56px" class="result__icon" />
      <h2 class="t-h2">{{ $t('cards.done', { known, total: session.length }) }}</h2>
      <p class="t-body t-muted">{{ $t('cards.doneHint') }}</p>
      <div class="result__actions">
        <q-btn unelevated no-caps color="primary" icon="sym_r_replay" :label="$t('cards.more')" @click="start(deckId)" />
        <q-btn outline no-caps :label="$t('cards.decks')" class="result__btn" @click="session = null" />
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { systems, systemsById, partsById, partVisibleForSex } from 'src/data'
import { useProgressStore } from 'stores/progress'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'

defineOptions({ name: 'CardsPage' })

const SESSION = 12
const { t } = useI18n()
const { tx } = useTx()
const progress = useProgressStore()
const settings = useSettingsStore()

const reverse = ref(false)
const session = ref(null)
const deckId = ref('all')
const index = ref(0)
const flipped = ref(false)
const known = ref(0)

const partsFor = (id) => Object.values(partsById).filter((p) => partVisibleForSex(p, settings.sex) && (id === 'all' || p.systems.includes(id)))
const isDue = (p, now) => !progress.cards[p.id] || progress.cards[p.id].due <= now

const decks = computed(() => {
  const now = Date.now()
  const make = (id, name, color, icon) => {
    const list = partsFor(id)
    const boxes = [0, 0, 0, 0, 0, 0]
    let fresh = 0
    list.forEach((p) => (progress.cards[p.id] ? boxes[progress.cards[p.id].box]++ : fresh++))
    return { id, name, color, icon, boxes, fresh, due: list.filter((p) => isDue(p, now)).length }
  }
  return [make('all', t('quiz.allSystems'), 'var(--accent)', 'sym_r_accessibility_new'), ...systems.map((s) => make(s.id, tx(s.name), s.color, s.icon))]
})

const current = computed(() => session.value?.[index.value])
const deckColor = computed(() => systemsById[deckId.value]?.color || 'var(--accent)')
const deckName = computed(() => (deckId.value === 'all' ? t('quiz.allSystems') : tx(systemsById[deckId.value].name)))
const sysOf = (p) => systemsById[p.home]
// reverse cards: hide the organ's own name inside its description
const masked = computed(() => {
  const p = current.value
  let text = tx(p.desc)
  const words = tx(p.name)
    .split(/[\s(),]+/)
    .filter((w) => w.length > 3)
  for (const w of words) text = text.replace(new RegExp(w.slice(0, Math.max(4, w.length - 2)) + '\\p{L}*', 'giu'), '___')
  return text
})

function start(id) {
  deckId.value = id
  const now = Date.now()
  const list = partsFor(id)
  // due cards first (lowest box first), then a few never-seen ones, then the rest
  const due = list.filter((p) => progress.cards[p.id] && isDue(p, now)).sort((a, b) => progress.cards[a.id].box - progress.cards[b.id].box)
  const fresh = list.filter((p) => !progress.cards[p.id]).sort(() => Math.random() - 0.5)
  const later = list.filter((p) => progress.cards[p.id] && !isDue(p, now)).sort((a, b) => progress.cards[a.id].due - progress.cards[b.id].due)
  session.value = [...due, ...fresh, ...later].slice(0, SESSION)
  index.value = 0
  known.value = 0
  flipped.value = false
}
function answer(ok) {
  progress.reviewCard(current.value.id, ok)
  if (ok) known.value++
  flipped.value = false
  index.value++
}

function onKey(e) {
  if (!session.value || index.value >= session.value.length || e.target?.tagName === 'INPUT') return
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    flipped.value = !flipped.value
  } else if (flipped.value && e.key === '1') answer(false)
  else if (flipped.value && e.key === '2') answer(true)
}
window.addEventListener('keydown', onKey)
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style lang="scss" scoped>
.cards {
  &__head {
    margin-bottom: 16px;
    p {
      margin-top: 12px;
    }
  }
  &__options {
    margin-bottom: 16px;
  }
}
.decks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}
.deck {
  display: grid;
  grid-template-columns: 34px 1fr;
  grid-template-areas: 'icon name' 'icon boxes' 'icon due';
  gap: 6px 12px;
  padding: 16px;
  border-radius: var(--radius-m);
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  .q-icon {
    grid-area: icon;
    color: var(--c-ink, var(--c));
  }
  &__name {
    grid-area: name;
    font-weight: 600;
  }
  &__boxes {
    grid-area: boxes;
    display: flex;
    gap: 2px;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
    i {
      display: block;
      min-width: 0;
    }
    .b0 {
      background: var(--line);
    }
    .b1 {
      background: #ff6b7a;
    }
    .b2 {
      background: #ffb35c;
    }
    .b3 {
      background: #ffd166;
    }
    .b4 {
      background: #8fd36b;
    }
    .b5 {
      background: #3ddc84;
    }
  }
  &:hover {
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
  }
}
.study {
  max-width: 620px;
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
    margin-bottom: 24px;
    i {
      display: block;
      height: 100%;
      background: var(--c);
      transition: width 0.3s var(--ease);
    }
  }
  &__actions {
    display: flex;
    gap: 10px;
    justify-content: center;
    margin-top: 20px;
    .q-btn {
      min-width: 150px;
    }
  }
  &__no {
    background: var(--bg-3);
    color: var(--ink);
  }
  &__flip {
    color: var(--ink);
  }
  &__kbd {
    text-align: center;
    margin-top: 14px;
  }
}
.card {
  position: relative;
  display: block;
  width: 100%;
  min-height: 340px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  cursor: pointer;
  perspective: 1400px;
  text-align: left;
  &__face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 28px;
    border-radius: var(--radius-l);
    background: var(--surface-solid);
    border: 1px solid var(--line);
    border-top: 4px solid var(--c);
    box-shadow: var(--shadow);
    backface-visibility: hidden;
    transition: transform 0.55s var(--ease);
    overflow-y: auto;
  }
  &__front {
    justify-content: center;
  }
  &__back {
    transform: rotateY(180deg);
  }
  &.flipped &__front {
    transform: rotateY(-180deg);
  }
  &.flipped &__back {
    transform: rotateY(0);
  }
  &__sys {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
  }
  &__desc {
    font-size: 1.0625rem;
    line-height: 1.6;
  }
  &__fn {
    margin: 0;
    padding-left: 1.1em;
    li::marker {
      color: var(--c-ink, var(--c));
    }
  }
  &__hint {
    margin-top: auto;
  }
}
.result {
  max-width: 560px;
  margin: 24px auto 0;
  text-align: center;
  &__icon {
    color: var(--c-ink, var(--c));
    margin-bottom: 12px;
  }
  &__actions {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 20px;
  }
  &__btn {
    color: var(--ink);
  }
}
@media (prefers-reduced-motion: reduce) {
  .card__face {
    transition: none;
  }
}
</style>
