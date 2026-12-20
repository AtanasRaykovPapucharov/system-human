<template>
  <q-page class="er page-pad">
    <!-- ─────────────── Lobby ─────────────── -->
    <section v-if="stage === 'lobby'" class="lobby">
      <header class="lobby__head">
        <div>
          <h1 class="t-h1">{{ $t('er.title') }}</h1>
          <p class="t-body t-muted measure">{{ $t('er.lead') }}</p>
        </div>
        <div class="lobby__doctor">
          <span class="t-small t-muted">{{ $t('er.onDuty') }}</span>
          <b>{{ doctorName }}</b>
          <span class="t-small">{{ tx(game.rankName) }} · {{ $t('career.level', { n: game.level }) }}</span>
        </div>
      </header>

      <div class="lobby__modes">
        <button v-for="m in modes" :key="m.id" type="button" class="mode-card" :class="{ on: mode === m.id }" @click="mode = m.id">
          <q-icon :name="m.icon" size="30px" />
          <span class="mode-card__name t-h3">{{ $t(`er.modes.${m.id}.name`) }}</span>
          <span class="t-small t-muted">{{ $t(`er.modes.${m.id}.text`) }}</span>
        </button>
      </div>

      <h2 class="t-h3 q-mt-lg q-mb-sm">{{ $t('er.department') }}</h2>
      <div class="lobby__deps scroll-x">
        <button class="chip-btn" :class="{ 'is-active': department === 'all' }" type="button" @click="department = 'all'">
          <q-icon name="sym_r_emergency" size="18px" />{{ $t('er.allDepartments') }}
        </button>
        <button v-for="s in systems" :key="s.id" class="chip-btn" :class="{ 'is-active': department === s.id }" :style="{ '--c': s.color }" type="button" @click="department = s.id">
          <span class="sys-dot" :style="{ '--c': s.color }" />{{ tx(s.name) }}
        </button>
      </div>

      <q-btn unelevated no-caps color="primary" size="lg" icon="sym_r_door_open" :label="$t('er.start', { n: SHIFT })" class="lobby__start" @click="startShift" />

      <div class="lobby__grid">
        <MissionsCard />
        <aside class="tip">
          <q-icon name="sym_r_lightbulb" size="22px" />
          <p class="q-ma-none">{{ tx(tipOfDay(game.day.key)) }}</p>
        </aside>
      </div>
    </section>

    <!-- ─────────────── Case ─────────────── -->
    <section v-else-if="stage === 'case' && kase" class="case" :style="{ '--c': kase.system.color }">
      <div class="case__bar">
        <span class="case__count t-small">{{ $t('er.patientOf', { n: index + 1, total: SHIFT }) }}</span>
        <span v-if="mode === 'duty'" class="case__lives" :aria-label="$t('er.lives', { n: lives })">
          <q-icon v-for="i in 3" :key="i" :name="i <= lives ? 'sym_r_favorite' : 'sym_r_heart_broken'" :class="{ lost: i > lives }" size="20px" />
        </span>
        <span v-if="mode === 'duty' && combo > 1" class="case__combo">×{{ multiplier.toFixed(2) }}</span>
        <span class="case__score t-small"><q-icon name="sym_r_bolt" size="16px" />{{ shiftXp }} XP</span>
        <q-btn flat dense round icon="sym_r_close" :aria-label="$t('er.endShift')" @click="endShift(true)" />
      </div>
      <div v-if="mode === 'duty' && step !== 'locate' && step !== 'result'" class="case__timer" :class="{ low: timeLeft < 15 }">
        <i :style="{ width: (timeLeft / kase.time) * 100 + '%' }" />
      </div>

      <div class="case__grid">
        <div class="case__left">
          <PatientMonitor :vitals="kase.vitals" :triage="kase.triage" :bed="index + 1" :reduced-motion="settings.reducedMotion" />

          <article v-if="step === 'test' || step === 'dx'" class="chart">
            <header class="chart__head">
              <q-icon :name="kase.sex === 'female' ? 'sym_r_female' : 'sym_r_male'" size="22px" />
              <div>
                <b>{{ tx(kase.name) }}</b>
                <span class="t-small t-muted">{{ $t('er.age', { n: kase.age }) }} · {{ $t('common.' + kase.sex) }}</span>
              </div>
              <span v-if="kase.systemHint || mode === 'training'" class="chart__dept"><span class="sys-dot" :style="{ '--c': kase.system.color }" />{{ tx(kase.system.name) }}</span>
            </header>
            <h3 class="chart__label">{{ $t('er.complaints') }}</h3>
            <ul class="chart__list">
              <li v-for="(s, i) in kase.symptoms" :key="i">{{ tx(s) }}</li>
            </ul>
            <p v-if="vitalsNote" class="chart__note t-small">{{ vitalsNote }}</p>
          </article>

          <div v-else class="case__viewer">
            <AnatomyViewer :view="locateView" :labels="locateLabels" quality="balanced" :dark="settings.dark" @pick="onLocate" @hover="hover = $event" />
            <div v-if="step === 'locate'" class="case__viewer-hint glass t-small">
              <q-icon name="sym_r_touch_app" size="18px" />{{ $t('er.locateHint') }}
            </div>
          </div>
        </div>

        <div class="case__right">
          <!-- Step 1: order a test -->
          <div v-if="step === 'test'" class="step">
            <span class="step__n">1 / 3</span>
            <h2 class="t-h2">{{ $t('er.stepTest') }}</h2>
            <div class="opts">
              <button v-for="(id, k) in kase.testOptions" :key="id" type="button" class="opt" :disabled="answers.test !== null" :class="optClass('test', id)" @click="answerTest(id)">
                <span class="opt__key">{{ k + 1 }}</span>
                <q-icon :name="testsById[id].icon" size="20px" />
                <span>{{ tx(testsById[id].name) }}</span>
              </button>
            </div>
            <div v-if="answers.test !== null" class="feedback" :class="testOk ? 'ok' : 'bad'" role="status">
              <p class="feedback__verdict">{{ testOk ? $t('er.testRight') : $t('er.testWrong', { list: kase.rightTests.map((id) => tx(testsById[id].name)).join(', ') }) }}</p>
              <p class="t-small q-mb-xs">
                <b>{{ tx(testsById[kase.rightTests[0]].name) }}.</b> {{ tx(testsById[kase.rightTests[0]].principle) }}
              </p>
              <p v-if="testsById[kase.rightTests[0]].dose" class="t-small feedback__dose">
                <q-icon :name="testsById[kase.rightTests[0]].ionizing ? 'sym_r_warning' : 'sym_r_check_circle'" size="16px" />
                {{ tx(testsById[kase.rightTests[0]].dose.label) }}
              </p>
              <q-btn unelevated no-caps color="primary" :label="$t('er.toDiagnosis')" icon-right="sym_r_arrow_forward" @click="step = 'dx'" />
            </div>
          </div>

          <!-- Step 2: diagnosis -->
          <div v-else-if="step === 'dx'" class="step">
            <span class="step__n">2 / 3</span>
            <h2 class="t-h2">{{ $t('er.stepDx') }}</h2>
            <div class="opts">
              <button v-for="(id, k) in kase.dxOptions" :key="id" type="button" class="opt" :disabled="answers.dx !== null" :class="optClass('dx', id)" @click="answerDx(id)">
                <span class="opt__key">{{ k + 1 }}</span>
                <span>{{ tx(diseasesById[id].name) }}</span>
              </button>
            </div>
            <div v-if="answers.dx !== null" class="feedback" :class="dxOk ? 'ok' : 'bad'" role="status">
              <p class="feedback__verdict">
                {{ answers.dx === '__timeout__' ? $t('er.timeout') : dxOk ? $t('er.dxRight') : $t('er.dxWrong', { name: tx(disease.name) }) }}
              </p>
              <p class="t-small">{{ tx(disease.desc) }}</p>
              <q-btn unelevated no-caps color="primary" :label="$t('er.toLocate')" icon-right="sym_r_arrow_forward" @click="step = 'locate'" />
            </div>
          </div>

          <!-- Step 3: locate the organ -->
          <div v-else-if="step === 'locate'" class="step">
            <span class="step__n">3 / 3</span>
            <h2 class="t-h2">{{ $t('er.stepLocate') }}</h2>
            <p class="t-body t-muted">{{ $t('er.stepLocateText', { name: tx(disease.name) }) }}</p>
            <q-btn flat no-caps :label="$t('er.skipLocate')" class="t-muted" @click="onLocate(null, true)" />
          </div>

          <!-- Result -->
          <div v-else class="step result-card">
            <div class="result-card__score">
              <span class="t-display">+{{ caseXp }}</span>
              <span class="t-small t-muted">XP</span>
            </div>
            <ul class="result-card__checks">
              <li :class="testOk ? 'ok' : 'bad'"><q-icon :name="testOk ? 'sym_r_check_circle' : 'sym_r_cancel'" />{{ $t('er.checkTest') }}</li>
              <li :class="dxOk ? 'ok' : 'bad'"><q-icon :name="dxOk ? 'sym_r_check_circle' : 'sym_r_cancel'" />{{ $t('er.checkDx') }}</li>
              <li :class="locOk ? 'ok' : 'bad'"><q-icon :name="locOk ? 'sym_r_check_circle' : 'sym_r_cancel'" />{{ $t('er.checkLocate') }}</li>
            </ul>
            <h3 class="t-h3">{{ tx(disease.name) }}</h3>
            <p class="t-small"><b>{{ $t('explorer.treatment') }}:</b> {{ tx(disease.treatment) }}</p>
            <p class="t-small"><b>{{ $t('explorer.prevention') }}:</b> {{ tx(disease.prevention) }}</p>
            <div class="result-card__actions">
              <q-btn flat no-caps icon="sym_r_open_in_new" :label="$t('er.openAtlas')" :href="atlasHref" target="_blank" />
              <q-btn unelevated no-caps color="primary" :label="index + 1 < SHIFT && (mode !== 'duty' || lives > 0) ? $t('er.nextPatient') : $t('er.finishShift')" icon-right="sym_r_arrow_forward" @click="nextPatient" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─────────────── Shift report ─────────────── -->
    <section v-else-if="stage === 'report'" class="report">
      <header class="report__head">
        <q-icon name="sym_r_assignment" size="40px" />
        <div>
          <h1 class="t-h1">{{ $t('er.reportTitle') }}</h1>
          <p class="t-body t-muted q-mb-none">{{ reportLine }}</p>
        </div>
      </header>
      <dl class="report__stats">
        <div>
          <dt class="t-small t-muted">{{ $t('er.patients') }}</dt>
          <dd class="t-h1">{{ log.length }}</dd>
        </div>
        <div>
          <dt class="t-small t-muted">{{ $t('er.correctDx') }}</dt>
          <dd class="t-h1">{{ log.filter((l) => l.dx).length }}</dd>
        </div>
        <div>
          <dt class="t-small t-muted">XP</dt>
          <dd class="t-h1">+{{ shiftXp }}</dd>
        </div>
      </dl>
      <table class="report__table">
        <thead>
          <tr>
            <th>{{ $t('er.patient') }}</th>
            <th>{{ $t('er.diagnosis') }}</th>
            <th>{{ $t('er.checkTest') }}</th>
            <th>{{ $t('er.checkDx') }}</th>
            <th>{{ $t('er.checkLocate') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(l, i) in log" :key="i">
            <td>{{ tx(l.name) }}, {{ l.age }}</td>
            <td>
              <router-link :to="{ path: `/explore/${diseasesById[l.diseaseId].systemId}`, query: { mode: 'diseases', disease: l.diseaseId } }">{{ tx(diseasesById[l.diseaseId].name) }}</router-link>
            </td>
            <td><q-icon :name="l.test ? 'sym_r_check' : 'sym_r_close'" :class="l.test ? 'ok' : 'bad'" /></td>
            <td><q-icon :name="l.dx ? 'sym_r_check' : 'sym_r_close'" :class="l.dx ? 'ok' : 'bad'" /></td>
            <td><q-icon :name="l.loc ? 'sym_r_check' : 'sym_r_close'" :class="l.loc ? 'ok' : 'bad'" /></td>
          </tr>
        </tbody>
      </table>
      <aside class="tip q-mt-lg">
        <q-icon name="sym_r_lightbulb" size="22px" />
        <p class="q-ma-none">{{ tx(TIPS[(log.length + shiftXp) % TIPS.length]) }}</p>
      </aside>
      <div class="report__actions">
        <q-btn unelevated no-caps color="primary" icon="sym_r_replay" :label="$t('er.again')" @click="startShift" />
        <q-btn outline no-caps :label="$t('er.toLobby')" class="report__ghost" @click="stage = 'lobby'" />
        <q-btn flat no-caps icon="sym_r_badge" :label="$t('nav.career')" to="/career" />
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { systems, diseasesById, partsById } from 'src/data'
import { testsById } from 'src/data/clinical'
import { TIPS, tipOfDay } from 'src/data/tips'
import { generateCase, abnormal } from 'src/game/caseGenerator'
import { useGameStore } from 'stores/game'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'
import PatientMonitor from 'components/game/PatientMonitor.vue'
import MissionsCard from 'components/game/MissionsCard.vue'
import AnatomyViewer from 'components/AnatomyViewer.vue'

defineOptions({ name: 'ErPage' })

const SHIFT = 6
const { t } = useI18n()
const { tx } = useTx()
const game = useGameStore()
const settings = useSettingsStore()

const modes = [
  { id: 'training', icon: 'sym_r_school' },
  { id: 'duty', icon: 'sym_r_timer' }
]
const mode = ref('training')
const department = ref('all')
const stage = ref('lobby')
const index = ref(0)
const kase = ref(null)
const step = ref('test')
const answers = ref({ test: null, dx: null, loc: null })
const lives = ref(3)
const combo = ref(0)
const shiftXp = ref(0)
const caseXp = ref(0)
const log = ref([])
const seen = new Set()
const hover = ref(null)
const timeLeft = ref(0)
let timer = null

const doctorName = computed(() => (settings.playerName ? t('career.dr', { name: settings.playerName }) : t('career.anonymous')))
const disease = computed(() => diseasesById[kase.value?.diseaseId])
const testOk = computed(() => kase.value && kase.value.rightTests.includes(answers.value.test))
const dxOk = computed(() => kase.value && answers.value.dx === kase.value.diseaseId)
const locOk = computed(() => kase.value && kase.value.parts.includes(answers.value.loc))
const multiplier = computed(() => Math.min(2, 1 + 0.25 * Math.max(0, combo.value - 1)))
const atlasHref = computed(() => {
  const base = import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history' ? '' : '#'
  return `${base}/explore/${kase.value.systemId}?mode=diseases&disease=${kase.value.diseaseId}`
})
const vitalsNote = computed(() => {
  const n = abnormal(kase.value.vitals) + (kase.value.vitals.irregular ? 1 : 0)
  return n ? t('er.vitalsAbnormal', n) : t('er.vitalsNormal')
})
const reportLine = computed(() => {
  const ok = log.value.filter((l) => l.dx).length
  const pct = log.value.length ? ok / log.value.length : 0
  const who = settings.playerName ? t('career.dr', { name: settings.playerName }) : t('career.colleague')
  return t(pct >= 0.8 ? 'er.reportGreat' : pct >= 0.5 ? 'er.reportGood' : 'er.reportKeep', { who })
})

function optClass(kind, id) {
  const a = answers.value[kind]
  if (a === null) return ''
  const right = kind === 'test' ? kase.value.rightTests.includes(id) : id === kase.value.diseaseId
  return right ? 'ok' : a === id ? 'bad' : 'dim'
}

function gain(amount, reason) {
  const n = Math.round(amount)
  game.addXp(n, reason)
  shiftXp.value += n
  caseXp.value += n
}

function startShift() {
  stage.value = 'case'
  index.value = 0
  lives.value = 3
  combo.value = 0
  shiftXp.value = 0
  log.value = []
  seen.clear()
  newCase()
}

function newCase() {
  kase.value = generateCase({ level: game.level, department: department.value, exclude: seen, prefer: game.weakSpots.map((w) => w.id) })
  seen.add(kase.value.diseaseId)
  answers.value = { test: null, dx: null, loc: null }
  step.value = 'test'
  caseXp.value = 0
  startTimer()
}

function startTimer() {
  clearInterval(timer)
  if (mode.value !== 'duty') return
  timeLeft.value = kase.value.time
  timer = setInterval(() => {
    if (step.value === 'locate' || step.value === 'result' || answers.value.dx !== null) return
    timeLeft.value = Math.max(0, timeLeft.value - 1)
    if (timeLeft.value === 0) {
      if (answers.value.test === null) answers.value.test = '__timeout__'
      step.value = 'dx'
      answerDx('__timeout__')
    }
  }, 1000)
}

function answerTest(id) {
  if (answers.value.test !== null) return
  answers.value.test = id
  if (testOk.value) {
    gain(10, 'test')
    game.stats.imagingCorrect++
    game.track('imagingCorrect')
  }
}

function answerDx(id) {
  if (answers.value.dx !== null) return
  answers.value.dx = id
  const ok = dxOk.value
  game.logCase(kase.value.diseaseId, ok)
  if (ok) {
    combo.value++
    const speed = mode.value === 'duty' ? 20 * (timeLeft.value / kase.value.time) : 0
    gain((30 + speed) * (mode.value === 'duty' ? multiplier.value : 1), 'diagnosis')
  } else {
    combo.value = 0
    if (mode.value === 'duty') lives.value--
  }
}

function onLocate(id, skip = false) {
  if (step.value !== 'locate') return
  if (!id && !skip) return
  answers.value.loc = id
  if (locOk.value) {
    gain(15, 'locate')
    game.stats.located++
  }
  // every finished case teaches something – a small reward for the effort
  gain(5, 'case')
  step.value = 'result'
  log.value.push({ diseaseId: kase.value.diseaseId, name: kase.value.name, age: kase.value.age, test: testOk.value, dx: dxOk.value, loc: locOk.value })
}

function nextPatient() {
  if (index.value + 1 >= SHIFT || (mode.value === 'duty' && lives.value <= 0)) return endShift(false)
  index.value++
  newCase()
}

function endShift(early) {
  clearInterval(timer)
  if (!log.value.length) {
    stage.value = 'lobby'
    return
  }
  if (!early) {
    const perfect = log.value.every((l) => l.dx)
    const bonus = 40 + (perfect ? 40 : 0)
    game.addXp(bonus, 'shift')
    shiftXp.value += bonus
  }
  game.stats.shifts++
  game.stats.bestShift = Math.max(game.stats.bestShift, shiftXp.value)
  stage.value = 'report'
}

// ── 3D locate step ───────────────────────────────────────────
const locateView = computed(() => {
  const done = step.value === 'result'
  return {
    systemId: kase.value.systemId,
    mode: 'explore',
    selected: null,
    hovered: done ? null : hover.value,
    focus: done ? kase.value.parts : [],
    focusKind: 'process',
    flash: done && answers.value.loc && !locOk.value ? { id: answers.value.loc, ok: false, target: kase.value.parts[0] } : null,
    xray: 0.16,
    context: true,
    isolate: false,
    sex: kase.value.sex,
    animate: !settings.reducedMotion,
    autoRotate: false,
    reducedMotion: settings.reducedMotion
  }
})
const locateLabels = computed(() => {
  if (step.value !== 'result') return []
  const out = kase.value.parts.map((id) => ({ id, text: tx(partsById[id].name), color: '#3ddc84', kind: 'secondary' }))
  if (answers.value.loc && !locOk.value) out.push({ id: answers.value.loc, text: tx(partsById[answers.value.loc].name), color: '#ff3b4e', kind: 'primary' })
  return out
})

// ── keyboard: 1–4 answers, Enter continues ───────────────────
function onKey(e) {
  if (stage.value !== 'case' || e.target?.tagName === 'INPUT') return
  const n = Number(e.key)
  if (n >= 1 && n <= 4) {
    if (step.value === 'test' && answers.value.test === null) answerTest(kase.value.testOptions[n - 1])
    else if (step.value === 'dx' && answers.value.dx === null) answerDx(kase.value.dxOptions[n - 1])
  } else if (e.key === 'Enter') {
    if (step.value === 'test' && answers.value.test !== null) step.value = 'dx'
    else if (step.value === 'dx' && answers.value.dx !== null) step.value = 'locate'
    else if (step.value === 'result') nextPatient()
    else return
  } else return
  e.preventDefault()
}
window.addEventListener('keydown', onKey)
onBeforeUnmount(() => {
  clearInterval(timer)
  window.removeEventListener('keydown', onKey)
})
</script>

<style lang="scss" scoped>
.er {
  max-width: 1320px;
}
.lobby {
  &__head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px 32px;
    margin-bottom: 24px;
    p {
      margin-top: 10px;
    }
  }
  &__doctor {
    display: grid;
    gap: 2px;
    padding: 12px 16px;
    border-radius: var(--radius-m);
    border: 1px solid var(--line);
    background: var(--surface);
    b {
      font: 600 1.05rem/1.3 var(--font-body);
    }
  }
  &__modes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  &__deps {
    display: flex;
    gap: 8px;
    padding-bottom: 4px;
  }
  &__start {
    margin-top: 24px;
    border-radius: 14px;
    font-weight: 650;
  }
  &__grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 16px;
    margin-top: 36px;
    align-items: start;
  }
}
.mode-card {
  display: grid;
  gap: 6px;
  justify-items: start;
  padding: 20px;
  border-radius: var(--radius-l);
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease);
  .q-icon {
    color: var(--accent);
  }
  &.on {
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 10%, var(--surface-solid));
  }
}
.tip {
  display: flex;
  gap: 12px;
  padding: 18px;
  border-radius: var(--radius-m);
  background: color-mix(in srgb, #ffd166 9%, var(--bg-2));
  border: 1px solid color-mix(in srgb, #ffd166 30%, transparent);
  line-height: 1.55;
  .q-icon {
    color: #e0a92e;
    flex: none;
  }
}
@media (max-width: 760px) {
  .lobby__modes,
  .lobby__grid {
    grid-template-columns: 1fr;
  }
}

.case {
  &__bar {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 8px;
  }
  &__count {
    font-weight: 650;
  }
  &__lives {
    display: inline-flex;
    gap: 2px;
    color: #ff4d6d;
    .lost {
      color: var(--line-strong);
    }
  }
  &__combo {
    font: 700 0.875rem/1 var(--font-display);
    color: #ffd166;
  }
  &__score {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 650;
    color: var(--accent);
  }
  &__timer {
    height: 4px;
    border-radius: 4px;
    background: var(--line);
    overflow: hidden;
    margin-bottom: 14px;
    i {
      display: block;
      height: 100%;
      background: var(--accent);
      transition: width 1s linear;
    }
    &.low i {
      background: #ff4d6d;
    }
  }
  &__grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 18px;
    align-items: start;
    margin-top: 8px;
  }
  &__left {
    display: grid;
    gap: 14px;
  }
  &__viewer {
    position: relative;
    height: min(56vh, 520px);
    min-height: 340px;
    border-radius: var(--radius-l);
    border: 1px solid var(--line);
    overflow: hidden;
    background:
      radial-gradient(ellipse 50% 60% at 50% 50%, color-mix(in srgb, var(--c) 12%, transparent), transparent 70%),
      linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 32px 32px,
      linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 32px 32px;
  }
  &__viewer-hint {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    z-index: 4;
    white-space: nowrap;
    color: var(--ink);
  }
}
@media (max-width: 900px) {
  .case__grid {
    grid-template-columns: 1fr;
  }
}
.chart {
  padding: 18px 20px;
  border-radius: var(--radius-l);
  background: var(--surface-solid);
  border: 1px solid var(--line);
  border-top: 4px solid var(--c);
  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    > div {
      display: grid;
    }
  }
  &__dept {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8125rem;
    font-weight: 600;
  }
  &__label {
    font: 650 0.875rem/1 var(--font-body);
    color: var(--muted);
    margin: 16px 0 6px;
  }
  &__list {
    margin: 0;
    padding-left: 1.1em;
    li {
      margin: 4px 0;
      font-size: 1.0625rem;
    }
  }
  &__note {
    margin: 12px 0 0;
    color: var(--muted);
  }
}
.step {
  padding: 20px;
  border-radius: var(--radius-l);
  background: var(--surface);
  border: 1px solid var(--line);
  &__n {
    font: 600 0.8125rem/1 var(--font-display);
    color: var(--accent);
  }
  h2 {
    margin: 8px 0 16px;
  }
}
.opts {
  display: grid;
  gap: 8px;
}
.opt {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--surface-solid);
  color: var(--ink);
  font: 500 1rem/1.35 var(--font-body);
  text-align: left;
  cursor: pointer;
  &:hover:not(:disabled) {
    border-color: var(--accent);
  }
  &__key {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    background: var(--bg-3);
    font: 600 0.8125rem/1 var(--font-display);
  }
  .q-icon {
    color: var(--muted);
  }
  &.ok {
    border-color: #3ddc84;
    background: color-mix(in srgb, #3ddc84 14%, var(--surface-solid));
  }
  &.bad {
    border-color: #ff6b7a;
    background: color-mix(in srgb, #ff6b7a 14%, var(--surface-solid));
  }
  &.dim {
    opacity: 0.5;
  }
  &:disabled {
    cursor: default;
  }
}
.feedback {
  margin-top: 16px;
  padding: 16px;
  border-radius: 14px;
  background: var(--bg-2);
  border: 1px solid var(--line);
  &__verdict {
    font-weight: 650;
    margin: 0 0 8px;
  }
  &.ok .feedback__verdict {
    color: #2fbf71;
  }
  &.bad .feedback__verdict {
    color: #ff6b7a;
  }
  &__dose {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    color: var(--muted);
  }
}
.result-card {
  &__score {
    display: flex;
    align-items: baseline;
    gap: 8px;
    .t-display {
      font-size: 2.6rem;
      color: var(--accent);
    }
  }
  &__checks {
    list-style: none;
    padding: 0;
    margin: 12px 0 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .ok {
      color: #2fbf71;
    }
    .bad {
      color: #ff6b7a;
    }
  }
  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 12px;
  }
}
.report {
  max-width: 920px;
  margin: 0 auto;
  &__head {
    display: flex;
    gap: 16px;
    align-items: center;
    margin-bottom: 20px;
    .q-icon {
      color: var(--accent);
    }
  }
  &__stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin: 0 0 20px;
    div {
      padding: 16px;
      border-radius: var(--radius-m);
      background: var(--surface);
      border: 1px solid var(--line);
    }
    dd {
      margin: 6px 0 0;
    }
  }
  &__table {
    width: 100%;
    border-collapse: collapse;
    th,
    td {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 1px solid var(--line);
    }
    th {
      font-size: 0.8125rem;
      color: var(--muted);
      font-weight: 600;
    }
    td:nth-child(n + 3),
    th:nth-child(n + 3) {
      text-align: center;
    }
    a {
      color: var(--ink);
    }
    .ok {
      color: #2fbf71;
    }
    .bad {
      color: #ff6b7a;
    }
  }
  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 24px;
  }
  &__ghost {
    color: var(--ink);
  }
}
@media (max-width: 600px) {
  .report__table {
    font-size: 0.875rem;
    th:nth-child(3),
    td:nth-child(3) {
      display: none;
    }
  }
}
</style>
