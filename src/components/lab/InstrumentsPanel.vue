<template>
  <div class="inst">
    <!-- detector picker -->
    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.pick) }}</h2>
      <div v-for="g in DETECTOR_GROUPS" :key="g.id" class="dgroup">
        <span class="dgroup__name t-small t-muted">{{ tx(g.name) }}</span>
        <div class="seg">
          <q-btn v-for="d in DETECTORS.filter((x) => x.group === g.id)" :key="d.id" dense no-caps unelevated :outline="sel !== d.id" color="primary" :label="short(d)" @click="sel = d.id" />
        </div>
      </div>
    </section>

    <section class="lab-card dcard">
      <h2 class="t-h3">{{ tx(det.name) }}</h2>
      <p>{{ tx(det.principle) }}</p>
      <dl class="dcard__facts">
        <div><dt>{{ tx(T.use) }}</dt><dd>{{ tx(det.use) }}</dd></div>
        <div><dt>+</dt><dd>{{ tx(det.pros) }}</dd></div>
        <div><dt>−</dt><dd>{{ tx(det.cons) }}</dd></div>
      </dl>
    </section>

    <!-- gas-filled: voltage regions -->
    <template v-if="det.model === 'gas'">
      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.gasTitle) }}</h2>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.voltage) }} <b>{{ voltage }} V</b></span>
          <q-slider v-model="voltage" :min="0" :max="1600" :step="10" :color="'primary'" :aria-label="tx(T.voltage)" />
        </div>
        <p class="region" :style="{ '--rc': region.color }"><b>{{ tx(region.name) }}</b> – {{ tx(region.text) }}</p>
        <div class="row q-gutter-sm">
          <q-btn unelevated no-caps color="negative" label="α" @click="fire('alpha')" />
          <q-btn unelevated no-caps color="info" label="β" @click="fire('beta')" />
        </div>
        <canvas ref="curveCv" class="curve-cv" :aria-label="tx(T.curve)" />
        <p class="t-small t-muted q-mb-none">{{ tx(T.curveNote) }}</p>
        <div class="challenge-box">
          <p class="t-small q-mb-sm"><q-icon name="sym_r_target" class="star-ic" /> {{ tx(T.regionTask) }} <b>{{ tx(regionTarget.name) }}</b> · {{ regionScore }}/3</p>
          <q-btn unelevated no-caps dense color="amber-9" :label="tx(T.check)" @click="checkRegion" />
        </div>
      </section>

      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.deadTitle) }}</h2>
        <p class="t-small">{{ tx(T.deadText) }}</p>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.trueRate) }} <b>{{ nTrue.toLocaleString() }} cps</b></span>
          <q-slider v-model="nTrue" :min="100" :max="30000" :step="100" color="primary" :aria-label="tx(T.trueRate)" />
        </div>
        <dl class="readout">
          <div><dt>n</dt><dd>{{ nTrue.toLocaleString() }}<small>cps</small></dd></div>
          <div :class="loss > 20 ? 'bad' : loss > 5 ? 'warn' : ''"><dt>m = n/(1+nτ)</dt><dd>{{ Math.round(measuredRate(nTrue, GM_TAU)).toLocaleString() }}<small>cps</small></dd></div>
          <div><dt>{{ tx(T.lost) }}</dt><dd>{{ loss.toFixed(1) }}<small>%</small></dd></div>
        </dl>
        <div class="challenge-box">
          <p class="t-small q-mb-sm"><q-icon name="sym_r_target" class="star-ic" /> {{ tx(dq.text) }}</p>
          <div class="seg">
            <q-btn v-for="o in dq.options" :key="o" dense no-caps unelevated :color="dAns == null ? 'dark' : o === dq.answer ? 'positive' : o === dAns ? 'negative' : 'dark'" :label="`${o} cps`" :disable="dAns != null" @click="answerDead(o)" />
          </div>
          <q-btn v-if="dAns != null" flat dense no-caps class="q-mt-xs" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newDeadQ" />
        </div>
      </section>
    </template>

    <!-- spectra: scintillators and semiconductors -->
    <section v-if="hasSpectrum" class="lab-card">
      <h2 class="t-h3">{{ tx(T.specTitle) }}</h2>
      <q-btn unelevated no-caps dense color="primary" icon="sym_r_bolt" :label="tx(T.detect)" class="q-my-sm" @click="fire()" />
      <canvas ref="specCv" class="curve-cv" :aria-label="tx(T.specTitle)" />
      <p class="t-small t-muted q-mb-none">{{ tx(T.specNote) }} FWHM ≈ {{ (RESOLUTION[sel] * 100).toFixed(RESOLUTION[sel] < 0.01 ? 1 : 0) }} %</p>
    </section>

    <!-- TLD / OSL -->
    <section v-if="det.model === 'tld'" class="lab-card">
      <h2 class="t-h3">{{ tx(T.glowTitle) }}</h2>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.dose) }} <b>{{ tldDose.toFixed(1) }} mGy</b></span>
        <q-slider v-model="tldDose" :min="0.1" :max="10" :step="0.1" color="primary" :aria-label="tx(T.dose)" />
      </div>
      <q-btn unelevated no-caps dense color="primary" icon="sym_r_local_fire_department" :label="tx(T.read)" class="q-my-sm" @click="fire()" />
      <canvas ref="glowCv" class="curve-cv" :aria-label="tx(T.glowTitle)" />
      <p class="t-small t-muted q-mb-none">{{ tx(T.glowNote) }}</p>
    </section>

    <!-- film -->
    <section v-if="det.model === 'film'" class="lab-card">
      <h2 class="t-h3">{{ tx(T.filmTitle) }}</h2>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.dose) }} <b>{{ filmDose.toFixed(1) }} Gy</b></span>
        <q-slider v-model="filmDose" :min="0" :max="20" :step="0.1" color="primary" :aria-label="tx(T.dose)" />
      </div>
      <dl class="readout"><div><dt>netOD</dt><dd>{{ netOD(filmDose).toFixed(3) }}</dd></div></dl>
      <canvas ref="filmCv" class="curve-cv" :aria-label="tx(T.filmTitle)" />
    </section>

    <!-- calorimeter / Fricke -->
    <section v-if="det.model === 'calo'" class="lab-card">
      <h2 class="t-h3">{{ tx(T.caloTitle) }}</h2>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.dose) }} <b>{{ caloDose }} Gy</b></span>
        <q-slider v-model="caloDose" :min="0.5" :max="10" :step="0.5" color="primary" :aria-label="tx(T.dose)" />
      </div>
      <q-btn unelevated no-caps dense color="primary" icon="sym_r_bolt" :label="tx(T.irradiate)" class="q-my-sm" @click="fire()" />
      <dl class="readout">
        <div><dt>ΔT = D/c</dt><dd>{{ (deltaT(caloDose) * 1000).toFixed(3) }}<small>mK</small></dd></div>
        <div><dt>Fe³⁺ (G ≈ 1,6 µmol/J)</dt><dd>{{ (caloDose * 1.6).toFixed(1) }}<small>µmol/kg</small></dd></div>
      </dl>
      <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(T.caloNote) }}</p>
    </section>

    <!-- matching challenge -->
    <section class="lab-card challenge">
      <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.matchTitle) }}</h2>
      <p class="t-small">{{ tx(mq.task.q) }}</p>
      <div class="seg">
        <q-btn v-for="o in mq.options" :key="o" dense no-caps unelevated :color="mAns == null ? 'dark' : o === mq.task.a ? 'positive' : o === mAns ? 'negative' : 'dark'" :label="tx(detectorById[o].name)" :disable="mAns != null" class="match-btn" @click="answerMatch(o)" />
      </div>
      <div class="row items-center justify-between q-mt-xs">
        <span class="t-small t-muted">{{ matchScore }}/3</span>
        <q-btn v-if="mAns != null" flat dense no-caps icon="sym_r_restart_alt" :label="tx(T.next)" @click="newMatch" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useLab, jet } from 'src/composables/useLab'
import { DETECTORS, DETECTOR_GROUPS, DETECTOR_TASKS, detectorById } from 'src/data/dosimetry'
import { REGIONS, regionAt, collected, PRIMARY, measuredRate, trueRate, GM_TAU, spectrum, glowCurve, netOD, deltaT, RESOLUTION } from 'src/lab/detectors'
import { t } from 'src/data/helpers'

const props = defineProps({ scene: { type: Object, default: null } })
const emit = defineEmits(['pulse-label'])
const { award, run, feedback, tx } = useLab('radiation')

const T = {
  pick: t('Избери уред', 'Choose an instrument'),
  use: t('Приложение', 'Use'),
  gasTitle: t('Газонапълнен детектор: напрежение и режими', 'Gas-filled detector: voltage and regions'),
  voltage: t('Напрежение анод–катод', 'Anode–cathode voltage'),
  curve: t('Амплитуда на импулса спрямо напрежението', 'Pulse height versus voltage'),
  curveNote: t('Логаритмична скала. Червено – α (≈ 10⁵ йонни двойки), синьо – β (≈ 10² йонни двойки). В областта на Гайгер–Мюлер двете криви се сливат.', 'Log scale. Red – α (≈ 10⁵ ion pairs), blue – β (≈ 10² ion pairs). In the Geiger–Müller region the two curves merge.'),
  regionTask: t('Настрой напрежението за режим:', 'Set the voltage for:'),
  check: t('Провери', 'Check'),
  deadTitle: t('Мъртво време на Гайгер–Мюлеровия брояч', 'Dead time of a Geiger–Müller counter'),
  deadText: t('След всеки разряд броячът е „сляп“ около τ = 100 µs. При висока скорост на броене част от частиците се губят. Неспиращ (non-paralysable) модел: m = n/(1 + nτ), откъдето n = m/(1 − mτ).', 'After each discharge the counter is “blind” for about τ = 100 µs, so at high rates some particles are lost. Non-paralysable model: m = n/(1 + nτ), hence n = m/(1 − mτ).'),
  trueRate: t('Истинска скорост n', 'True rate n'),
  lost: t('Загубени', 'Lost'),
  specTitle: t('Енергиен спектър на Cs-137 (662 keV)', 'Cs-137 energy spectrum (662 keV)'),
  detect: t('Регистрирай γ квант', 'Detect a γ photon'),
  specNote: t('Фотопик (пълно поглъщане), Комптънов ръб ≈ 478 keV, пик на обратното разсейване ≈ 184 keV, K-рентгеново лъчение на Ba ≈ 32 keV. Колкото по-тесен е фотопикът, толкова по-добре се различават близки линии.', 'Photopeak (full absorption), Compton edge ≈ 478 keV, backscatter peak ≈ 184 keV, Ba K X-rays ≈ 32 keV. The narrower the photopeak, the better close lines are separated.'),
  glowTitle: t('Крива на термолуминесценцията (LiF:Mg,Ti)', 'Glow curve (LiF:Mg,Ti)'),
  dose: t('Доза', 'Dose'),
  read: t('Нагрей и отчети', 'Heat and read'),
  glowNote: t('Пик 5 (≈ 210 °C) е стабилният дозиметричен пик. Площта под кривата е пропорционална на дозата. Ниските пикове затихват за няколко дни, затова се изчистват с предварително загряване.', 'Peak 5 (≈ 210 °C) is the stable dosimetric peak; the area under the curve is proportional to dose. The low peaks fade within days, so they are removed by pre-heating.'),
  filmTitle: t('Радиохромен филм: калибровъчна крива', 'Radiochromic film: calibration curve'),
  caloTitle: t('Калориметрия и химична дозиметрия', 'Calorimetry and chemical dosimetry'),
  irradiate: t('Облъчи', 'Irradiate'),
  caloNote: t('Специфичният топлинен капацитет на водата е 4186 J/(kg·K), затова 1 Gy я загрява само с 0,24 mK. Нужни са термистори с разделителна способност от µK.', 'Water’s specific heat is 4186 J/(kg·K), so 1 Gy warms it by only 0.24 mK – thermistors with µK resolution are needed.'),
  matchTitle: t('Кой уред ще избереш?', 'Which instrument would you pick?'),
  next: t('Друг', 'Another')
}

const sel = ref('farmer')
const det = computed(() => detectorById[sel.value])
const short = (d) => tx(d.name).replace(/\s*\(.*\)$/, '')
const hasSpectrum = computed(() => ['nai', 'plastic', 'hpge', 'diode', 'diamond', 'epd'].includes(sel.value))
watch(sel, async () => {
  props.scene?.show(det.value.model)
  await nextTick()
  drawAll()
})

// ── gas detector ──
const voltage = ref(300)
const region = computed(() => regionAt(voltage.value))
const curveCv = ref(null)
watch(voltage, (v) => {
  props.scene?.setVoltage(v)
  drawCurve()
})
const pulses = ref(0)
let ran = false
function fire(kind) {
  props.scene?.fire(kind)
  if (!ran) {
    ran = true
    run()
  }
}
const regionTarget = ref(REGIONS[1])
const regionScore = ref(0)
function nextRegionTarget() {
  const pool = REGIONS.filter((r) => ['ion', 'prop', 'gm'].includes(r.id) && r !== regionTarget.value)
  regionTarget.value = pool[Math.floor(Math.random() * pool.length)]
}
function checkRegion() {
  const ok = region.value.id === regionTarget.value.id
  feedback(ok, ok ? t('Точно така!', 'Exactly!') : t(`Сега си в „${tx(region.value.name)}“.`, `You are in “${tx(region.value.name)}”.`))
  if (ok) {
    if (++regionScore.value >= 3) award('regions', t('Познаваш режимите на газовите детектори!', 'You know the regions of gas-filled detectors!'))
    nextRegionTarget()
  }
}
nextRegionTarget()

function setupCanvas(cv, h = 170) {
  if (!cv) return null
  const W = cv.clientWidth || 320
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = W * dpr
  cv.height = h * dpr
  cv.style.height = h + 'px'
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, h)
  g.fillStyle = '#04110f'
  g.fillRect(0, 0, W, h)
  return { g, W, H: h }
}
function axes(c, xLabel, yLabel) {
  const { g, W, H } = c
  g.strokeStyle = 'rgba(126,220,204,0.25)'
  g.beginPath()
  g.moveTo(36, 8)
  g.lineTo(36, H - 20)
  g.lineTo(W - 8, H - 20)
  g.stroke()
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.font = '10px Onest Variable, sans-serif'
  g.textAlign = 'right'
  g.fillText(xLabel, W - 8, H - 6)
  g.save()
  g.translate(11, 10)
  g.textAlign = 'left'
  g.fillText(yLabel, 0, 0)
  g.restore()
}
function drawCurve() {
  const c = setupCanvas(curveCv.value)
  if (!c) return
  const { g, W, H } = c
  const X = (v) => 36 + (v / 1600) * (W - 44)
  const Y = (q) => H - 20 - ((Math.log10(Math.max(1, q)) - 0) / 12) * (H - 30)
  for (const r of REGIONS) {
    g.fillStyle = r.color + '22'
    g.fillRect(X(r.from), 8, X(r.to) - X(r.from), H - 28)
  }
  axes(c, 'V', 'log Q')
  for (const [n0, col] of [
    [PRIMARY.alpha, '#ff6b6b'],
    [PRIMARY.beta, '#5ec8ff']
  ]) {
    g.beginPath()
    for (let v = 0; v <= 1600; v += 8) {
      const y = Y(collected(v, n0))
      v ? g.lineTo(X(v), y) : g.moveTo(X(v), y)
    }
    g.strokeStyle = col
    g.lineWidth = 2
    g.stroke()
  }
  g.strokeStyle = '#ffffff'
  g.setLineDash([3, 3])
  g.beginPath()
  g.moveTo(X(voltage.value), 8)
  g.lineTo(X(voltage.value), H - 20)
  g.stroke()
  g.setLineDash([])
}

// ── dead time ──
const nTrue = ref(2000)
const loss = computed(() => 100 * (1 - measuredRate(nTrue.value, GM_TAU) / nTrue.value))
const dq = ref({ text: '', options: [], answer: 0 })
const dAns = ref(null)
function newDeadQ() {
  const m = [290, 800, 1500, 3000][Math.floor(Math.random() * 4)]
  const answer = Math.round(trueRate(m, GM_TAU))
  const opts = new Set([answer, m, Math.round(m * (1 - m * GM_TAU)), Math.round(m * (1 + 2 * m * GM_TAU))])
  while (opts.size < 4) opts.add(Math.round(answer * 1.3))
  dq.value = {
    text: t(`GM броячът показва m = ${m} имп/s, мъртвото време е τ = 100 µs. Каква е истинската скорост n?`, `A GM counter shows m = ${m} cps with dead time τ = 100 µs. What is the true rate n?`),
    options: [...opts].sort(() => Math.random() - 0.5),
    answer
  }
  dAns.value = null
}
function answerDead(o) {
  dAns.value = o
  const ok = o === dq.value.answer
  feedback(ok, ok ? t('Вярно: n = m/(1 − mτ).', 'Correct: n = m/(1 − mτ).') : t('Използвай n = m/(1 − mτ).', 'Use n = m/(1 − mτ).'))
  if (ok) award('deadtime', t('Коригира мъртвото време!', 'Dead time corrected!'))
}
newDeadQ()

// ── spectra / glow / film ──
const specCv = ref(null)
const glowCv = ref(null)
const filmCv = ref(null)
const tldDose = ref(2)
const filmDose = ref(4)
const caloDose = ref(2)
watch(tldDose, (v) => {
  props.scene?.setTldDose(v / 10)
  drawGlow()
})
watch(filmDose, (v) => {
  props.scene?.setFilm(netOD(v))
  drawFilm()
})
let counts = 0
function drawSpectrum() {
  const c = setupCanvas(specCv.value)
  if (!c) return
  const { g, W, H } = c
  const res = RESOLUTION[sel.value] ?? 0.07
  const plastic = sel.value === 'plastic'
  const { counts: s } = spectrum(res, { photopeak: plastic ? 0.02 : 1 })
  const max = Math.max(...s)
  axes(c, 'keV', tx(t('√ импулси', '√ counts')))
  g.beginPath()
  s.forEach((v, i) => {
    const x = 36 + (i / s.length) * (W - 44)
    // square-root scale keeps the Compton continuum visible next to a tall photopeak
    const y = H - 20 - Math.sqrt(v / max) * (H - 32) * Math.min(1, 0.25 + counts / 12)
    i ? g.lineTo(x, y) : g.moveTo(x, y)
  })
  g.strokeStyle = '#3ddc84'
  g.lineWidth = 1.6
  g.stroke()
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.textAlign = 'center'
  for (const e of [184, 478, 662]) g.fillText(String(e), 36 + (e / 800) * (W - 44), H - 6)
}
function drawGlow() {
  const c = setupCanvas(glowCv.value)
  if (!c) return
  const { g, W, H } = c
  axes(c, '°C', tx(t('светлина', 'light')))
  const maxY = glowCurve(10, 215)
  g.beginPath()
  for (let T0 = 50; T0 <= 350; T0 += 2) {
    const x = 36 + ((T0 - 50) / 300) * (W - 44)
    const y = H - 20 - (glowCurve(tldDose.value, T0) / maxY) * (H - 32)
    T0 > 50 ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  g.strokeStyle = '#9fd3ff'
  g.lineWidth = 2
  g.stroke()
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.textAlign = 'center'
  for (const T0 of [100, 200, 300]) g.fillText(String(T0), 36 + ((T0 - 50) / 300) * (W - 44), H - 6)
}
function drawFilm() {
  const c = setupCanvas(filmCv.value, 150)
  if (!c) return
  const { g, W, H } = c
  axes(c, 'Gy', 'netOD')
  g.beginPath()
  for (let d = 0; d <= 20; d += 0.2) {
    const x = 36 + (d / 20) * (W - 44)
    const y = H - 20 - (netOD(d) / 0.8) * (H - 32)
    d ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  g.strokeStyle = '#ffd166'
  g.lineWidth = 2
  g.stroke()
  const x = 36 + (filmDose.value / 20) * (W - 44)
  const y = H - 20 - (netOD(filmDose.value) / 0.8) * (H - 32)
  const [r, gg, b] = jet(filmDose.value / 20)
  g.fillStyle = `rgb(${r},${gg},${b})`
  g.beginPath()
  g.arc(x, y, 5, 0, Math.PI * 2)
  g.fill()
}
function drawAll() {
  drawCurve()
  drawSpectrum()
  drawGlow()
  drawFilm()
}
const onPulse = () => {
  pulses.value++
  counts++
  if (hasSpectrum.value) drawSpectrum()
  emit('pulse-label', pulses.value)
}
defineExpose({ onPulse })

// ── matching ──
const mq = ref({ task: DETECTOR_TASKS[0], options: [] })
const mAns = ref(null)
const matchScore = ref(0)
function newMatch() {
  const task = DETECTOR_TASKS[Math.floor(Math.random() * DETECTOR_TASKS.length)]
  const others = DETECTORS.map((d) => d.id).filter((id) => id !== task.a)
  const opts = [task.a]
  while (opts.length < 4) {
    const o = others[Math.floor(Math.random() * others.length)]
    if (!opts.includes(o)) opts.push(o)
  }
  mq.value = { task, options: opts.sort(() => Math.random() - 0.5) }
  mAns.value = null
}
function answerMatch(o) {
  mAns.value = o
  const ok = o === mq.value.task.a
  feedback(ok, ok ? t('Правилен избор!', 'Right choice!') : t(`По-подходящ е: ${tx(detectorById[mq.value.task.a].name)}.`, `Better: ${tx(detectorById[mq.value.task.a].name)}.`))
  if (ok && ++matchScore.value >= 3) award('detector', t('Знаеш кой уред за коя задача е!', 'You know which instrument fits which job!'))
}
newMatch()

const onResize = () => drawAll()
onMounted(() => {
  props.scene?.show(det.value.model)
  props.scene?.setVoltage(voltage.value)
  props.scene?.setFilm(netOD(filmDose.value))
  props.scene?.setTldDose(tldDose.value / 10)
  nextTick(drawAll)
  window.addEventListener('resize', onResize)
})
watch(
  () => props.scene,
  (s) => {
    s?.show(det.value.model)
    s?.setVoltage(voltage.value)
    s?.setFilm(netOD(filmDose.value))
    s?.setTldDose(tldDose.value / 10)
  }
)
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<style lang="scss" scoped>
.inst {
  display: grid;
  gap: 12px;
}
.dgroup {
  display: grid;
  gap: 4px;
  margin-top: 8px;
}
.dcard {
  p {
    line-height: 1.55;
  }
  &__facts {
    display: grid;
    gap: 6px;
    margin: 0;
    > div {
      display: grid;
      grid-template-columns: 90px 1fr;
      gap: 8px;
    }
    dt {
      font-weight: 700;
      color: var(--accent);
    }
    dd {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.45;
    }
  }
}
.region {
  margin: 8px 0;
  padding: 8px 10px;
  border-left: 3px solid var(--rc);
  border-radius: 6px;
  background: color-mix(in srgb, var(--rc) 10%, transparent);
  font-size: 0.875rem;
  line-height: 1.5;
}
.curve-cv {
  display: block;
  width: 100%;
  margin-top: 10px;
  border-radius: 10px;
}
.challenge-box {
  margin-top: 10px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, #ffd166 40%, var(--line));
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
.star-ic {
  color: #ffd166;
}
.match-btn {
  text-align: left;
}
</style>
