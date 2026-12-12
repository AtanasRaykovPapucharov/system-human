<template>
  <q-page class="home">
    <section class="hero">
      <div class="hero__text">
        <h1 class="hero__title t-display">
          <span>{{ titleWords[0] }}</span>
          <span>{{ titleWords[1] }}</span>
        </h1>
        <p class="hero__lead t-body measure">{{ $t('home.lead') }}</p>
        <div class="hero__cta">
          <q-btn unelevated no-caps color="primary" size="lg" icon="sym_r_accessibility_new" :label="$t('home.ctaExplore')" to="/explore" class="hero__btn" />
          <q-btn outline no-caps size="lg" icon="sym_r_quiz" :label="$t('home.ctaQuiz')" to="/quiz" class="hero__btn hero__btn--ghost" />
        </div>
        <dl class="hero__facts">
          <div>
            <dt class="t-h2">12</dt>
            <dd class="t-small t-muted">{{ $t('common.systems').toLowerCase() }}</dd>
          </div>
          <div>
            <dt class="t-h2">{{ partCount }}</dt>
            <dd class="t-small t-muted">{{ $t('common.parts').toLowerCase() }}</dd>
          </div>
          <div>
            <dt class="t-h2">{{ allDiseases.length }}</dt>
            <dd class="t-small t-muted">{{ $t('nav.diseases').toLowerCase() }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero__stage" :style="{ '--c': current.color }">
        <div class="hero__glow" aria-hidden="true" />
        <AnatomyViewer :view="heroView" :labels="[]" quality="balanced" :dark="settings.dark" @pick="openPart" />
        <router-link :to="`/explore/${current.id}`" class="hero__caption glass">
          <span class="sys-dot" :style="{ '--c': current.color }" />
          <span>
            <b>{{ tx(current.name) }}</b>
            <span class="t-small t-muted">{{ tx(current.tagline) }}</span>
          </span>
          <q-icon name="sym_r_arrow_outward" size="18px" />
        </router-link>
      </div>
    </section>

    <section class="block">
      <header class="block__head">
        <h2 class="t-h1">{{ $t('home.systemsTitle') }}</h2>
        <p class="t-body t-muted measure">{{ $t('home.systemsLead') }}</p>
      </header>
      <ol class="toc">
        <li v-for="s in systems" :key="s.id" :style="{ '--c': s.color }">
          <router-link :to="`/explore/${s.id}`" class="toc__row" @mouseenter="preview(s.id)">
            <q-icon :name="s.icon" size="26px" class="toc__icon" />
            <span class="toc__name">{{ tx(s.name) }}</span>
            <span class="toc__tag t-small t-muted">{{ tx(s.tagline) }}</span>
            <span class="toc__meta t-small t-muted">{{ $t('common.partsCount', s.partIds.length) }}</span>
            <span class="toc__bar"><i :style="{ width: progress.systemProgress(s.id) * 100 + '%' }" /></span>
          </router-link>
        </li>
      </ol>
    </section>

    <section class="block fact-block" aria-live="polite">
      <div class="fact" :style="{ '--c': factSystem.color }">
        <h2 class="t-h2 fact__title">{{ $t('home.factTitle') }}</h2>
        <p class="fact__text">{{ tx(factPart.fact) }}</p>
        <div class="fact__foot">
          <span class="t-small t-muted fact__src"><span class="sys-dot" :style="{ '--c': factSystem.color }" />{{ tx(factPart.name) }}</span>
          <q-btn flat no-caps icon="sym_r_shuffle" :label="$t('home.factNext')" class="fact__btn" @click="nextFact" />
          <q-btn flat no-caps icon="sym_r_accessibility_new" :label="$t('home.factOpen')" class="fact__btn" :to="`/explore/${factPart.home}/${factPart.id}`" />
        </div>
      </div>
    </section>

    <section class="block modes-block">
      <h2 class="t-h1">{{ $t('home.howTitle') }}</h2>
      <div class="modes-grid">
        <div v-for="(m, i) in how" :key="i" class="mode-item">
          <q-icon :name="modeIcons[i]" size="28px" />
          <h3 class="t-h3">{{ m.title }}</h3>
          <p class="t-small t-muted">{{ m.text }}</p>
        </div>
      </div>
    </section>

    <section class="block progress-block">
      <div class="progress-block__head">
        <h2 class="t-h1">{{ $t('home.progressTitle') }}</h2>
        <q-btn v-if="progress.studied.size" flat no-caps dense icon="sym_r_restart_alt" :label="$t('home.resetProgress')" class="t-muted" @click="confirmReset" />
      </div>
      <p v-if="!progress.studied.size" class="t-body t-muted">{{ $t('home.progressEmpty') }}</p>
      <template v-else>
        <p class="t-body">{{ $t('home.progressStats', { n: progress.studied.size, total: partCount }) }}</p>
        <div class="meter">
          <span v-for="s in systems" :key="s.id" class="meter__seg" :style="{ '--c': s.color, flex: s.partIds.length }">
            <i :style="{ width: progress.systemProgress(s.id) * 100 + '%' }" />
          </span>
        </div>
      </template>
    </section>

    <section id="badges" class="block badges-block">
      <div class="progress-block__head">
        <h2 class="t-h1">{{ $t('badges.title') }}</h2>
        <span class="t-body t-muted">{{ unlockedCount }} / {{ allBadges.length }}</span>
      </div>
      <ul class="badges">
        <li v-for="b in badges" :key="b.id" class="badge" :class="{ on: progress.badges[b.id] }">
          <span class="badge__icon"><q-icon :name="b.icon" size="26px" /></span>
          <span class="badge__text">
            <b>{{ tx(b.name) }}</b>
            <span class="t-small t-muted">{{ tx(b.hint) }}</span>
          </span>
        </li>
      </ul>
      <h3 class="t-h3 q-mt-lg q-mb-sm">{{ $t('badges.systems') }}</h3>
      <ul class="sys-badges">
        <li v-for="b in systemBadges" :key="b.id" :style="{ '--c': b.color }" :class="{ on: progress.badges[b.id] }">
          <router-link :to="`/explore/${b.id.slice(7)}`" class="sys-badge" :title="tx(b.hint)">
            <q-icon :name="b.icon" size="22px" />
            <span class="t-small">{{ tx(b.name) }}</span>
          </router-link>
        </li>
      </ul>
    </section>

    <footer class="home-foot t-small t-muted">
      <span>{{ $t('app.name') }} · {{ $t('app.altName') }}</span>
      <router-link to="/about">{{ $t('nav.about') }}</router-link>
      <span>{{ $t('explorer.disclaimer') }}</span>
    </footer>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { systems, systemsById, partsById, allDiseases } from 'src/data'
import { useSettingsStore } from 'stores/settings'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import AnatomyViewer from 'components/AnatomyViewer.vue'
import { badges, systemBadges, allBadges } from 'src/data/badges'

defineOptions({ name: 'HomePage' })

const { t, tm, rt } = useI18n()
const { tx } = useTx()
const $q = useQuasar()
const router = useRouter()
const settings = useSettingsStore()
const progress = useProgressStore()

const partCount = Object.keys(partsById).length
const unlockedCount = computed(() => allBadges.filter((b) => progress.badges[b.id]).length)
const partIds = Object.keys(partsById)
const factId = ref(partIds[Math.floor(Math.random() * partIds.length)])
const factPart = computed(() => partsById[factId.value])
const factSystem = computed(() => systemsById[factPart.value.home])
function nextFact() {
  let next = factId.value
  while (next === factId.value) next = partIds[Math.floor(Math.random() * partIds.length)]
  factId.value = next
}
const titleWords = computed(() => t('home.title').split(' '))
const how = computed(() => tm('home.how').map((m) => ({ title: rt(m.title), text: rt(m.text) })))
const modeIcons = ['sym_r_touch_app', 'sym_r_play_circle', 'sym_r_coronavirus', 'sym_r_target']

const cycle = systems.filter((s) => !['integumentary', 'muscular'].includes(s.id))
const idx = ref(0)
const pinned = ref(null)
const current = computed(() => systems.find((s) => s.id === pinned.value) || cycle[idx.value])
let timer = null
onMounted(() => {
  timer = setInterval(() => {
    if (!pinned.value) idx.value = (idx.value + 1) % cycle.length
  }, 4200)
})
onBeforeUnmount(() => clearInterval(timer))
function preview(id) {
  pinned.value = id
  clearTimeout(preview.t)
  preview.t = setTimeout(() => (pinned.value = null), 6000)
}

const heroView = computed(() => ({
  systemId: current.value.id,
  mode: 'explore',
  selected: null,
  hovered: null,
  focus: [],
  xray: 0.22,
  context: true,
  fixedFrame: true,
  isolate: false,
  sex: settings.sex,
  animate: settings.animate,
  autoRotate: !settings.reducedMotion,
  reducedMotion: settings.reducedMotion
}))

function openPart(id) {
  if (id) router.push(`/explore/${partsById[id].home}/${id}`)
}
function confirmReset() {
  $q.dialog({ title: t('home.resetProgress'), message: t('home.resetConfirm'), cancel: { flat: true, noCaps: true, label: t('common.no') }, ok: { unelevated: true, noCaps: true, color: 'negative', label: t('common.yes') } }).onOk(() => progress.reset())
}
</script>

<style lang="scss" scoped>
.home {
  overflow-x: hidden;
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  min-height: calc(100dvh - var(--header-h));
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px);
  align-items: center;
  gap: 24px;
  &__text {
    padding: 48px 0;
  }
  &__title {
    font-size: clamp(3rem, 1.6rem + 5.6vw, 6.6rem);
    margin: 0 0 28px;
    display: flex;
    flex-direction: column;
    span:last-child {
      padding-left: 0.9em;
    }
  }
  &__lead {
    font-size: 1.125rem;
    color: var(--ink);
    opacity: 0.86;
    margin-bottom: 28px;
  }
  &__cta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  &__btn {
    border-radius: 14px;
    font-weight: 600;
    &--ghost {
      color: var(--ink);
    }
  }
  &__facts {
    display: flex;
    gap: clamp(24px, 4vw, 48px);
    margin: 44px 0 0;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    dd {
      margin: 4px 0 0;
    }
  }
  &__stage {
    position: relative;
    height: min(86dvh, 860px);
    min-height: 460px;
  }
  &__glow {
    position: absolute;
    inset: 8% 10%;
    border-radius: 50%;
    background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 20%, transparent), transparent);
    transition: background 1.2s var(--ease);
  }
  &__caption {
    position: absolute;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px 10px 16px;
    border-radius: 16px;
    color: var(--ink);
    text-decoration: none;
    white-space: nowrap;
    z-index: 4;
    > span:nth-child(2) {
      display: flex;
      flex-direction: column;
    }
  }
}
@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    min-height: 0;
    &__text {
      padding: 28px 0 0;
    }
    &__stage {
      height: 62dvh;
      min-height: 380px;
      margin: 0 -16px;
    }
  }
}

.block {
  max-width: 1240px;
  margin: 0 auto;
  padding: clamp(48px, 8vw, 96px) clamp(16px, 4vw, 48px) 0;
  &__head {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px 48px;
    align-items: end;
    margin-bottom: 28px;
  }
}
@media (max-width: 900px) {
  .block__head {
    grid-template-columns: 1fr;
  }
}

.toc {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 48px;
  border-top: 1px solid var(--line);
  li {
    border-bottom: 1px solid var(--line);
  }
  &__row {
    display: grid;
    grid-template-columns: 36px 1fr auto;
    grid-template-areas: 'icon name meta' 'icon tag tag' 'bar bar bar';
    column-gap: 14px;
    row-gap: 2px;
    padding: 18px 4px 14px;
    color: var(--ink);
    text-decoration: none;
    &:hover .toc__name {
      color: var(--c-ink, var(--c));
    }
  }
  &__icon {
    grid-area: icon;
    color: var(--c-ink, var(--c));
    align-self: start;
    margin-top: 2px;
  }
  &__name {
    grid-area: name;
    font: 600 1.0625rem/1.3 var(--font-body);
    transition: color 0.2s var(--ease);
  }
  &__tag {
    grid-area: tag;
  }
  &__meta {
    grid-area: meta;
  }
  &__bar {
    grid-area: bar;
    height: 2px;
    margin-top: 12px;
    background: transparent;
    i {
      display: block;
      height: 100%;
      background: var(--c);
      border-radius: 2px;
    }
  }
}
@media (max-width: 760px) {
  .toc {
    grid-template-columns: 1fr;
  }
}

.fact {
  position: relative;
  padding: clamp(24px, 4vw, 44px);
  border-radius: var(--radius-l);
  background: color-mix(in srgb, var(--c) 9%, var(--bg-2));
  border: 1px solid color-mix(in srgb, var(--c) 28%, transparent);
  transition: background 0.5s var(--ease), border-color 0.5s var(--ease);
  &__title {
    color: var(--c-ink, var(--c));
    margin-bottom: 14px;
  }
  &__text {
    font: 500 clamp(1.125rem, 1rem + 0.8vw, 1.5rem) / 1.45 var(--font-body);
    max-width: 52ch;
    margin: 0 0 20px;
    text-wrap: balance;
  }
  &__foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
  }
  &__src {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-right: auto;
  }
  &__btn {
    color: var(--ink);
  }
}

.modes-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  margin-top: 28px;
}
.mode-item {
  .q-icon {
    color: var(--accent);
    margin-bottom: 12px;
  }
  p {
    margin: 6px 0 0;
  }
}
@media (max-width: 900px) {
  .modes-grid {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
}

.progress-block__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}
.meter {
  display: flex;
  gap: 3px;
  height: 10px;
  margin-top: 12px;
  &__seg {
    background: color-mix(in srgb, var(--c) 16%, transparent);
    border-radius: 3px;
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: var(--c);
    }
  }
}
.badges {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}
.badge {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border-radius: var(--radius-m);
  border: 1px dashed var(--line-strong);
  opacity: 0.55;
  &__icon {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--muted);
  }
  &__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  &.on {
    opacity: 1;
    border-style: solid;
    border-color: color-mix(in srgb, #ffc857 45%, transparent);
    background: color-mix(in srgb, #ffc857 8%, var(--surface));
    .badge__icon {
      background: #ffc857;
      color: #0c1a2c;
    }
  }
}
.sys-badges {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  li {
    opacity: 0.5;
    &.on {
      opacity: 1;
    }
  }
}
.sys-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 10px;
  border-radius: 999px;
  border: 1px dashed var(--line-strong);
  color: var(--ink);
  text-decoration: none;
  .q-icon {
    color: var(--muted);
  }
  li.on & {
    border-style: solid;
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
    background: color-mix(in srgb, var(--c) 14%, var(--surface));
    .q-icon {
      color: var(--c-ink, var(--c));
    }
  }
}

.home-foot {
  max-width: 1240px;
  margin: 72px auto 0;
  padding: 24px clamp(16px, 4vw, 48px) calc(var(--footer-h) + 28px);
  border-top: 1px solid var(--line);
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  a {
    color: var(--muted);
  }
}
@media (min-width: 1024px) {
  .badges {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}
.badge {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border-radius: var(--radius-m);
  border: 1px dashed var(--line-strong);
  opacity: 0.55;
  &__icon {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--bg-2);
    color: var(--muted);
  }
  &__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  &.on {
    opacity: 1;
    border-style: solid;
    border-color: color-mix(in srgb, #ffc857 45%, transparent);
    background: color-mix(in srgb, #ffc857 8%, var(--surface));
    .badge__icon {
      background: #ffc857;
      color: #0c1a2c;
    }
  }
}
.sys-badges {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  li {
    opacity: 0.5;
    &.on {
      opacity: 1;
    }
  }
}
.sys-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 10px;
  border-radius: 999px;
  border: 1px dashed var(--line-strong);
  color: var(--ink);
  text-decoration: none;
  .q-icon {
    color: var(--muted);
  }
  li.on & {
    border-style: solid;
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
    background: color-mix(in srgb, var(--c) 14%, var(--surface));
    .q-icon {
      color: var(--c-ink, var(--c));
    }
  }
}

.home-foot {
    padding-bottom: 32px;
  }
}
</style>
