<template>
  <LabShell :title="$t('lab.sims.phantom.name')" icon="sym_r_water" :stars="stars" :max-stars="goals.length">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <q-btn-toggle v-model="mode" no-caps unelevated rounded dense toggle-color="primary" color="dark" text-color="white" :options="modes" />
        <span class="hud-pill">{{ beam.name }} · {{ fs }}×{{ fs }} cm · SSD 100 cm</span>
        <span v-if="scanning" class="hud-pill scan">{{ tx(T.scanning) }}</span>
      </div>
    </template>

    <!-- ───────── water tank ───────── -->
    <template v-if="mode === 'tank'">
      <section class="lab-card">
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.photons) }}</span>
          <div class="seg">
            <q-btn v-for="b in PHOTONS" :key="b.id" dense no-caps unelevated :outline="beamId !== b.id" color="primary" :label="b.name" :disable="scanning" @click="beamId = b.id" />
          </div>
        </div>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.electrons) }}</span>
          <div class="seg">
            <q-btn v-for="b in ELECTRONS" :key="b.id" dense no-caps unelevated :outline="beamId !== b.id" color="info" :label="b.name" :disable="scanning" @click="beamId = b.id" />
          </div>
        </div>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.field) }}</span>
          <div class="seg">
            <q-btn v-for="f in [5, 10, 20]" :key="f" dense no-caps unelevated :outline="fs !== f" color="primary" :label="`${f}×${f}`" :disable="scanning" @click="fs = f" />
          </div>
        </div>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.scanType) }}</span>
          <div class="seg">
            <q-btn dense no-caps unelevated :outline="scan !== 'pdd'" color="primary" :label="tx(T.pdd)" :disable="scanning" @click="scan = 'pdd'" />
            <q-btn dense no-caps unelevated :outline="scan !== 'profile'" color="primary" :label="tx(T.profile)" :disable="scanning" @click="scan = 'profile'" />
            <template v-if="scan === 'profile'">
              <q-btn v-for="d in profileDepths" :key="d.v" dense no-caps flat :color="profDepth === d.v ? 'amber-8' : undefined" :label="d.label" :disable="scanning" @click="profDepth = d.v" />
            </template>
          </div>
        </div>
        <q-btn unelevated no-caps color="primary" icon="sym_r_play_arrow" :label="tx(T.runScan)" :loading="scanning" class="q-mt-sm" @click="runScan" />
      </section>

      <section class="lab-card">
        <canvas ref="plotCv" class="plot-cv" :aria-label="tx(T.plot)" @click="onPlotClick" />
        <p class="t-small t-muted q-mt-xs q-mb-none">{{ probe || tx(T.clickHint) }}</p>
      </section>

      <section class="lab-card challenge">
        <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.tasks) }}</h2>
        <div class="seg q-mt-sm">
          <q-btn v-for="k in clickTasks" :key="k.id" dense no-caps unelevated :outline="task !== k.id" color="amber-9" :label="tx(k.label)" @click="task = task === k.id ? null : k.id" />
        </div>
        <p v-if="task" class="t-small q-mt-sm q-mb-none">{{ tx(clickTasks.find((k) => k.id === task).hint) }}</p>
        <div class="q-mt-md">
          <p class="t-small q-mb-sm">{{ tx(tq.text) }}</p>
          <div class="seg">
            <q-btn v-for="o in tq.options" :key="o" dense no-caps unelevated :color="tAns == null ? 'dark' : o === tq.answer ? 'positive' : o === tAns ? 'negative' : 'dark'" :label="o" :disable="tAns != null" @click="answerTpr(o)" />
          </div>
          <q-btn v-if="tAns != null" flat dense no-caps class="q-mt-xs" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newTprQ" />
        </div>
      </section>

      <section class="lab-card">
        <div class="row items-center justify-between">
          <h2 class="t-h3">{{ tx(T.analysis) }}</h2>
          <q-toggle v-model="showAnalysis" dense :label="tx(T.show)" />
        </div>
        <dl v-if="showAnalysis && scan === 'pdd'" class="readout q-mt-sm">
          <template v-if="beam.kind === 'photon'">
            <div><dt>dmax</dt><dd>{{ ana.dmax.toFixed(1) }}<small>cm</small></dd></div>
            <div><dt>PDD(10)</dt><dd>{{ ana.pdd10.toFixed(1) }}<small>%</small></dd></div>
            <div><dt>PDD(20)</dt><dd>{{ ana.pdd20.toFixed(1) }}<small>%</small></dd></div>
            <div><dt>TPR20,10</dt><dd>{{ ana.tpr.toFixed(3) }}</dd></div>
          </template>
          <template v-else>
            <div><dt>dmax</dt><dd>{{ ana.dmax.toFixed(1) }}<small>cm</small></dd></div>
            <div><dt>R50</dt><dd>{{ ana.r50.toFixed(2) }}<small>cm</small></dd></div>
            <div><dt>Rp</dt><dd>{{ ana.rp.toFixed(2) }}<small>cm</small></dd></div>
            <div><dt>E0 = 2,33·R50</dt><dd>{{ ana.e0.toFixed(1) }}<small>MeV</small></dd></div>
            <div><dt>z_ref</dt><dd>{{ ana.zref.toFixed(2) }}<small>cm</small></dd></div>
          </template>
        </dl>
        <dl v-else-if="showAnalysis" class="readout q-mt-sm">
          <div><dt>{{ tx(T.width) }}</dt><dd>{{ prof.width.toFixed(1) }}<small>cm</small></dd></div>
          <div><dt>{{ tx(T.penumbra) }}</dt><dd>{{ (prof.penumbra * 10).toFixed(1) }}<small>mm</small></dd></div>
          <div><dt>{{ tx(T.flatness) }}</dt><dd>{{ prof.flatness.toFixed(1) }}<small>%</small></dd></div>
        </dl>
        <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(beam.kind === 'photon' ? PHANTOM_NOTES.tpr : PHANTOM_NOTES.r50) }}</p>
      </section>
    </template>

    <!-- ───────── tissue-equivalent / slab phantoms ───────── -->
    <template v-else-if="mode === 'slab'">
      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.slabTitle) }}</h2>
        <div class="lab-field">
          <span class="lab-field__label">{{ tx(T.insert) }}</span>
          <div class="seg">
            <q-btn v-for="m in MATERIALS" :key="m.id" dense no-caps unelevated :outline="insert !== m.id" color="primary" :label="tx(m.name).replace(/\s*\(.*\)$/, '')" @click="insert = m.id" />
          </div>
        </div>
        <div class="row q-col-gutter-md">
          <div class="col-6 lab-field">
            <span class="lab-field__label">{{ tx(T.insertDepth) }} <b>{{ insDepth }} cm</b></span>
            <q-slider v-model="insDepth" :min="2" :max="10" :step="1" dense color="primary" :aria-label="tx(T.insertDepth)" />
          </div>
          <div class="col-6 lab-field">
            <span class="lab-field__label">{{ tx(T.thickness) }} <b>{{ insThick }} cm</b></span>
            <q-slider v-model="insThick" :min="1" :max="10" :step="1" dense color="primary" :aria-label="tx(T.thickness)" />
          </div>
        </div>
        <div class="seg q-mt-xs">
          <q-btn v-for="b in PHOTONS" :key="b.id" dense no-caps unelevated :outline="slabBeam !== b.id" color="primary" :label="b.name" @click="slabBeam = b.id" />
        </div>
        <canvas ref="slabCv" class="plot-cv q-mt-sm" :aria-label="tx(T.slabTitle)" />
        <p class="t-small q-mt-xs q-mb-none">{{ tx(materialById[insert].note) }}</p>
      </section>

      <section class="lab-card">
        <table class="mtab">
          <thead>
            <tr><th>{{ tx(T.material) }}</th><th>ρ, g/cm³</th><th>ρe/ρe,w</th><th>Z<sub>eff</sub></th></tr>
          </thead>
          <tbody>
            <tr v-for="m in MATERIALS" :key="m.id" :class="{ on: m.id === insert }">
              <td><i class="sw" :style="{ background: m.color }" />{{ tx(m.name) }}</td><td>{{ m.rho }}</td><td>{{ m.rhoE }}</td><td>{{ m.zeff }}</td>
            </tr>
          </tbody>
        </table>
        <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(T.tableNote) }}</p>
      </section>

      <section class="lab-card challenge">
        <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.predict) }}</h2>
        <p class="t-small">{{ tx(hq.text) }}</p>
        <div class="seg">
          <q-btn v-for="o in HOPTS" :key="o.id" dense no-caps unelevated :color="hAns == null ? 'dark' : o.id === hq.answer ? 'positive' : o.id === hAns ? 'negative' : 'dark'" :label="tx(o.label)" :disable="hAns != null" @click="answerHetero(o.id)" />
        </div>
        <div class="row items-center justify-between q-mt-xs">
          <span class="t-small t-muted">{{ hScore }}/2</span>
          <q-btn v-if="hAns != null" flat dense no-caps icon="sym_r_restart_alt" :label="tx(T.next)" @click="newHetero" />
        </div>
      </section>

      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.typesTitle) }}</h2>
        <div v-for="p in PHANTOM_TYPES" :key="p.id" class="ptype">
          <b>{{ tx(p.name) }}</b>
          <p class="t-small q-mb-none">{{ tx(p.text) }}</p>
        </div>
      </section>
    </template>

    <!-- ───────── TRS-398 calibration ───────── -->
    <template v-else>
      <section class="lab-card">
        <h2 class="t-h3">{{ tx(T.trsTitle) }}</h2>
        <p class="t-small">{{ tx(T.trsText) }}</p>
        <span class="formula lab-theory">D<sub>w,Q</sub> = M<sub>raw</sub> · k<sub>TP</sub> · k<sub>pol</sub> · k<sub>s</sub> · N<sub>D,w,Co</sub> · k<sub>Q,Co</sub></span>
        <div class="seg q-mt-sm">
          <q-btn v-for="b in PHOTONS" :key="b.id" dense no-caps unelevated :outline="trsBeam !== b.id" color="primary" :label="b.name" @click="trsBeam = b.id" />
        </div>
        <div class="row q-col-gutter-md">
          <div class="col-6 lab-field">
            <span class="lab-field__label">T <b>{{ temp.toFixed(1) }} °C</b></span>
            <q-slider v-model="temp" :min="16" :max="28" :step="0.1" dense color="primary" aria-label="Temperature" />
          </div>
          <div class="col-6 lab-field">
            <span class="lab-field__label">P <b>{{ press.toFixed(1) }} kPa</b></span>
            <q-slider v-model="press" :min="90" :max="104" :step="0.1" dense color="primary" aria-label="Pressure" />
          </div>
        </div>
        <q-btn unelevated no-caps color="primary" icon="sym_r_bolt" :label="tx(T.measure)" class="q-my-sm" @click="measure" />
        <dl class="readout">
          <div><dt>M_raw (100 MU)</dt><dd>{{ Mraw.toFixed(3) }}<small>nC</small></dd></div>
          <div><dt>k_TP</dt><dd>{{ ktp.toFixed(4) }}</dd></div>
          <div><dt>k_Q,Co (TPR {{ trsTpr.toFixed(3) }})</dt><dd>{{ kq.toFixed(3) }}</dd></div>
          <div><dt>N_D,w</dt><dd>{{ ND.toFixed(4) }}<small>Gy/nC</small></dd></div>
          <div><dt>D_w (z = 10 cm)</dt><dd>{{ Dw.toFixed(4) }}<small>Gy</small></dd></div>
          <div :class="Math.abs(out - 1) > 0.02 ? 'bad' : Math.abs(out - 1) > 0.01 ? 'warn' : ''"><dt>{{ tx(T.output) }}</dt><dd>{{ out.toFixed(3) }}<small>cGy/MU</small></dd></div>
        </dl>
        <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(T.trsNote) }}</p>
      </section>

      <section class="lab-card challenge">
        <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.trsTask) }}</h2>
        <p class="t-small">{{ tx(cq.text) }}</p>
        <div class="seg">
          <q-btn v-for="o in cq.options" :key="o" dense no-caps unelevated :color="cAns == null ? 'dark' : o === cq.answer ? 'positive' : o === cAns ? 'negative' : 'dark'" :label="`${o} Gy`" :disable="cAns != null" @click="answerTrs(o)" />
        </div>
        <q-btn v-if="cAns != null" flat dense no-caps class="q-mt-xs" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newTrsQ" />
      </section>
    </template>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.goals) }}</h2>
      <ul class="goals q-mt-sm">
        <li v-for="g in goals" :key="g.id" :class="{ done: has(g.id) }"><q-icon name="sym_r_star" size="20px" /><span>{{ tx(g.label) }}</span></li>
      </ul>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab, jet } from 'src/composables/useLab'
import { PHOTONS, ELECTRONS, beamById, pdd, profile, analysePdd, analyseProfile, slabDose, kTP, kQ, doseToWater, PHANTOM_NOTES } from 'src/lab/phantom'
import { MATERIALS, materialById, PHANTOM_TYPES } from 'src/data/dosimetry'
import { createPhantomScene } from 'src/three/lab/phantomScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'PhantomLab' })
const { stars, has, award, run, feedback, tx } = useLab('phantom')

const T = {
  tank: t('Воден фантом', 'Water tank'),
  slab: t('Тъканно-еквивалентни', 'Tissue-equivalent'),
  trs: t('Калибриране', 'Calibration'),
  scanning: t('Сканиране…', 'Scanning…'),
  photons: t('Фотони', 'Photons'),
  electrons: t('Електрони', 'Electrons'),
  field: t('Размер на полето (cm)', 'Field size (cm)'),
  scanType: t('Вид измерване', 'Measurement'),
  pdd: t('Дълбочинна доза (PDD)', 'Depth dose (PDD)'),
  profile: t('Профил', 'Profile'),
  runScan: t('Сканирай', 'Scan'),
  plot: t('Измерена крива', 'Measured curve'),
  clickHint: t('Кликни върху кривата, за да прочетеш стойност. Някои задачи се решават с клик.', 'Click the curve to read a value; some tasks are solved by clicking.'),
  tasks: t('Задачи', 'Tasks'),
  next: t('Друг', 'Another'),
  analysis: t('Анализ', 'Analysis'),
  show: t('Покажи', 'Show'),
  width: t('Ширина (50 %)', 'Width (50 %)'),
  penumbra: t('Полусянка 80/20', 'Penumbra 80/20'),
  flatness: t('Равномерност', 'Flatness'),
  slabTitle: t('Плочков фантом с вложка', 'Slab phantom with an insert'),
  insert: t('Материал на вложката', 'Insert material'),
  insertDepth: t('Дълбочина', 'Depth'),
  thickness: t('Дебелина', 'Thickness'),
  material: t('Материал', 'Material'),
  tableNote: t('Електронната плътност спрямо водата определя отслабването в мегаволтовите снопове (Комптън). Ефективното Z има значение при киловолтови енергии (фотоефект). Стойностите са приблизителни.', 'Electron density relative to water governs attenuation in megavoltage beams (Compton); effective Z matters at kilovoltage energies (photoelectric effect). Values are approximate.'),
  predict: t('Предскажи', 'Predict'),
  typesTitle: t('Видове фантоми', 'Phantom types'),
  trsTitle: t('Абсолютна дозиметрия по IAEA TRS-398', 'Absolute dosimetry per IAEA TRS-398'),
  trsText: t('Камера тип Farmer във воден фантом. Референтни условия: SSD 100 cm, поле 10×10 cm, дълбочина 10 cm, 100 MU. Показанието се коригира и се превръща в доза във вода.', 'A Farmer chamber in a water phantom under reference conditions: SSD 100 cm, 10×10 cm field, 10 cm depth, 100 MU. The reading is corrected and converted to dose to water.'),
  measure: t('Измери (100 MU)', 'Measure (100 MU)'),
  output: t('Изход в dmax', 'Output at dmax'),
  trsNote: t('k_TP = (273,2 + T)/(273,2 + 20) · 101,325/P. Ускорителят се настройва така, че в dmax да дава 1,000 cGy/MU (допуск ±2 %). Тук k_pol = 1,001 и k_s = 1,003.', 'k_TP = (273.2 + T)/(273.2 + 20) · 101.325/P. The linac is tuned to give 1.000 cGy/MU at dmax (tolerance ±2 %); here k_pol = 1.001 and k_s = 1.003.'),
  trsTask: t('Изчисли дозата', 'Calculate the dose'),
  goals: t('Цели', 'Goals')
}
const modes = computed(() => [
  { value: 'tank', label: tx(T.tank) },
  { value: 'slab', label: tx(T.slab) },
  { value: 'trs', label: tx(T.trs) }
])
const goals = [
  { id: 'dmax', label: t('Кликни върху dmax на измерена PDD', 'Click dmax on a measured PDD') },
  { id: 'r50', label: t('Отбележи R50 на електронен сноп', 'Mark R50 of an electron beam') },
  { id: 'field', label: t('Отбележи ръба на полето (50 %) на профил', 'Mark the field edge (50 %) on a profile') },
  { id: 'tpr', label: t('Изчисли TPR20,10 – индекса на качество на снопа', 'Calculate TPR20,10 – the beam-quality index') },
  { id: 'hetero', label: t('Предскажи ефекта на 2 нехомогенности', 'Predict the effect of 2 heterogeneities') },
  { id: 'trs', label: t('Изчисли D_w по TRS-398', 'Calculate D_w per TRS-398') }
]

const host = ref(null)
let sim = null
const mode = ref('tank')
let ran = false
const markRun = () => {
  if (!ran) {
    ran = true
    run()
  }
}

// ── tank ──
const beamId = ref('x6')
const beam = computed(() => beamById[beamId.value])
const fs = ref(10)
const scan = ref('pdd')
const profDepth = ref(10)
const profileDepths = computed(() =>
  beam.value.kind === 'photon'
    ? [
        { v: 1.5, label: 'dmax' },
        { v: 5, label: '5 cm' },
        { v: 10, label: '10 cm' },
        { v: 20, label: '20 cm' }
      ]
    : [
        { v: 1, label: '1 cm' },
        { v: Math.round(analysePdd(beam.value).zref * 10) / 10, label: 'z_ref' }
      ]
)
watch(beamId, () => {
  if (!profileDepths.value.some((d) => d.v === profDepth.value)) profDepth.value = profileDepths.value[1].v
})
const scanning = ref(false)
const progress = ref(0)
const measured = ref(false)
const ana = computed(() => analysePdd(beam.value, fs.value))
const prof = computed(() => analyseProfile(beam.value, profDepth.value, fs.value))
const showAnalysis = ref(false)
const plotCv = ref(null)
const probe = ref('')
const task = ref(null)
const clickTasks = [
  { id: 'dmax', label: t('dmax', 'dmax'), hint: t('Направи PDD и кликни върху максимума на кривата.', 'Run a PDD scan and click the peak of the curve.') },
  { id: 'r50', label: t('R50', 'R50'), hint: t('Избери електронен сноп, направи PDD и кликни там, където дозата пада до 50 %.', 'Choose an electron beam, run a PDD and click where the dose falls to 50 %.') },
  { id: 'field', label: t('Ръб на полето', 'Field edge'), hint: t('Направи профил и кликни върху точката с 50 % от дозата на оста (който и да е ръб).', 'Run a profile and click the point at 50 % of the central-axis dose (either edge).') }
]
const xMax = computed(() => (scan.value === 'pdd' ? (beam.value.kind === 'photon' ? 30 : Math.ceil(analysePdd(beam.value).rp + 3)) : fs.value * 0.5 * 1.35 + 4))

function curveValue(x) {
  return scan.value === 'pdd' ? pdd(beam.value, x, fs.value) : profile(beam.value, x, profDepth.value, fs.value)
}
async function runScan() {
  if (scanning.value) return
  scanning.value = true
  measured.value = false
  probe.value = ''
  // time-based scan (≈ 2.5 s) so slow devices do not stretch it
  const DURATION = 2500
  const t0 = performance.now()
  await new Promise((resolve) => {
    const step = (now) => {
      progress.value = Math.min(1, (now - t0) / DURATION)
      if (scan.value === 'pdd') sim?.setChamber(0, progress.value * xMax.value)
      else sim?.setChamber(-xMax.value + 2 * xMax.value * progress.value, profDepth.value)
      drawPlot()
      if (progress.value < 1) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
  scanning.value = false
  measured.value = true
  markRun()
}
const geom = {}
function drawPlot() {
  const cv = plotCv.value
  if (!cv) return
  const W = cv.clientWidth || 320
  const H = 210
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = W * dpr
  cv.height = H * dpr
  cv.style.height = H + 'px'
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = '#04110f'
  g.fillRect(0, 0, W, H)
  const L = 34
  const B = 22
  const pw = W - L - 10
  const ph = H - B - 10
  const isPdd = scan.value === 'pdd'
  const x0 = isPdd ? 0 : -xMax.value
  const x1 = xMax.value
  const X = (x) => L + ((x - x0) / (x1 - x0)) * pw
  const Y = (v) => 8 + ph - (v / 110) * ph
  Object.assign(geom, { L, pw, ph, x0, x1, W, H })
  g.strokeStyle = 'rgba(126,220,204,0.14)'
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.font = '10px Onest Variable, sans-serif'
  const step = isPdd ? (x1 > 15 ? 5 : 1) : 5
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
    g.beginPath()
    g.moveTo(X(x), 8)
    g.lineTo(X(x), 8 + ph)
    g.stroke()
    g.textAlign = 'center'
    g.fillText(String(x), X(x), H - 6)
  }
  for (const v of [0, 50, 80, 100]) {
    g.beginPath()
    g.moveTo(L, Y(v))
    g.lineTo(L + pw, Y(v))
    g.stroke()
    g.textAlign = 'right'
    g.fillText(String(v), L - 4, Y(v) + 3)
  }
  g.textAlign = 'right'
  g.fillText(isPdd ? tx(t('дълбочина, cm', 'depth, cm')) : tx(t('x, cm', 'x, cm')), W - 8, 18)
  // curve up to the current scan progress
  const end = x0 + (x1 - x0) * (scanning.value ? progress.value : measured.value ? 1 : 0)
  if (end > x0) {
    g.beginPath()
    const n = 300
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((end - x0) * i) / n
      const y = Y(isPdd ? curveValue(x) : (curveValue(x) * 100) / curveValue(0))
      i ? g.lineTo(X(x), y) : g.moveTo(X(x), y)
    }
    g.strokeStyle = beam.value.kind === 'photon' ? '#ffd166' : '#5ec8ff'
    g.lineWidth = 2.2
    g.stroke()
    // chamber position marker
    const yv = isPdd ? curveValue(end) : (curveValue(end) * 100) / curveValue(0)
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(X(end), Y(yv), 3.5, 0, Math.PI * 2)
    g.fill()
  }
}
function drawDoseMap() {
  // x −20..20 cm, depth 0..40 cm, 60×60 → scene plane
  const N = 60
  const c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d')
  const img = g.createImageData(N, N)
  const b = beam.value
  for (let j = 0; j < N; j++) {
    const d = (j / N) * 40
    const dd = b.kind === 'photon' || d < 15 ? pdd(b, d, fs.value) : 0
    for (let i = 0; i < N; i++) {
      const x = (i / N) * 40 - 20
      const v = (dd * profile(b, x, d, fs.value)) / 100
      if (v < 6) continue
      const [r, gg, bb] = jet(v / 105)
      const o = (j * N + i) * 4
      img.data[o] = r
      img.data[o + 1] = gg
      img.data[o + 2] = bb
      img.data[o + 3] = Math.min(220, 60 + v * 1.6)
    }
  }
  g.putImageData(img, 0, 0)
  sim?.setDoseMap(c)
}
function onPlotClick(e) {
  if (!measured.value) return
  const r = plotCv.value.getBoundingClientRect()
  const px = e.clientX - r.left
  const py = e.clientY - r.top
  const x = geom.x0 + ((px - geom.L) / geom.pw) * (geom.x1 - geom.x0)
  const v = ((8 + geom.ph - py) / geom.ph) * 110
  const isPdd = scan.value === 'pdd'
  const actual = isPdd ? curveValue(x) : (curveValue(x) * 100) / curveValue(0)
  probe.value = `${isPdd ? 'd' : 'x'} = ${x.toFixed(2)} cm → ${actual.toFixed(1)} %`
  if (task.value === 'dmax') {
    if (!isPdd) return feedback(false, t('Нужна е крива PDD.', 'You need a PDD curve.'))
    const ok = Math.abs(x - ana.value.dmax) <= Math.max(0.3, 0.12 * ana.value.dmax) && Math.abs(v - 100) < 8
    feedback(ok, ok ? t(`dmax ≈ ${ana.value.dmax.toFixed(1)} cm.`, `dmax ≈ ${ana.value.dmax.toFixed(1)} cm.`) : t('Не е максимумът – погледни къде кривата е най-високо.', 'Not the peak – look where the curve is highest.'))
    if (ok) award('dmax', t('dmax е намерен – тук свършва зоната на натрупване.', 'dmax found – the build-up region ends here.'))
  } else if (task.value === 'r50') {
    if (!isPdd || beam.value.kind !== 'electron') return feedback(false, t('Нужна е PDD на електронен сноп.', 'You need an electron PDD.'))
    const ok = Math.abs(x - ana.value.r50) <= 0.2
    feedback(ok, ok ? t(`R50 ≈ ${ana.value.r50.toFixed(2)} cm → E0 ≈ ${ana.value.e0.toFixed(1)} MeV.`, `R50 ≈ ${ana.value.r50.toFixed(2)} cm → E0 ≈ ${ana.value.e0.toFixed(1)} MeV.`) : t('Търси точката с 50 % след максимума.', 'Look for the 50 % point beyond the peak.'))
    if (ok) award('r50', t('R50 – индексът на качество на електронния сноп.', 'R50 – the electron beam-quality index.'))
  } else if (task.value === 'field') {
    if (isPdd) return feedback(false, t('Нужен е профил.', 'You need a profile.'))
    const ok = Math.abs(Math.abs(x) - prof.value.width / 2) <= 0.25
    feedback(ok, ok ? t(`Ширина на полето на ${profDepth.value} cm ≈ ${prof.value.width.toFixed(1)} cm (дивергенция!).`, `Field width at ${profDepth.value} cm ≈ ${prof.value.width.toFixed(1)} cm (divergence!).`) : t('Ръбът на полето е там, където дозата е 50 % от тази на оста.', 'The field edge is where the dose is 50 % of the central-axis dose.'))
    if (ok) award('field', t('Ръбът на полето е отбелязан. Обърни внимание, че на дълбочина полето е по-широко заради дивергенцията.', 'Field edge marked – note the field is wider at depth because of divergence.'))
  }
}

// TPR question
const tq = ref({ text: '', options: [], answer: '' })
const tAns = ref(null)
function newTprQ() {
  const b = PHOTONS[Math.floor(Math.random() * PHOTONS.length)]
  const a = analysePdd(b)
  const ans = (1.2661 * (a.pdd20 / a.pdd10) - 0.0595).toFixed(3)
  const opts = new Set([ans, (a.pdd20 / a.pdd10).toFixed(3), (1.2661 * (a.pdd10 / a.pdd20) - 0.0595).toFixed(3), (a.pdd20 / 100).toFixed(3)])
  tq.value = {
    text: t(`${b.name}: PDD(20) = ${a.pdd20.toFixed(1)} %, PDD(10) = ${a.pdd10.toFixed(1)} %. Колко е TPR20,10? (TPR20,10 = 1,2661·PDD20,10 − 0,0595)`, `${b.name}: PDD(20) = ${a.pdd20.toFixed(1)} %, PDD(10) = ${a.pdd10.toFixed(1)} %. What is TPR20,10? (TPR20,10 = 1.2661·PDD20,10 − 0.0595)`),
    options: [...opts].sort(() => Math.random() - 0.5),
    answer: ans
  }
  tAns.value = null
}
function answerTpr(o) {
  tAns.value = o
  const ok = o === tq.value.answer
  feedback(ok, ok ? t('Вярно – по TPR20,10 се взима k_Q.', 'Correct – k_Q is taken from TPR20,10.') : t('PDD20,10 = PDD(20)/PDD(10), после 1,2661·x − 0,0595.', 'PDD20,10 = PDD(20)/PDD(10), then 1.2661·x − 0.0595.'))
  if (ok) award('tpr', t('Определи качеството на снопа!', 'Beam quality determined!'))
}
newTprQ()

// ── slab ──
const insert = ref('lung')
const insDepth = ref(5)
const insThick = ref(5)
const slabBeam = ref('x6')
const slabCv = ref(null)
const layers = computed(() => [
  { material: 'water', thick: insDepth.value },
  { material: insert.value, thick: insThick.value }
])
function drawSlab() {
  const cv = slabCv.value
  if (!cv) return
  const W = cv.clientWidth || 320
  const H = 200
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = W * dpr
  cv.height = H * dpr
  cv.style.height = H + 'px'
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = '#04110f'
  g.fillRect(0, 0, W, H)
  const L = 34
  const pw = W - L - 10
  const ph = H - 32
  const X = (d) => L + (d / 25) * pw
  const Y = (v) => 8 + ph - (v / 115) * ph
  // insert band
  g.fillStyle = materialById[insert.value].color + '33'
  g.fillRect(X(insDepth.value), 8, X(insDepth.value + insThick.value) - X(insDepth.value), ph)
  g.fillStyle = 'rgba(160,200,195,0.9)'
  g.font = '10px Onest Variable, sans-serif'
  g.textAlign = 'center'
  for (let d = 0; d <= 25; d += 5) g.fillText(String(d), X(d), H - 6)
  const b = beamById[slabBeam.value]
  const curve = (fn, color, dash) => {
    g.beginPath()
    for (let i = 0; i <= 250; i++) {
      const d = (i / 250) * 25
      const y = Y(fn(d))
      i ? g.lineTo(X(d), y) : g.moveTo(X(d), y)
    }
    g.setLineDash(dash)
    g.strokeStyle = color
    g.lineWidth = 2
    g.stroke()
    g.setLineDash([])
  }
  curve((d) => pdd(b, d), 'rgba(255,255,255,0.45)', [5, 4])
  curve((d) => slabDose(b, layers.value, d), '#ffd166', [])
  g.textAlign = 'left'
  g.fillStyle = '#ffd166'
  g.fillText(tx(t('с вложка', 'with insert')), L + 6, 18)
  g.fillStyle = 'rgba(255,255,255,0.6)'
  g.fillText(tx(t('само вода', 'water only')), L + 70, 18)
}
watch([insert, insDepth, insThick, slabBeam], () => {
  sim?.setSlabs(layers.value)
  sim?.setChamber(0, insDepth.value + insThick.value + 2, true)
  drawSlab()
  markRun()
})
const HOPTS = [
  { id: 'higher', label: t('По-висока от водата', 'Higher than in water') },
  { id: 'lower', label: t('По-ниска от водата', 'Lower than in water') },
  { id: 'same', label: t('Почти същата', 'About the same') }
]
const hq = ref({ text: '', answer: 'higher' })
const hAns = ref(null)
const hScore = ref(0)
function newHetero() {
  const m = ['lung', 'bone', 'solidWater', 'pmma'][Math.floor(Math.random() * 4)]
  const mat = materialById[m]
  const answer = mat.rhoE < 0.95 ? 'higher' : mat.rhoE > 1.1 ? 'lower' : 'same'
  hq.value = {
    material: m,
    text: t(`6 MV, 5 cm вложка от „${tx(mat.name)}“ (ρe ≈ ${mat.rhoE}) на 5 cm. Каква е дозата на 15 cm, зад вложката?`, `6 MV, a 5 cm insert of “${tx(mat.name)}” (ρe ≈ ${mat.rhoE}) at 5 cm. What is the dose at 15 cm, behind the insert?`),
    answer
  }
  hAns.value = null
}
function answerHetero(o) {
  hAns.value = o
  const ok = o === hq.value.answer
  insert.value = hq.value.material
  insDepth.value = 5
  insThick.value = 5
  slabBeam.value = 'x6'
  feedback(ok, ok ? t('Точно – виж кривата.', 'Exactly – see the curve.') : t('Погледни кривата: отслабването зависи от електронната плътност.', 'Look at the curve: attenuation follows electron density.'))
  if (ok && ++hScore.value >= 2) award('hetero', t('Разбираш нехомогенностите – затова плановете се смятат с CT плътности.', 'You understand heterogeneities – that is why plans use CT densities.'))
}
newHetero()

// ── TRS-398 ──
const trsBeam = ref('x6')
const temp = ref(22.4)
const press = ref(99.1)
const ND = ref(0.0538) // Gy/nC, Farmer 0.6 cm³
const kpol = 1.001
const ks = 1.003
const machine = ref(1.012) // linac output relative to nominal (slightly mistuned)
const trsTpr = computed(() => analysePdd(beamById[trsBeam.value]).tpr)
const kq = computed(() => kQ(trsTpr.value))
const ktp = computed(() => kTP(temp.value, press.value))
const Mraw = ref(0)
const Dw = computed(() => (Mraw.value ? doseToWater({ Mraw: Mraw.value, T: temp.value, P: press.value, ND: ND.value, kq: kq.value, kpol, ks }) : 0))
// output at dmax in cGy/MU: D_w (Gy per 100 MU at 10 cm) / PDD(10)
const out = computed(() => (Dw.value ? Dw.value / (analysePdd(beamById[trsBeam.value]).pdd10 / 100) : 0))
function measure() {
  // true dose at 10 cm for 100 MU = PDD10 × machine output; the chamber reads with air density effects
  const b = beamById[trsBeam.value]
  const Dtrue = (analysePdd(b).pdd10 / 100) * machine.value
  Mraw.value = (Dtrue / (ND.value * kq.value * kpol * ks * ktp.value)) * (1 + (Math.random() - 0.5) * 0.001)
  sim?.setChamber(0, 10)
  markRun()
}
const cq = ref({ text: '', options: [], answer: '' })
const cAns = ref(null)
function newTrsQ() {
  const M = +(17 + Math.random() * 2).toFixed(3)
  const T0 = +(19 + Math.random() * 6).toFixed(1)
  const P = +(96 + Math.random() * 6).toFixed(1)
  const kqv = [0.992, 0.983, 0.971][Math.floor(Math.random() * 3)]
  const nd = 0.0538
  const ans = (M * kTP(T0, P) * nd * kqv).toFixed(3)
  const noTP = (M * nd * kqv).toFixed(3)
  const inv = ((M / kTP(T0, P)) * nd * kqv).toFixed(3)
  const noQ = (M * kTP(T0, P) * nd).toFixed(3)
  const opts = new Set([ans, noTP, inv, noQ])
  cq.value = {
    text: t(`M_raw = ${M} nC, T = ${T0} °C, P = ${P} kPa, N_D,w = ${nd} Gy/nC, k_Q = ${kqv}, k_pol = k_s = 1. Колко е D_w?`, `M_raw = ${M} nC, T = ${T0} °C, P = ${P} kPa, N_D,w = ${nd} Gy/nC, k_Q = ${kqv}, k_pol = k_s = 1. What is D_w?`),
    options: [...opts].sort(() => Math.random() - 0.5),
    answer: ans
  }
  cAns.value = null
}
function answerTrs(o) {
  cAns.value = o
  const ok = o === cq.value.answer
  feedback(ok, ok ? t('Вярно – това е референтната дозиметрия.', 'Correct – that is reference dosimetry.') : t('Провери k_TP = (273,2 + T)/293,2 · 101,325/P и не забравяй k_Q.', 'Check k_TP = (273.2 + T)/293.2 · 101.325/P and do not forget k_Q.'))
  if (ok) award('trs', t('Калибрира снопа по TRS-398!', 'Beam calibrated per TRS-398!'))
}
newTrsQ()

watch([beamId, fs], () => {
  sim?.setBeam(fs.value, beam.value.kind)
  measured.value = false
  probe.value = ''
  drawDoseMap()
  nextTick(drawPlot)
})
watch([scan, profDepth], () => {
  measured.value = false
  nextTick(drawPlot)
})
watch(mode, async (m) => {
  sim?.setMode(m)
  await nextTick()
  if (m === 'tank') {
    sim?.setBeam(fs.value, beam.value.kind)
    drawDoseMap()
    drawPlot()
  } else if (m === 'slab') {
    sim?.setBeam(10, 'photon')
    sim?.setSlabs(layers.value)
    sim?.setChamber(0, insDepth.value + insThick.value + 2, true)
    drawSlab()
  } else {
    sim?.setBeam(10, 'photon')
    sim?.setChamber(0, 10)
  }
})
const onResize = () => (mode.value === 'slab' ? drawSlab() : drawPlot())
onMounted(() => {
  sim = createPhantomScene(host.value)
  sim.setMode('tank')
  sim.setBeam(fs.value, beam.value.kind)
  sim.setChamber(0, 10, true)
  drawDoseMap()
  nextTick(drawPlot)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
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
  align-items: center;
}
.hud-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(4, 17, 15, 0.85);
  border: 1px solid #12302a;
  color: #cfe9e4;
  font: 600 0.8125rem/1.2 var(--font-body);
  &.scan {
    color: #ffd166;
  }
}
.plot-cv {
  display: block;
  width: 100%;
  border-radius: 10px;
  cursor: crosshair;
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
.mtab {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
  th,
  td {
    padding: 5px 4px;
    border-bottom: 1px solid var(--line);
    text-align: right;
  }
  th:first-child,
  td:first-child {
    text-align: left;
  }
  tr.on td {
    background: color-mix(in srgb, var(--accent) 10%, transparent);
  }
  .sw {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 3px;
    margin-right: 6px;
    vertical-align: -1px;
  }
}
.ptype {
  margin-top: 10px;
  b {
    display: block;
    margin-bottom: 2px;
  }
}
</style>
