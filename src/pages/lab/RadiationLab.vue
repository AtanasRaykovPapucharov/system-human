<template>
  <LabShell :title="$t('lab.sims.radiation.name')" icon="sym_r_wifi_tethering" :stars="stars" :max-stars="goals.length">
    <template #stage>
      <div v-show="mode !== 'instruments'" ref="host" class="stage-host" />
      <div v-show="mode === 'instruments'" ref="instHost" class="stage-host" />
      <div class="stage-hud">
        <q-btn-toggle v-model="mode" no-caps unelevated rounded toggle-color="primary" color="dark" text-color="white" :options="modes" />
      </div>
      <div v-if="mode === 'instruments'" class="stage-meter">
        <span class="stage-meter__label">{{ tx(T.pulses) }}</span>
        <b>{{ pulseCount }}</b>
      </div>
      <div v-else-if="mode === 'penetration'" class="stage-meter">
        <span class="stage-meter__label">{{ tx(T.detector) }}</span>
        <b>{{ cps }}</b><small> {{ tx(T.cps) }}</small>
      </div>
      <div v-else class="stage-meter" :class="rateClass">
        <span class="stage-meter__label">{{ tx(T.epd) }}</span>
        <b>{{ fmt(rate) }}</b><small> µSv/h</small>
      </div>
    </template>

    <!-- ───────── penetration ───────── -->
    <template v-if="mode === 'penetration'">
      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.typeTitle) }}</h2>
        <div class="seg q-mt-sm">
          <q-btn v-for="rt in RADIATION_TYPES" :key="rt.id" no-caps unelevated :outline="type !== rt.id" :style="{ '--c': rt.color }" class="type-btn" :class="{ on: type === rt.id }" @click="type = rt.id">
            <span class="dot" />{{ tx(rt.name) }}
          </q-btn>
        </div>
        <p class="t-small q-mt-md q-mb-none">{{ tx(current.note) }}</p>
        <p class="t-small t-muted q-mt-xs q-mb-none">w<sub>R</sub> = {{ current.wr }}</p>
      </section>

      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.barriers) }}</h2>
        <div class="seg q-mt-sm">
          <q-chip v-for="b in BARRIERS" :key="b.id" v-model:selected="barrierOn[b.id]" clickable :color="barrierOn[b.id] ? 'primary' : undefined" :text-color="barrierOn[b.id] ? 'white' : undefined">{{ tx(b.name) }}</q-chip>
        </div>
        <div class="row q-gutter-sm q-mt-sm">
          <q-btn unelevated no-caps color="primary" icon="sym_r_bolt" :label="tx(T.burst)" @click="fire" />
          <q-btn outline no-caps :icon="continuous ? 'sym_r_pause' : 'sym_r_play_arrow'" :label="tx(continuous ? T.stop : T.stream)" @click="continuous = !continuous" />
        </div>
      </section>

      <section class="lab-card challenge">
        <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.predictTitle) }}</h2>
        <p class="t-small">{{ tx(T.predictText).replace('{t}', tx(current.name)) }}</p>
        <div class="seg">
          <q-btn v-for="b in BARRIERS" :key="b.id" no-caps unelevated :color="answerColor(b.id)" :label="tx(b.name)" :disable="!!answered" @click="predict(b.id)" />
        </div>
        <p class="t-small t-muted q-mt-sm q-mb-none">
          {{ tx(T.predicted) }}:
          <span v-for="rt in RADIATION_TYPES" :key="rt.id" class="pred" :class="{ ok: predicted[rt.id] }">{{ SYMBOL[rt.id] }}</span>
        </p>
      </section>
    </template>

    <!-- ───────── dosimetry ───────── -->
    <InstrumentsPanel v-else-if="mode === 'instruments'" ref="instPanel" :scene="det" @pulse-label="pulseCount = $event" />

    <template v-else>
      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.source) }}</h2>
        <div class="seg q-mt-sm">
          <q-btn v-for="s in SOURCES" :key="s.id" no-caps unelevated :outline="source !== s.id" color="primary" @click="source = s.id">
            {{ s.name }}<small class="q-ml-xs">{{ s.energy }}</small>
          </q-btn>
        </div>
        <p class="t-small t-muted q-mt-sm q-mb-none">
          A = {{ ACTIVITY }} MBq · Γ ≈ {{ src.gamma }} µSv·m²/(MBq·h) · HVL<sub>Pb</sub> ≈ {{ src.hvlPb }} cm · T½ = {{ tx(src.halfLife) }}
        </p>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.distance) }} <b>{{ r.toFixed(1) }} m</b></span>
          <q-slider v-model="r" :min="0.3" :max="5" :step="0.1" color="primary" :aria-label="tx(T.distance)" />
        </div>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.shield) }} <b>{{ x.toFixed(1) }} cm Pb</b></span>
          <q-slider v-model="x" :min="0" :max="6" :step="0.1" color="primary" :aria-label="tx(T.shield)" />
        </div>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.time) }} <b>{{ time }} min</b></span>
          <q-slider v-model="time" :min="5" :max="120" :step="5" color="primary" :aria-label="tx(T.time)" />
        </div>
      </section>

      <dl class="readout">
        <div :class="rateClass"><dt>{{ tx(T.rate) }}</dt><dd>{{ fmt(rate) }}<small>µSv/h</small></dd></div>
        <div :class="doseClass"><dt>{{ tx(T.taskDose) }}</dt><dd>{{ fmt(dose) }}<small>µSv</small></dd></div>
        <div><dt>{{ tx(T.ofLimit) }}</dt><dd>{{ ((dose / 20000) * 100).toFixed(dose < 200 ? 2 : 1) }}<small>%</small></dd></div>
        <div><dt>{{ tx(T.background) }}</dt><dd>{{ fmt(dose / BG_PER_DAY) }}<small>{{ tx(T.days) }}</small></dd></div>
      </dl>

      <section class="lab-card lab-theory">
        <span class="formula">Ḋ = Γ·A / r² · 2<sup>−x/HVL</sup></span>
        <p class="t-small t-muted q-mb-none">{{ tx(T.formulaNote) }}</p>
      </section>

      <section class="lab-card challenge">
        <h2 class="t-h3"><q-icon name="sym_r_shield" /> {{ tx(T.alaraTitle) }}</h2>
        <p class="t-small">{{ tx(T.alaraText) }}</p>
        <ul class="goals">
          <li v-for="c in alaraChecks" :key="c.id" :class="{ done: c.ok }"><q-icon :name="c.ok ? 'sym_r_check_circle' : 'sym_r_radio_button_unchecked'" size="20px" /><span>{{ tx(c.label) }}</span></li>
        </ul>
      </section>
    </template>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.goals) }}</h2>
      <ul class="goals q-mt-sm">
        <li v-for="g in goals" :key="g.id" :class="{ done: has(g.id) }"><q-icon name="sym_r_star" size="20px" /><span>{{ tx(g.label) }}</span></li>
      </ul>
    </section>

    <section class="lab-card lab-theory">
      <h2 class="t-h3">{{ tx(T.unitsTitle) }}</h2>
      <p><b>Gy</b> – {{ tx(T.gy) }}</p>
      <p><b>Sv</b> – {{ tx(T.sv) }}</p>
      <span class="formula">H<sub>T</sub> = Σ w<sub>R</sub>·D<sub>T,R</sub> · E = Σ w<sub>T</sub>·H<sub>T</sub></span>
      <p><b>Bq</b> – {{ tx(T.bq) }}</p>
      <p>{{ tx(T.effects) }}</p>
      <p class="q-mb-none">{{ tx(T.limits) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick, shallowRef } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab } from 'src/composables/useLab'
import { RADIATION_TYPES, BARRIERS, SOURCES } from 'src/data/physics'
import { createRadiationScene } from 'src/three/lab/radiationScene'
import { createDetectorScene } from 'src/three/lab/detectorScene'
import InstrumentsPanel from 'components/lab/InstrumentsPanel.vue'
import { t } from 'src/data/helpers'

defineOptions({ name: 'RadiationLab' })
const { stars, has, award, run, feedback, tx } = useLab('radiation')

const T = {
  pen: t('Проникване', 'Penetration'),
  inst: t('Уреди', 'Instruments'),
  pulses: t('Импулси', 'Pulses'),
  dos: t('Дозиметрия', 'Dosimetry'),
  detector: t('Гайгер–Мюлер брояч', 'Geiger–Müller counter'),
  cps: t('имп/s', 'cps'),
  epd: t('Електронен дозиметър', 'Electronic dosimeter'),
  typeTitle: t('Вид лъчение', 'Radiation type'),
  barriers: t('Бариери', 'Barriers'),
  burst: t('Изстреляй', 'Fire'),
  stream: t('Непрекъснато', 'Continuous'),
  stop: t('Спри', 'Stop'),
  predictTitle: t('Предскажи', 'Predict'),
  predictText: t('Кой материал ще спре {t}? Избери, после гледай симулацията.', 'Which material will stop {t}? Choose, then watch the simulation.'),
  predicted: t('Познати', 'Correct so far'),
  source: t('Източник', 'Source'),
  distance: t('Разстояние r', 'Distance r'),
  shield: t('Оловен екран x', 'Lead shield x'),
  time: t('Време t', 'Time t'),
  rate: t('Мощност на дозата', 'Dose rate'),
  taskDose: t('Доза за задачата', 'Dose for the task'),
  ofLimit: t('от годишната граница 20 mSv', 'of the 20 mSv annual limit'),
  background: t('Равно на естествен фон', 'Equal to natural background'),
  days: t(' дни', ' days'),
  formulaNote: t('Γ е мощностната константа на източника, A – активността. Опростен модел за тесен сноп без натрупване (build-up) – реалният екран трябва да е малко по-дебел.', 'Γ is the dose-rate constant of the source and A its activity. Simplified narrow-beam model without build-up – a real shield must be slightly thicker.'),
  alaraTitle: t('Задача ALARA', 'ALARA task'),
  alaraText: t('Трябва да подмениш държача на източник Co-60. Работата иска поне 20 минути на разстояние до 1 m. Направи така, че дозата ти да е най-много 5 µSv.', 'You have to replace the holder of a Co-60 source. The job needs at least 20 minutes within 1 m. Keep your dose at 5 µSv or less.'),
  goals: t('Цели', 'Goals'),
  unitsTitle: t('Величини и единици', 'Quantities and units'),
  gy: t('погълната доза D: енергия на единица маса, 1 Gy = 1 J/kg.', 'absorbed dose D: energy per unit mass, 1 Gy = 1 J/kg.'),
  sv: t('еквивалентна доза H (с тегловен фактор на лъчението w_R) и ефективна доза E (с тегловни фактори на тъканите w_T). Мери риска от стохастични ефекти.', 'equivalent dose H (weighted by the radiation weighting factor w_R) and effective dose E (weighted by tissue factors w_T). It measures the risk of stochastic effects.'),
  bq: t('активност: един разпад в секунда.', 'activity: one decay per second.'),
  effects: t('Детерминираните ефекти (еритема, катаракта, лъчева болест) имат праг и тежестта им расте с дозата. Стохастичните ефекти (рак, наследствени промени) нямат праг – с дозата расте вероятността им. Затова важи ALARA.', 'Deterministic effects (erythema, cataract, radiation sickness) have a threshold and get more severe with dose. Stochastic effects (cancer, heritable effects) have no threshold – their probability rises with dose. Hence ALARA.'),
  limits: t('Граници в ЕС (2013/59/Евратом): работещи – 20 mSv/година; население – 1 mSv/година; леща на окото – 20 mSv/година. Естественият фон е около 2–3 mSv/година.', 'EU limits (2013/59/Euratom): workers 20 mSv a year; public 1 mSv a year; eye lens 20 mSv a year. Natural background is about 2–3 mSv a year.')
}
const SYMBOL = { alpha: 'α', beta: 'β', gamma: 'γ', neutron: 'n' }
const modes = computed(() => [
  { value: 'penetration', label: tx(T.pen) },
  { value: 'instruments', label: tx(T.inst) },
  { value: 'dosimetry', label: tx(T.dos) }
])
const goals = [
  { id: 'predict', label: t('Предскажи правилно кой материал спира α, β, γ и n', 'Correctly predict what stops α, β, γ and n') },
  { id: 'inverse', label: t('Без екран: отдалечи се от 1 m на 2 m и виж как дозата пада 4 пъти', 'Without a shield: step back from 1 m to 2 m and see the dose fall fourfold') },
  { id: 'alara', label: t('Изпълни задачата ALARA с Co-60 под 5 µSv', 'Complete the Co-60 ALARA task under 5 µSv') },
  { id: 'regions', label: t('Настрой газов детектор като йонизационна камера, пропорционален и GM брояч (3 пъти)', 'Set a gas detector as ion chamber, proportional and GM counter (3 times)') },
  { id: 'deadtime', label: t('Коригирай скоростта на броене за мъртвото време на GM брояча', 'Correct a GM count rate for dead time') },
  { id: 'detector', label: t('Избери правилния уред за 3 задачи', 'Pick the right instrument for 3 tasks') }
]

const host = ref(null)
let sim = null
const mode = ref('penetration')
const type = ref('alpha')
const current = computed(() => RADIATION_TYPES.find((r) => r.id === type.value))
const barrierOn = reactive({ paper: true, aluminium: true, lead: true, water: true })
const continuous = ref(false)
const detections = []
const cps = ref(0)
let ranPen = false
let ranDos = false

// prediction challenge
const predicted = reactive({ alpha: false, beta: false, gamma: false, neutron: false })
const answered = ref(null)
function answerColor(id) {
  if (!answered.value) return 'dark'
  if (id === current.value.stoppedBy) return 'positive'
  return id === answered.value ? 'negative' : 'dark'
}
function predict(id) {
  answered.value = id
  const ok = id === current.value.stoppedBy
  if (ok) predicted[type.value] = true
  feedback(ok, ok ? t('Точно! Гледай симулацията.', 'Exactly! Watch the simulation.') : t('Не съвсем – виж къде спират частиците.', 'Not quite – watch where the particles stop.'))
  Object.keys(barrierOn).forEach((k) => (barrierOn[k] = true))
  fire()
  if (Object.values(predicted).every(Boolean)) award('predict', t('Знаеш как проникват α, β, γ и неутроните!', 'You know how α, β, γ and neutrons penetrate!'))
  setTimeout(() => (answered.value = null), 2600)
}
function fire() {
  sim?.burst(30)
  if (!ranPen) {
    ranPen = true
    run()
  }
}

// dosimetry
const ACTIVITY = 370
const BG_PER_DAY = 3000 / 365 // µSv per day of natural background (~3 mSv/yr)
const source = ref('cs137')
const src = computed(() => SOURCES.find((s) => s.id === source.value))
const r = ref(1)
const x = ref(0)
const time = ref(30)
const rate = computed(() => ((src.value.gamma * ACTIVITY) / (r.value * r.value)) * Math.pow(2, -x.value / src.value.hvlPb))
const dose = computed(() => (rate.value * time.value) / 60)
const rateClass = computed(() => (rate.value > 25 ? 'bad' : rate.value > 2.5 ? 'warn' : ''))
const doseClass = computed(() => (dose.value > 20 ? 'bad' : dose.value > 5 ? 'warn' : ''))
const fmt = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= 0.1 ? v.toFixed(2) : v.toFixed(3))
const alaraChecks = computed(() => [
  { id: 'src', ok: source.value === 'co60', label: t('Източник Co-60', 'Co-60 source') },
  { id: 'r', ok: r.value <= 1.0001, label: t('Разстояние ≤ 1 m', 'Distance ≤ 1 m') },
  { id: 't', ok: time.value >= 20, label: t('Време ≥ 20 min', 'Time ≥ 20 min') },
  { id: 'd', ok: dose.value <= 5, label: t('Доза ≤ 5 µSv', 'Dose ≤ 5 µSv') }
])
let sawNear = null

watch([r, x, source, time], () => {
  if (mode.value !== 'dosimetry') return
  if (!ranDos) {
    ranDos = true
    run()
  }
  // inverse-square star
  if (x.value === 0) {
    if (r.value <= 1.0001) sawNear = source.value
    else if (r.value >= 1.9999 && sawNear === source.value) award('inverse', t('Двойно разстояние → 4 пъти по-малка доза (1/r²).', 'Double the distance → a quarter of the dose (1/r²).'))
  } else sawNear = null
  if (alaraChecks.value.every((c) => c.ok)) award('alara', t('ALARA: време, разстояние и екраниране – браво!', 'ALARA: time, distance and shielding – well done!'))
  syncDos()
})

function syncDos() {
  if (!sim) return
  sim.setDosimetry({ r: r.value, x: x.value, hvl: src.value.hvlPb, level: Math.min(1, Math.log10(1 + rate.value) / 2.5) })
  sim.setWorkerColor(rate.value > 25 ? '#ff6b7a' : rate.value > 2.5 ? '#ffd166' : '#46d4c0')
}

watch(type, (v) => {
  sim?.setType(v)
  answered.value = null
})
watch(barrierOn, (b) => Object.entries(b).forEach(([k, v]) => sim?.setBarrier(k, v)))
watch(continuous, (v) => {
  sim?.setFiring(v)
  if (v && !ranPen) {
    ranPen = true
    run()
  }
})
// instruments use their own 3D stage, created on first visit
const instHost = ref(null)
const instPanel = ref(null)
const det = shallowRef(null)
const pulseCount = ref(0)
watch(mode, async (m) => {
  continuous.value = false
  if (m === 'instruments') {
    sim?.setPaused(true)
    await nextTick()
    if (!det.value) det.value = createDetectorScene(instHost.value, { onPulse: () => instPanel.value?.onPulse() })
    else det.value.setPaused(false)
    return
  }
  det.value?.setPaused(true)
  sim?.setPaused(false)
  sim?.setMode(m)
  syncDos()
})

let timer = 0
onMounted(() => {
  sim = createRadiationScene(host.value, {
    onDetect: () => detections.push(performance.now())
  })
  sim.setType(type.value)
  syncDos()
  timer = setInterval(() => {
    const now = performance.now()
    while (detections.length && now - detections[0] > 2000) detections.shift()
    cps.value = Math.round(detections.length / 2)
  }, 250)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  sim?.dispose()
  det.value?.dispose()
})
</script>

<style lang="scss" scoped>
.stage-host {
  position: absolute;
  inset: 0;
}
.stage-hud {
  position: absolute;
  left: 12px;
  top: 12px;
}
.stage-meter {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #04110f;
  border: 1px solid #12302a;
  color: #3ddc84;
  font-variant-numeric: tabular-nums;
  min-width: 150px;
  b {
    font: 600 1.6rem/1 var(--font-display);
  }
  &__label {
    display: block;
    font: 600 0.75rem/1.3 var(--font-body);
    color: #7fb8a6;
  }
  &.warn {
    color: #ffd166;
  }
  &.bad {
    color: #ff6b7a;
  }
}
.type-btn {
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
    margin-right: 8px;
  }
  &.on {
    background: color-mix(in srgb, var(--c) 22%, transparent);
  }
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
.pred {
  display: inline-block;
  min-width: 22px;
  margin-left: 6px;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--bg-2);
  text-align: center;
  &.ok {
    background: #2e7d5b;
    color: #fff;
  }
}
</style>
