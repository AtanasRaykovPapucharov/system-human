<template>
  <q-page class="page-pad topic-page">
    <StudyTabs />
    <TopicHead :topic="topic" />

    <!-- ── PK simulator ── -->
    <section class="pk" :style="{ '--c': topic.color }" aria-labelledby="pk-title">
      <div class="pk__intro">
        <h2 id="pk-title" class="t-h2">{{ tx(T.simTitle) }}</h2>
        <p class="t-small t-muted measure">{{ tx(T.simLead) }}</p>
      </div>

      <div class="pk__drugs scroll-x" role="tablist">
        <button v-for="d in PK_DRUGS" :key="d.id" type="button" role="tab" class="chip-btn" :class="{ 'is-active': drug.id === d.id }" :aria-selected="drug.id === d.id" @click="pickDrug(d)">
          {{ tx(d.name) }}
        </button>
      </div>

      <div class="pk__body">
        <figure class="pk__plot">
          <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="tx(T.plotLabel)">
            <rect v-if="drug.band" :x="PL" :y="y(drug.band[1])" :width="W - PL - PR" :height="Math.max(0, y(drug.band[0]) - y(drug.band[1]))" class="pk__band" />
            <g class="pk__grid">
              <line v-for="tk in yTicks" :key="'y' + tk" :x1="PL" :x2="W - PR" :y1="y(tk)" :y2="y(tk)" />
            </g>
            <g class="pk__axis">
              <text v-for="tk in yTicks" :key="'yl' + tk" :x="PL - 8" :y="y(tk) + 4" text-anchor="end">{{ fmt(tk) }}</text>
              <text v-for="tk in xTicks" :key="'xl' + tk" :x="x(tk)" :y="H - PB + 18" text-anchor="middle">{{ xLabel(tk) }}</text>
              <line :x1="PL" :x2="W - PR" :y1="H - PB" :y2="H - PB" />
            </g>
            <g v-for="r in drug.refs || []" :key="r.v" class="pk__ref">
              <line :x1="PL" :x2="W - PR" :y1="y(r.v)" :y2="y(r.v)" />
              <text :x="W - PR - 4" :y="y(r.v) - 6" text-anchor="end">{{ tx(r.label) }} {{ fmt(r.v) }}</text>
            </g>
            <g class="pk__doses">
              <line v-for="(d, i) in doseTimes" :key="'d' + i" :x1="x(d)" :x2="x(d)" :y1="H - PB" :y2="H - PB + 5" />
            </g>
            <path :d="path" class="pk__line" />
            <text v-if="drug.band" :x="PL + 6" :y="y(drug.band[1]) + 14" class="pk__bandlabel">{{ tx(T.window) }} {{ fmt(drug.band[0]) }}–{{ fmt(drug.band[1]) }}</text>
            <text :x="PL" :y="12" class="pk__unit">{{ drug.unit }}</text>
            <line :x1="x(steady.tSteady)" :x2="x(steady.tSteady)" :y1="PT" :y2="H - PB" class="pk__ss" />
            <text :x="x(steady.tSteady) + 4" :y="PT + 10" class="pk__sslabel">5·t½</text>
          </svg>
          <figcaption class="t-small t-muted">{{ tx(drug.note) }}</figcaption>
        </figure>

        <div class="pk__controls">
          <div class="seg">
            <q-btn v-for="r in ['oral', 'iv']" :key="r" dense no-caps unelevated :outline="p.route !== r" color="primary" :label="tx(T[r])" @click="p.route = r" />
          </div>
          <div class="lab-field">
            <span class="lab-field__label">{{ tx(T.dose) }} <b>{{ fmt(p.dose) }} {{ drug.doseUnit }}</b></span>
            <q-slider v-model="p.dose" :min="drug.dose / 10" :max="drug.dose * 4" :step="drug.dose / 20" color="teal-5" :aria-label="tx(T.dose)" />
          </div>
          <div class="lab-field">
            <span class="lab-field__label">{{ tx(T.tau) }} <b>{{ p.tau }} h</b></span>
            <div class="seg">
              <q-btn v-for="v in TAUS" :key="v" dense no-caps unelevated :outline="p.tau !== v" color="primary" :label="`${v} h`" @click="p.tau = v" />
            </div>
          </div>
          <div class="lab-field">
            <span class="lab-field__label">{{ tx(T.thalf) }} <b>{{ fmt(p.thalf) }} h</b></span>
            <q-slider v-model="p.thalf" :min="0.5" :max="72" :step="0.5" color="teal-5" :aria-label="tx(T.thalf)" />
          </div>
          <div class="lab-field">
            <span class="lab-field__label">{{ tx(T.vd) }} <b>{{ fmt(p.vd) }} L</b></span>
            <q-slider v-model="p.vd" :min="5" :max="700" :step="1" color="teal-5" :aria-label="tx(T.vd)" />
          </div>
          <div v-if="p.route === 'oral'" class="lab-field">
            <span class="lab-field__label">{{ tx(T.F) }} <b>{{ Math.round(p.F * 100) }} %</b></span>
            <q-slider v-model="p.F" :min="0.05" :max="1" :step="0.05" color="teal-5" :aria-label="tx(T.F)" />
          </div>
          <q-toggle v-if="drug.band" v-model="p.loadingOn" :label="loadingLabel" color="teal-5" />
          <div v-if="drug.id === 'lithium'" class="pk__scenario">
            <q-btn outline no-caps size="sm" icon="sym_r_water_drop" :label="tx(T.dehydr)" class="pk__ghost" @click="p.thalf = 40" />
          </div>
          <q-btn flat no-caps size="sm" icon="sym_r_restart_alt" :label="tx(T.reset)" class="pk__ghost" @click="pickDrug(drug)" />
        </div>
      </div>

      <dl class="readout pk__readout">
        <div><dt>{{ tx(T.peak) }}</dt><dd>{{ fmt(steady.peak) }}<small>{{ drug.unit }}</small></dd></div>
        <div><dt>{{ tx(T.trough) }}</dt><dd>{{ fmt(steady.trough) }}<small>{{ drug.unit }}</small></dd></div>
        <div><dt>CL</dt><dd>{{ fmt(steady.cl) }}<small>L/h</small></dd></div>
        <div><dt>{{ tx(T.accum) }}</dt><dd>×{{ fmt(steady.accumulation) }}</dd></div>
        <div><dt>{{ tx(T.ss) }}</dt><dd>{{ fmt(steady.tSteady) }}<small>h</small></dd></div>
      </dl>

      <ul class="goals pk__goals">
        <li v-for="g in GOALS" :key="g.id" :class="{ done: progress.topics.has(`pharma:goal:${g.id}`) }">
          <q-icon :name="progress.topics.has(`pharma:goal:${g.id}`) ? 'sym_r_check_circle' : 'sym_r_target'" size="20px" />
          <span>{{ tx(g.text) }}</span>
        </li>
      </ul>
    </section>

    <TopicSections topic="pharma" :sections="PHARMA.sections" :color="topic.color" />
  </q-page>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { PHARMA, PK_DRUGS, concentration, steadyState } from 'src/data/pharma'
import { topicsById } from 'src/data/topics'
import { t } from 'src/data/helpers'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'
import TopicHead from 'components/topic/TopicHead.vue'
import TopicSections from 'components/topic/TopicSections.vue'

defineOptions({ name: 'PharmaPage' })

const topic = topicsById.pharma
const { tx, locale } = useTx()
const progress = useProgressStore()
const $q = useQuasar()

const T = {
  simTitle: t('Симулатор: концентрация във времето', 'Simulator: concentration over time'),
  simLead: t('Еднокомпартментен модел с елиминиране от първи ред. Сменяй дозата, интервала и полуживота и гледай кога лекарството влиза в терапевтичната зона и колко се натрупва.', 'A one-compartment model with first-order elimination. Change the dose, interval and half-life and watch when the drug enters the therapeutic zone and how much it accumulates.'),
  plotLabel: t('Графика на плазмената концентрация спрямо времето', 'Plot of plasma concentration against time'),
  oral: t('Перорално', 'Oral'),
  iv: t('Венозно (болус)', 'IV (bolus)'),
  dose: t('Доза', 'Dose'),
  tau: t('Интервал τ', 'Interval τ'),
  thalf: t('Полуживот t½', 'Half-life t½'),
  vd: t('Обем на разпределение Vd', 'Volume of distribution Vd'),
  F: t('Бионаличност F', 'Bioavailability F'),
  loading: t('Натоварваща доза', 'Loading dose'),
  window: t('терапевтична зона', 'therapeutic zone'),
  peak: t('Пик (стационарно)', 'Peak (steady state)'),
  trough: t('Преди доза', 'Trough'),
  accum: t('Натрупване', 'Accumulation'),
  ss: t('До стационарно', 'To steady state'),
  reset: t('Върни стойностите', 'Reset values'),
  dehydr: t('Дехидратация + НСПВС (t½ → 40 ч)', 'Dehydration + NSAID (t½ → 40 h)'),
  goalDone: t('Целта е изпълнена', 'Goal met')
}

const GOALS = [
  { id: 'gent', text: t('Гентамицин: пик ≥ 15 mg/L и стойност преди доза < 1 mg/L', 'Gentamicin: peak ≥ 15 mg/L and trough < 1 mg/L') },
  { id: 'digoxin', text: t('Дигоксин: влез в терапевтичната зона още в първия ден', 'Digoxin: reach the therapeutic zone on day one') },
  { id: 'lithium', text: t('Литий: след „дехидратация“ задръж пика и стойността преди доза в 0,4–1,0 mmol/L', 'Lithium: after “dehydration”, keep peak and trough within 0.4–1.0 mmol/L') }
]

const TAUS = [4, 6, 8, 12, 24, 48]
const W = 640
const H = 270
const PL = 46
const PR = 12
const PT = 18
const PB = 30

const drug = ref(PK_DRUGS[0])
const p = reactive({ dose: 0, tau: 6, thalf: 2, vd: 50, F: 1, route: 'oral', loadingOn: false })
function pickDrug(d) {
  drug.value = d
  Object.assign(p, { dose: d.dose, tau: d.tau, thalf: d.thalf, vd: d.vd, F: d.F, route: d.route, loadingOn: false })
}
pickDrug(PK_DRUGS[0])

const scale = computed(() => drug.value.scale || 1)
const loading = computed(() => {
  const b = drug.value.band
  if (!p.loadingOn || !b) return 0
  const target = (b[0] + b[1]) / 2 / scale.value
  return (target * p.vd) / (p.route === 'iv' ? 1 : p.F)
})
const loadingLabel = computed(() => `${tx(T.loading)}${loading.value ? ` · ${fmt(loading.value)} ${drug.value.doseUnit}` : ''}`)
const model = computed(() => ({ dose: p.dose, F: p.route === 'iv' ? 1 : p.F, vd: p.vd, thalf: p.thalf, tau: p.tau, route: p.route, loading: loading.value }))

const tEnd = computed(() => Math.min(336, Math.max(24, Math.ceil((5.5 * p.thalf + 2 * p.tau) / p.tau) * p.tau)))
const doseTimes = computed(() => Array.from({ length: Math.floor(tEnd.value / p.tau) + 1 }, (_, i) => i * p.tau).filter((v) => v < tEnd.value))
const curve = computed(() => {
  const n = doseTimes.value.length
  const N = 420
  return Array.from({ length: N + 1 }, (_, i) => {
    const tt = (i / N) * tEnd.value
    return [tt, concentration({ ...model.value, n }, tt) * scale.value]
  })
})

/** Steady state: simulate long enough (≥ 10 t½) and read the last interval. */
const steady = computed(() => {
  const s = steadyState(model.value)
  const n = Math.ceil((10 * p.thalf) / p.tau) + 2
  const t0 = (n - 1) * p.tau
  let peak = 0
  let trough = Infinity
  for (let i = 0; i <= 200; i++) {
    const c = concentration({ ...model.value, n }, t0 + (i / 200) * p.tau) * scale.value
    peak = Math.max(peak, c)
    trough = Math.min(trough, c)
  }
  return { ...s, peak, trough }
})

const yMax = computed(() => {
  const m = Math.max(...curve.value.map((c) => c[1]), steady.value.peak, ...(drug.value.band || [0]), ...(drug.value.refs || []).map((r) => r.v))
  return niceCeil(m * 1.12)
})
function niceCeil(v) {
  if (v <= 0) return 1
  const e = Math.pow(10, Math.floor(Math.log10(v)))
  const f = v / e
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e
}
const x = (tt) => PL + (tt / tEnd.value) * (W - PL - PR)
const y = (c) => H - PB - (Math.min(c, yMax.value) / yMax.value) * (H - PB - PT)
const path = computed(() => curve.value.map(([tt, c], i) => `${i ? 'L' : 'M'}${x(tt).toFixed(1)},${y(c).toFixed(1)}`).join(''))
const yTicks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax.value))
const xTicks = computed(() => {
  const days = tEnd.value > 72
  const step = days ? 24 * Math.max(1, Math.round(tEnd.value / 24 / 7)) : tEnd.value > 36 ? 12 : 6
  const out = []
  for (let v = 0; v <= tEnd.value + 1e-6; v += step) out.push(v)
  return out
})
const xLabel = (tt) => (tEnd.value > 72 ? `${locale.value === 'bg' ? 'д' : 'd'}${Math.round(tt / 24)}` : `${tt} h`)
function fmt(v) {
  if (!isFinite(v)) return '–'
  const a = Math.abs(v)
  const d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3
  return new Intl.NumberFormat(locale.value === 'bg' ? 'bg-BG' : 'en-GB', { maximumFractionDigits: d }).format(v)
}

// goals
function award(id) {
  const key = `pharma:goal:${id}`
  if (progress.topics.has(key)) return
  progress.markTopic(key)
  $q.notify({ message: tx(T.goalDone), caption: tx(GOALS.find((g) => g.id === id).text), icon: 'sym_r_check_circle', color: 'teal-8', timeout: 2600 })
}
watch(
  [steady, curve],
  () => {
    const d = drug.value.id
    const s = steady.value
    if (d === 'gentamicin' && s.peak >= 15 && s.trough < 1) award('gent')
    if (d === 'digoxin') {
      const day1 = curve.value.filter(([tt]) => tt >= 6 && tt <= 24)
      if (day1.length && day1.every(([, c]) => c >= 0.5 && c <= 2)) award('digoxin')
    }
    if (d === 'lithium' && p.thalf >= 35 && s.peak <= 1.0 && s.trough >= 0.4) award('lithium')
  },
  { deep: false }
)
</script>

<style lang="scss" scoped>
.pk {
  margin-bottom: 36px;
  padding: 22px;
  border-radius: var(--radius-l);
  border: 1px solid var(--line);
  background: var(--surface);
  &__intro p {
    margin-top: 8px;
  }
  &__drugs {
    display: flex;
    gap: 8px;
    margin: 16px 0;
  }
  &__body {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(260px, 1fr);
    gap: 24px;
    align-items: start;
  }
  &__plot {
    margin: 0;
    svg {
      width: 100%;
      height: auto;
      display: block;
      font: 500 11px var(--font-body);
    }
    figcaption {
      margin-top: 8px;
      max-width: 70ch;
    }
  }
  &__band {
    fill: color-mix(in srgb, var(--c) 16%, transparent);
  }
  &__bandlabel {
    fill: var(--c-ink, var(--c));
    font-weight: 600;
  }
  &__grid line {
    stroke: var(--line);
  }
  &__axis {
    text {
      fill: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    line {
      stroke: var(--line-strong);
    }
  }
  &__unit {
    fill: var(--muted);
  }
  &__ref {
    line {
      stroke: #ffd166;
      stroke-dasharray: 5 4;
    }
    text {
      fill: #e0b24a;
      font-weight: 600;
    }
  }
  &__doses line {
    stroke: var(--muted);
  }
  &__line {
    fill: none;
    stroke: var(--c);
    stroke-width: 2.25;
    stroke-linejoin: round;
  }
  &__ss {
    stroke: var(--muted);
    stroke-dasharray: 2 4;
  }
  &__sslabel {
    fill: var(--muted);
  }
  &__controls {
    display: grid;
    gap: 6px;
  }
  &__ghost {
    color: var(--ink);
    justify-self: start;
  }
  &__readout {
    margin-top: 18px;
  }
  &__goals {
    margin-top: 16px;
  }
}
@media (max-width: 900px) {
  .pk {
    padding: 16px;
    &__body {
      grid-template-columns: 1fr;
    }
  }
}
</style>
