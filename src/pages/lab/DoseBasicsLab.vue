<template>
  <LabShell :title="$t('lab.sims.basics.name')" icon="sym_r_function" :stars="stars" :max-stars="3">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <span class="hud-pill"><i class="dot ph" /> {{ tx(T.photon) }}</span>
        <span class="hud-pill"><i class="dot ia" /> {{ tx(T.kermaEvent) }}</span>
        <span class="hud-pill"><i class="dot el" /> {{ tx(T.electron) }}</span>
      </div>
      <canvas ref="kdCv" class="kd-cv" :aria-label="tx(T.plot)" />
    </template>

    <!-- ── kerma vs dose ── -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.kdTitle) }}</h2>
      <div class="seg q-mt-sm">
        <q-btn v-for="b in BEAMS" :key="b.id" dense no-caps unelevated :outline="beamId !== b.id" color="primary" :label="b.name" @click="beamId = b.id" />
        <q-btn dense flat no-caps :icon="running ? 'sym_r_pause' : 'sym_r_play_arrow'" :label="tx(running ? T.pause : T.play)" @click="running = !running" />
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.depth) }} <b>{{ z.toFixed(1) }} cm</b></span>
        <q-slider v-model="z" :min="0" :max="MAX_DEPTH" :step="0.1" color="amber-8" :aria-label="tx(T.depth)" />
      </div>
      <dl class="readout">
        <div><dt>Kcol(z)</dt><dd>{{ kerma(beam, z).toFixed(1) }}<small>%</small></dd></div>
        <div><dt>D(z)</dt><dd>{{ dose(beam, z).toFixed(1) }}<small>%</small></dd></div>
        <div :class="ratio < 0.98 ? 'warn' : ''"><dt>D / Kcol</dt><dd>{{ ratio.toFixed(3) }}</dd></div>
      </dl>
      <p class="t-small q-mt-sm q-mb-sm">{{ tx(regionText) }}</p>
      <q-btn unelevated no-caps color="amber-9" icon="sym_r_target" :label="tx(T.markDmax)" @click="checkDmax" />
    </section>

    <!-- ── chain ── -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.chainTitle) }}</h2>
      <div class="chain q-mt-sm">
        <template v-for="(id, i) in CHAIN" :key="id">
          <button type="button" class="chain__node" :class="{ on: open === id }" @click="openQ(id)">
            <b>{{ quantityById[id].symbol }}</b>
            <span>{{ tx(quantityById[id].name) }}</span>
          </button>
          <q-icon v-if="i < CHAIN.length - 1" name="sym_r_arrow_forward" class="chain__arrow" />
        </template>
      </div>
      <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(T.chainText) }}</p>
    </section>

    <!-- ── glossary of quantities ── -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.allTitle) }}</h2>
      <div class="seg q-my-sm">
        <q-chip v-for="g in GROUPS" :key="g.id" clickable dense :selected="group === g.id" :color="group === g.id ? 'primary' : undefined" :text-color="group === g.id ? 'white' : undefined" @click="group = group === g.id ? null : g.id">{{ tx(g.name) }}</q-chip>
      </div>
      <div class="qlist">
        <article v-for="q in shown" :id="`q-${q.id}`" :key="q.id" class="qcard" :class="{ open: open === q.id }">
          <button type="button" class="qcard__head" :aria-expanded="open === q.id" @click="open = open === q.id ? null : q.id">
            <b class="qcard__sym">{{ q.symbol }}</b>
            <span class="qcard__name">{{ tx(q.name) }}</span>
            <span class="qcard__unit">{{ q.unit }}</span>
          </button>
          <div v-if="open === q.id" class="qcard__body">
            <p>{{ tx(q.def) }}</p>
            <span class="formula">{{ q.formula }}</span>
            <p class="t-small t-muted q-mb-none">{{ tx(T.unit) }}: {{ q.unit }}<template v-if="tx(q.old) !== '—'"> · {{ tx(q.old) }}</template></p>
          </div>
        </article>
      </div>
    </section>

    <!-- ── converter ── -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.convTitle) }}</h2>
      <div class="conv q-mt-sm">
        <q-input v-model.number="convValue" type="number" dense outlined :label="tx(T.value)" class="conv__val" />
        <q-select v-model="convFrom" :options="unitOpts" emit-value map-options dense outlined :label="tx(T.from)" />
        <q-icon name="sym_r_arrow_forward" />
        <q-select v-model="convTo" :options="unitOptsTo" emit-value map-options dense outlined :label="tx(T.to)" />
      </div>
      <p class="conv__out">{{ convResult }}</p>
      <div class="challenge-box">
        <p class="t-small q-mb-sm"><q-icon name="sym_r_target" class="star-ic" /> {{ tx(uq.text) }}</p>
        <div class="seg">
          <q-btn v-for="o in uq.options" :key="o" no-caps unelevated dense :color="uAns == null ? 'dark' : o === uq.answer ? 'positive' : o === uAns ? 'negative' : 'dark'" :label="o" :disable="uAns != null" @click="answerUnits(o)" />
        </div>
        <div class="row items-center justify-between q-mt-xs">
          <span class="t-small t-muted">{{ uScore }}/3</span>
          <q-btn v-if="uAns != null" flat dense no-caps icon="sym_r_restart_alt" :label="tx(T.next)" @click="newUnitQ" />
        </div>
      </div>
    </section>

    <!-- ── weighting factors + effective dose ── -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.wrTitle) }}</h2>
      <table class="wtab q-mt-sm">
        <tbody>
          <tr v-for="r in WR" :key="r.id"><td>{{ tx(r.name) }}</td><td>{{ r.w }}</td></tr>
        </tbody>
      </table>
      <h2 class="t-h3 q-mt-md">{{ tx(T.effTitle) }}</h2>
      <p class="t-small t-muted q-mt-xs">{{ tx(T.effText) }}</p>
      <div class="organs">
        <div v-for="o in organs" :key="o.id" class="organ">
          <span class="organ__name">{{ tx(o.name) }} <small>w_T = {{ o.w }}</small></span>
          <q-slider v-model="organDose[o.id]" :min="0" :max="30" :step="0.5" dense color="primary" :aria-label="tx(o.name)" />
          <b class="organ__val">{{ organDose[o.id] }} mSv</b>
        </div>
      </div>
      <p class="eff-out">E = Σ w<sub>T</sub>·H<sub>T</sub> = <b>{{ effective.toFixed(2) }} mSv</b></p>
      <div class="challenge-box">
        <p class="t-small q-mb-sm"><q-icon name="sym_r_target" class="star-ic" /> {{ tx(eq.text) }}</p>
        <div class="seg">
          <q-btn v-for="o in eq.options" :key="o" no-caps unelevated dense :color="eAns == null ? 'dark' : o === eq.answer ? 'positive' : o === eAns ? 'negative' : 'dark'" :label="`${o} mSv`" :disable="eAns != null" @click="answerEff(o)" />
        </div>
        <q-btn v-if="eAns != null" flat dense no-caps class="q-mt-xs" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newEffQ" />
      </div>
    </section>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.goals) }}</h2>
      <ul class="goals q-mt-sm">
        <li v-for="g in goals" :key="g.id" :class="{ done: has(g.id) }"><q-icon name="sym_r_star" size="20px" /><span>{{ tx(g.label) }}</span></li>
      </ul>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab } from 'src/composables/useLab'
import { BEAMS, MAX_DEPTH, kerma, dose, beta, simulate } from 'src/lab/kerma'
import { GROUPS, QUANTITIES, quantityById, CHAIN, WR, WT, R_TO_CKG, AIRKERMA_PER_R, CI_TO_BQ } from 'src/data/dosimetry'
import { createKermaScene } from 'src/three/lab/kermaScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'DoseBasicsLab' })
const { stars, has, award, run, feedback, tx } = useLab('basics')

const T = {
  photon: t('фотон', 'photon'),
  kermaEvent: t('взаимодействие (керма)', 'interaction (kerma)'),
  electron: t('вторичен електрон (доза)', 'secondary electron (dose)'),
  plot: t('Керма и доза по дълбочина', 'Kerma and dose with depth'),
  kdTitle: t('Керма срещу погълната доза', 'Kerma versus absorbed dose'),
  play: t('Пусни', 'Play'),
  pause: t('Пауза', 'Pause'),
  depth: t('Дълбочина на сондата z', 'Probe depth z'),
  markDmax: t('Тук е dmax (CPE)', 'This is dmax (CPE)'),
  chainTitle: t('Веригата на дозиметрията', 'The dosimetry chain'),
  chainText: t('От източника до риска: активността създава поле (флуенс), полето предава енергия (керма), енергията се поглъща (доза), а тегловните фактори превръщат дозата в риск (H_T, E). Кликни върху величина.', 'From source to risk: activity creates a field (fluence), the field transfers energy (kerma), the energy is absorbed (dose), and weighting factors turn dose into risk (H_T, E). Click a quantity.'),
  allTitle: t('Всички величини', 'All quantities'),
  unit: t('Единица', 'Unit'),
  convTitle: t('Преобразуване на единици', 'Unit converter'),
  value: t('Стойност', 'Value'),
  from: t('От', 'From'),
  to: t('В', 'To'),
  next: t('Друг въпрос', 'Another question'),
  wrTitle: t('Тегловни фактори на лъчението w_R (ICRP 103)', 'Radiation weighting factors w_R (ICRP 103)'),
  effTitle: t('Калкулатор на ефективната доза', 'Effective dose calculator'),
  effText: t('Задай еквивалентните дози в органите (фотони: H_T = D_T). Ефективната доза е сумата, претеглена с w_T.', 'Set organ equivalent doses (photons: H_T = D_T). Effective dose is the w_T-weighted sum.'),
  goals: t('Цели', 'Goals')
}
const goals = [
  { id: 'cpe', label: t('Намери дълбочината, на която се постига равновесие на заредените частици (dmax)', 'Find the depth where charged-particle equilibrium is reached (dmax)') },
  { id: 'units', label: t('Преобразувай правилно 3 единици (R, Gy, rad, rem, Ci…)', 'Convert 3 units correctly (R, Gy, rad, rem, Ci…)') },
  { id: 'effective', label: t('Изчисли ефективна доза от дозите в органите', 'Calculate an effective dose from organ doses') }
]

// ── kerma vs dose ──
const host = ref(null)
const kdCv = ref(null)
let sim = null
const beamId = ref('mv6')
const beam = computed(() => BEAMS.find((b) => b.id === beamId.value))
const z = ref(0.5)
const running = ref(true)
const ratio = computed(() => (kerma(beam.value, z.value) ? dose(beam.value, z.value) / kerma(beam.value, z.value) : 0))
const regionText = computed(() => {
  if (z.value < beam.value.R * 0.97)
    return t(`Зона на натрупване: електроните, родени по-плитко, още не са оставили енергията си. D < Kcol. Кожата е защитена.`, 'Build-up region: electrons set in motion upstream have not yet deposited their energy, D < Kcol – this is what spares the skin.')
  if (z.value <= beam.value.R * 1.05) return t('Тук се постига равновесие на заредените частици: D ≈ Kcol и дозата е максимална (dmax).', 'Charged-particle equilibrium is reached here: D ≈ Kcol and the dose peaks (dmax).')
  return t(`Преходно равновесие: D = β·Kcol, β = ${beta(beam.value).toFixed(3)}. Електроните носят енергия от по-плитки слоеве, където кермата е по-висока.`, `Transient equilibrium: D = β·Kcol, β = ${beta(beam.value).toFixed(3)} – electrons carry energy from shallower layers where kerma was higher.`)
})
let ran = false
function checkDmax() {
  const ok = Math.abs(z.value - beam.value.R) <= 0.15 + 0.08 * beam.value.R
  if (ok) award('cpe', t(`dmax = ${beam.value.R} cm за ${beam.value.name}: тук се постига CPE.`, `dmax = ${beam.value.R} cm for ${beam.value.name}: CPE is reached here.`)) || feedback(true, t('Точно – това е dmax.', 'Exactly – this is dmax.'))
  else feedback(false, t('Не е тук. Търси максимума на кривата на дозата (синята).', 'Not here – look for the peak of the dose curve (blue).'))
  if (!ran) {
    ran = true
    run()
  }
}

let mc = null
function resetMc() {
  mc = { K: new Float64Array(40), D: new Float64Array(40) }
}
resetMc()
let raf = 0
let lastMc = 0
function loop(now) {
  raf = requestAnimationFrame(loop)
  if (running.value && now - lastMc > 120) {
    lastMc = now
    const r = simulate(beam.value, 400)
    for (let i = 0; i < 40; i++) {
      mc.K[i] += r.K[i]
      mc.D[i] += r.D[i]
    }
  }
  draw()
}
function draw() {
  const cv = kdCv.value
  if (!cv) return
  const W = cv.clientWidth
  const H = cv.clientHeight
  if (!W) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (cv.width !== Math.round(W * dpr)) {
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
  }
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  g.fillStyle = 'rgba(4,17,15,0.86)'
  g.fillRect(0, 0, W, H)
  const L = 34
  const B = 18
  const pw = W - L - 10
  const ph = H - B - 10
  const X = (zz) => L + (zz / MAX_DEPTH) * pw
  const Y = (v) => 8 + ph - (v / 115) * ph
  g.strokeStyle = 'rgba(126,220,204,0.15)'
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.font = '10px Onest Variable, sans-serif'
  for (let d = 0; d <= MAX_DEPTH; d += 2) {
    g.beginPath()
    g.moveTo(X(d), 8)
    g.lineTo(X(d), 8 + ph)
    g.stroke()
    g.textAlign = 'center'
    g.fillText(`${d}`, X(d), H - 5)
  }
  for (let v = 0; v <= 100; v += 50) {
    g.textAlign = 'right'
    g.fillText(`${v}`, L - 4, Y(v) + 3)
  }
  // MC histograms (scaled so the kerma histogram matches the theory)
  let sk = 0
  let st = 0
  for (let i = 0; i < 40; i++) {
    sk += mc.K[i]
    st += kerma(beam.value, (i + 0.5) * 0.25)
  }
  const scale = sk ? st / sk : 0
  const bw = pw / 40
  for (let i = 0; i < 40; i++) {
    const k = mc.K[i] * scale
    const d = mc.D[i] * scale
    g.fillStyle = 'rgba(255,209,102,0.22)'
    g.fillRect(X(i * 0.25) + 1, Y(k), bw - 2, Y(0) - Y(k))
    g.fillStyle = 'rgba(94,200,255,0.28)'
    g.fillRect(X(i * 0.25) + 2, Y(d), bw - 4, Y(0) - Y(d))
  }
  // theory
  const curve = (fn, color) => {
    g.beginPath()
    for (let i = 0; i <= 200; i++) {
      const zz = (i / 200) * MAX_DEPTH
      const yy = Y(fn(beam.value, zz))
      i ? g.lineTo(X(zz), yy) : g.moveTo(X(zz), yy)
    }
    g.strokeStyle = color
    g.lineWidth = 2.2
    g.stroke()
  }
  curve(kerma, '#ffd166')
  curve(dose, '#5ec8ff')
  // probe
  g.strokeStyle = 'rgba(255,209,102,0.7)'
  g.setLineDash([4, 4])
  g.beginPath()
  g.moveTo(X(z.value), 8)
  g.lineTo(X(z.value), 8 + ph)
  g.stroke()
  g.setLineDash([])
  g.font = '600 11px Onest Variable, sans-serif'
  g.textAlign = 'left'
  g.fillStyle = '#ffd166'
  g.fillText('Kcol', L + 6, 18)
  g.fillStyle = '#5ec8ff'
  g.fillText('D', L + 42, 18)
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.textAlign = 'right'
  g.fillText('z, cm', W - 8, 18)
}

watch(beamId, () => {
  sim?.setBeam(beam.value)
  resetMc()
})
watch(z, (v) => sim?.setProbe(v))
watch(running, (v) => sim?.setRunning(v))

// ── glossary ──
const group = ref(null)
const open = ref(null)
const shown = computed(() => (group.value ? QUANTITIES.filter((q) => q.group === group.value) : QUANTITIES))
async function openQ(id) {
  group.value = null
  open.value = id
  await nextTick()
  document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

// ── converter ──
const UNITS = {
  R: { cat: 'X', f: R_TO_CKG, label: 'R' },
  mR: { cat: 'X', f: R_TO_CKG / 1000, label: 'mR' },
  'C/kg': { cat: 'X', f: 1, label: 'C/kg' },
  'mGy(air)': { cat: 'X', f: 1 / (1000 * 33.97), label: t('mGy въздушна керма', 'mGy air kerma') },
  Gy: { cat: 'D', f: 1, label: 'Gy' },
  cGy: { cat: 'D', f: 0.01, label: 'cGy' },
  mGy: { cat: 'D', f: 0.001, label: 'mGy' },
  rad: { cat: 'D', f: 0.01, label: 'rad' },
  Sv: { cat: 'H', f: 1, label: 'Sv' },
  mSv: { cat: 'H', f: 0.001, label: 'mSv' },
  rem: { cat: 'H', f: 0.01, label: 'rem' },
  mrem: { cat: 'H', f: 1e-5, label: 'mrem' },
  Bq: { cat: 'A', f: 1, label: 'Bq' },
  MBq: { cat: 'A', f: 1e6, label: 'MBq' },
  GBq: { cat: 'A', f: 1e9, label: 'GBq' },
  Ci: { cat: 'A', f: CI_TO_BQ, label: 'Ci' },
  mCi: { cat: 'A', f: CI_TO_BQ / 1000, label: 'mCi' }
}
const convValue = ref(1)
const convFrom = ref('R')
const convTo = ref('mGy(air)')
const unitOpts = computed(() => Object.entries(UNITS).map(([k, u]) => ({ value: k, label: tx(u.label) })))
const unitOptsTo = computed(() => unitOpts.value.filter((o) => UNITS[o.value].cat === UNITS[convFrom.value].cat))
watch(convFrom, (f) => {
  if (UNITS[convTo.value].cat !== UNITS[f].cat) convTo.value = unitOptsTo.value.find((o) => o.value !== f)?.value
})
const fmt = (v) => {
  if (!isFinite(v)) return '—'
  const a = Math.abs(v)
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) return v.toExponential(3).replace('e', '·10^').replace('+', '')
  return Number(v.toPrecision(4)).toString()
}
const convResult = computed(() => {
  const from = UNITS[convFrom.value]
  const to = UNITS[convTo.value]
  if (!to) return ''
  return `${convValue.value} ${tx(from.label)} = ${fmt((convValue.value * from.f) / to.f)} ${tx(to.label)}`
})

// unit challenge
const uq = ref({ text: '', options: [], answer: '' })
const uAns = ref(null)
const uScore = ref(0)
const pick = (a) => a[Math.floor(Math.random() * a.length)]
function shuffle(a) {
  return [...a].sort(() => Math.random() - 0.5)
}
function newUnitQ() {
  const kind = pick(['R', 'Rair', 'rad', 'rem', 'Ci', 'alpha'])
  let q
  if (kind === 'R') {
    const n = pick([2, 5, 10, 50])
    const a = (n * 2.58e-4 * 1000).toFixed(2)
    q = { text: t(`${n} R = ? mC/kg`, `${n} R = ? mC/kg`), answer: a, wrong: [(n * 2.58e-4 * 100).toFixed(2), (n * 2.58).toFixed(1), (n / 2.58).toFixed(2)] }
  } else if (kind === 'Rair') {
    const n = pick([1, 2, 10])
    const a = (n * AIRKERMA_PER_R * 1000).toFixed(2)
    q = { text: t(`Експозиция ${n} R. Каква е въздушната керма (mGy)? (W/e = 33,97 J/C)`, `An exposure of ${n} R. What is the air kerma (mGy)? (W/e = 33.97 J/C)`), answer: a, wrong: [(n * 10).toFixed(2), (n * 2.58).toFixed(2), (n * 0.876).toFixed(3)] }
  } else if (kind === 'rad') {
    const n = pick([50, 200, 500])
    q = { text: t(`${n} rad = ? Gy`, `${n} rad = ? Gy`), answer: String(n / 100), wrong: [String(n / 10), String(n / 1000), String(n * 100)] }
  } else if (kind === 'rem') {
    const n = pick([0.5, 2, 5])
    q = { text: t(`${n} rem = ? mSv`, `${n} rem = ? mSv`), answer: String(n * 10), wrong: [String(n * 100), String(n), String(n / 10)] }
  } else if (kind === 'Ci') {
    const n = pick([1, 10, 100])
    q = { text: t(`${n} mCi = ? MBq`, `${n} mCi = ? MBq`), answer: String(n * 37), wrong: [String(n * 3.7), String(n * 370), String(n * 0.037)] }
  } else {
    const n = pick([0.5, 1, 2])
    q = { text: t(`Белият дроб е получил ${n} mGy от α частици (радон). Каква е еквивалентната доза?`, `The lung received ${n} mGy from α particles (radon). What is the equivalent dose?`), answer: `${n * 20} mSv`, wrong: [`${n} mSv`, `${n * 2} mSv`, `${n * 10} mSv`] }
  }
  uq.value = { text: q.text, answer: q.answer, options: shuffle([q.answer, ...new Set(q.wrong.filter((w) => w !== q.answer))]).slice(0, 4) }
  if (!uq.value.options.includes(q.answer)) uq.value.options[0] = q.answer
  uAns.value = null
}
function answerUnits(o) {
  uAns.value = o
  const ok = o === uq.value.answer
  feedback(ok, ok ? t('Вярно.', 'Correct.') : t(`Не – верният отговор е ${uq.value.answer}.`, `No – the right answer is ${uq.value.answer}.`))
  if (ok && ++uScore.value >= 3) award('units', t('Владееш старите и новите единици!', 'You master old and SI units!'))
}

// effective dose
const ORGAN_IDS = ['lung', 'breast', 'stomach', 'marrow', 'colon', 'oesophagus', 'thyroid', 'liver', 'gonads', 'skin']
const organs = WT.filter((o) => ORGAN_IDS.includes(o.id))
const organDose = reactive(Object.fromEntries(organs.map((o) => [o.id, 0])))
Object.assign(organDose, { lung: 15, breast: 13, oesophagus: 11, marrow: 4, thyroid: 3, stomach: 2 })
const effective = computed(() => organs.reduce((s, o) => s + o.w * organDose[o.id], 0))
const eq = ref({ text: '', options: [], answer: 0 })
const eAns = ref(null)
const SCENARIOS = [
  { name: t('КТ на гръдния кош', 'Chest CT'), organs: { lung: [12, 18], breast: [10, 16], oesophagus: [9, 14], marrow: [3, 6], thyroid: [2, 5] } },
  { name: t('КТ на корема', 'Abdominal CT'), organs: { stomach: [10, 16], colon: [9, 15], liver: [10, 16], marrow: [3, 6], gonads: [1, 8] } },
  { name: t('Сцинтиграфия на щитовидната жлеза', 'Thyroid scan'), organs: { thyroid: [20, 40], stomach: [1, 3], marrow: [0.5, 1.5] } }
]
function newEffQ() {
  const sc = pick(SCENARIOS)
  const doses = Object.fromEntries(Object.entries(sc.organs).map(([k, [a, b]]) => [k, Math.round(a + Math.random() * (b - a))]))
  const E = Object.entries(doses).reduce((s, [k, d]) => s + WT.find((w) => w.id === k).w * d, 0)
  const answer = Math.round(E * 100) / 100
  const sum = Object.values(doses).reduce((a, b) => a + b, 0)
  const opts = new Set([answer, Math.round(sum * 100) / 100, Math.round((sum / Object.keys(doses).length) * 100) / 100, Math.round(answer * 10 * 100) / 100])
  while (opts.size < 4) opts.add(Math.round(answer * (1.5 + Math.random()) * 100) / 100)
  const list = Object.entries(doses)
    .map(([k, d]) => `${tx(WT.find((w) => w.id === k).name)} ${d} mSv`)
    .join(', ')
  eq.value = {
    text: t(`${tx(sc.name)}: ${list}. Останалите органи – пренебрежимо. Колко е E?`, `${tx(sc.name)}: ${list}. Other organs negligible. What is E?`),
    options: shuffle([...opts]),
    answer
  }
  eAns.value = null
}
function answerEff(o) {
  eAns.value = o
  const ok = o === eq.value.answer
  feedback(ok, ok ? t('Вярно: E = Σ w_T·H_T.', 'Correct: E = Σ w_T·H_T.') : t('Умножи всяка доза по w_T на органа и събери.', 'Multiply each dose by the organ’s w_T and add them up.'))
  if (ok) award('effective', t('Ефективната доза – изчислена!', 'Effective dose – calculated!'))
}
newUnitQ()
newEffQ()

onMounted(() => {
  sim = createKermaScene(host.value)
  sim.setBeam(beam.value)
  sim.setProbe(z.value)
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  sim?.dispose()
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
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.hud-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(4, 17, 15, 0.85);
  border: 1px solid #12302a;
  color: #cfe9e4;
  font: 600 0.8125rem/1.2 var(--font-body);
  .dot {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    margin-right: 6px;
    &.ph {
      background: #ffd166;
    }
    &.ia {
      background: #fff2c6;
      box-shadow: 0 0 6px #ffd166;
    }
    &.el {
      background: #5ef0ff;
    }
  }
}
.kd-cv {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  width: calc(100% - 24px);
  height: 150px;
  border-radius: 10px;
  border: 1px solid #12302a;
}
.chain {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  &__node {
    display: grid;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--bg-2);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
    b {
      font: 600 1rem/1 var(--font-display);
      color: var(--accent);
    }
    span {
      font-size: 0.75rem;
      color: var(--muted);
      max-width: 110px;
      line-height: 1.25;
    }
    &.on,
    &:hover,
    &:focus-visible {
      border-color: var(--accent);
    }
  }
  &__arrow {
    color: var(--muted);
  }
}
.qlist {
  display: grid;
  gap: 6px;
}
.qcard {
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
  &.open {
    border-color: var(--accent);
  }
  &__head {
    width: 100%;
    display: grid;
    grid-template-columns: minmax(64px, auto) 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: transparent;
    border: 0;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  &__sym {
    font: 600 0.95rem/1.2 var(--font-display);
    color: var(--accent);
  }
  &__name {
    font-weight: 600;
    line-height: 1.3;
  }
  &__unit {
    font-size: 0.75rem;
    color: var(--muted);
    white-space: nowrap;
  }
  &__body {
    padding: 0 12px 12px;
    font-size: 0.9375rem;
    line-height: 1.55;
    p {
      margin: 0 0 6px;
    }
  }
}
.conv {
  display: grid;
  grid-template-columns: 90px 1fr auto 1fr;
  gap: 8px;
  align-items: center;
}
.conv__out {
  margin: 10px 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: #04110f;
  color: #3ddc84;
  font: 600 1.05rem/1.3 var(--font-body);
  font-variant-numeric: tabular-nums;
}
.challenge-box {
  margin-top: 8px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, #ffd166 40%, var(--line));
}
.star-ic {
  color: #ffd166;
}
.wtab {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  td {
    padding: 5px 4px;
    border-bottom: 1px solid var(--line);
  }
  td:last-child {
    text-align: right;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
}
.organs {
  display: grid;
  gap: 2px;
}
.organ {
  display: grid;
  grid-template-columns: 1.2fr 1fr 70px;
  align-items: center;
  gap: 8px;
  &__name {
    font-size: 0.8125rem;
    small {
      color: var(--muted);
      margin-left: 4px;
    }
  }
  &__val {
    font-size: 0.8125rem;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
}
.eff-out {
  margin: 10px 0 0;
  font-size: 1rem;
  b {
    color: var(--accent);
    font-size: 1.2rem;
  }
}
@media (max-width: 600px) {
  .conv {
    grid-template-columns: 1fr 1fr;
    .q-icon {
      display: none;
    }
  }
}
</style>
