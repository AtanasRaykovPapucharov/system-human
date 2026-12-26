<template>
  <LabShell :title="$t('lab.sims.linac.name')" icon="sym_r_radiology" :stars="stars" :max-stars="PLANS.length">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <span class="hud-pill">{{ tx(T.gantry) }} <b>{{ Math.round(angle) }}°</b></span>
        <span class="hud-pill">{{ energy }} · {{ conform ? 'MLC' : tx(T.open) }}</span>
        <span v-if="delivering" class="hud-pill beam-on"><q-icon name="sym_r_wifi_tethering" /> BEAM ON</span>
      </div>
    </template>

    <section class="lab-card">
      <div class="seg">
        <q-btn v-for="p in PLANS" :key="p.id" no-caps unelevated :outline="planId !== p.id" color="primary" :disable="delivering" @click="selectPlan(p.id)">
          <q-icon name="sym_r_star" size="16px" :class="has(p.id) ? 'star-on' : 'star-off'" class="q-mr-xs" />{{ tx(p.name) }}
        </q-btn>
      </div>
      <p class="t-small q-mt-sm q-mb-xs">{{ tx(plan.brief) }}</p>
      <p class="t-small t-muted q-mb-none">Rx: {{ plan.rx.total }} Gy / {{ plan.rx.fx }} {{ tx(T.fx) }} ({{ (plan.rx.total / plan.rx.fx).toFixed(1) }} Gy {{ tx(T.perFx) }})</p>
    </section>

    <section class="lab-card">
      <canvas ref="planCv" class="plan-cv" :aria-label="tx(T.planView)" @click="onPlanClick" />
      <p class="t-small t-muted q-mt-xs q-mb-none">{{ tx(T.clickHint) }}</p>
    </section>

    <section class="lab-card">
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.gantry) }} <b>{{ gantry }}°</b></span>
        <q-slider v-model="gantry" :min="0" :max="355" :step="5" color="primary" :disable="delivering" :aria-label="tx(T.gantry)" />
      </div>
      <div class="row q-gutter-sm">
        <q-btn unelevated no-caps color="primary" icon="sym_r_add" :label="tx(T.addBeam)" :disable="delivering || beams.length >= 9" @click="addBeam(gantry)" />
        <q-btn outline no-caps :label="tx(T.box)" :disable="delivering" @click="preset([0, 90, 180, 270])" />
        <q-btn outline no-caps :label="tx(T.arc)" :disable="delivering" @click="preset([0, 40, 80, 120, 160, 200, 240, 280, 320])" />
        <q-btn flat no-caps icon="sym_r_restart_alt" :label="tx(T.clear)" :disable="delivering" @click="beams = []" />
      </div>
      <ul class="beam-list">
        <li v-for="(b, i) in beams" :key="b.id" :class="{ sel: sel === i }" @click="sel = i">
          <span class="beam-list__angle">{{ b.angle }}°</span>
          <q-slider v-model="b.weight" :min="0" :max="2" :step="0.1" dense color="primary" :disable="delivering" :aria-label="`${tx(T.weight)} ${b.angle}°`" />
          <span class="beam-list__w">{{ b.weight.toFixed(1) }}</span>
          <q-select v-model="b.wedge" :options="WEDGES" emit-value map-options dense borderless options-dense :disable="delivering" class="beam-list__wedge" :aria-label="tx(T.wedge)" @click.stop />
          <q-btn flat round dense size="sm" icon="sym_r_close" :aria-label="tx(T.remove)" :disable="delivering" @click.stop="beams.splice(i, 1)" />
        </li>
      </ul>
      <div class="row items-center q-gutter-md q-mt-xs">
        <q-btn-toggle v-model="energy" no-caps unelevated dense toggle-color="primary" :options="[{ value: '6MV', label: '6 MV' }, { value: '15MV', label: '15 MV' }]" :disable="delivering" />
        <q-toggle v-model="conform" :label="tx(T.mlc)" :disable="delivering" />
      </div>
    </section>

    <dl class="readout">
      <div :class="result.metrics.v95 >= LIMITS.v95 ? '' : 'bad'"><dt>PTV V95%</dt><dd>{{ result.metrics.v95.toFixed(0) }}<small>% ≥ {{ LIMITS.v95 }}</small></dd></div>
      <div :class="result.metrics.hot <= LIMITS.hot ? '' : 'bad'"><dt>{{ tx(T.hot) }}</dt><dd>{{ result.metrics.hot.toFixed(0) }}<small>% ≤ {{ LIMITS.hot }}</small></dd></div>
      <div v-for="o in result.metrics.oars" :key="o.id" :class="o.ok ? '' : 'bad'">
        <dt>{{ tx(oarName(o.id)) }} · {{ o.kind === 'max' ? 'Dmax' : 'Dmean' }}</dt>
        <dd>{{ o.value.toFixed(0) }}<small>% ≤ {{ o.limit }}</small></dd>
      </div>
    </dl>

    <section class="lab-card">
      <h2 class="t-h3">DVH</h2>
      <canvas ref="dvhCv" class="dvh-cv" :aria-label="tx(T.dvh)" />
    </section>

    <q-btn unelevated no-caps size="lg" color="negative" icon="sym_r_radiology" :label="tx(T.deliver)" :loading="delivering" :disable="!beams.length" @click="deliver" />
    <p class="t-small t-muted q-mb-none"><q-icon name="sym_r_lightbulb" /> {{ tx(plan.hint) }}</p>

    <section class="lab-card lab-theory">
      <h2 class="t-h3">{{ tx(T.theoryTitle) }}</h2>
      <p>{{ tx(T.th1) }}</p>
      <p>{{ tx(T.th2) }}</p>
      <p>{{ tx(T.th3) }}</p>
      <p class="q-mb-none">{{ tx(T.th4) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, shallowRef } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab, jet } from 'src/composables/useLab'
import { PLANS, LIMITS, computeDose, dvh, apertureWidth } from 'src/lab/linacDose'
import { createLinacScene } from 'src/three/lab/linacScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'LinacLab' })
const { stars, has, award, run, feedback, tx } = useLab('linac')

const T = {
  gantry: t('Ъгъл на гентрито', 'Gantry angle'),
  open: t('отворено поле', 'open field'),
  fx: t('фракции', 'fractions'),
  perFx: t('на фракция', 'per fraction'),
  planView: t('Аксиален срез с дозата', 'Axial slice with dose'),
  clickHint: t('Кликни около пациента, за да добавиш поле от тази посока. Цветовете показват % от предписаната доза.', 'Click around the patient to add a beam from that direction. Colours show % of the prescribed dose.'),
  addBeam: t('Добави поле', 'Add beam'),
  box: t('Кутия (4)', 'Box (4)'),
  arc: t('Дъга (9)', 'Arc (9)'),
  clear: t('Изчисти', 'Clear'),
  weight: t('Тегло', 'Weight'),
  remove: t('Премахни', 'Remove'),
  wedge: t('Клин', 'Wedge'),
  mlc: t('MLC по формата на тумора', 'MLC shaped to the tumour'),
  hot: t('Гореща точка', 'Hot spot'),
  dvh: t('Хистограма доза–обем', 'Dose–volume histogram'),
  deliver: t('Облъчи', 'Deliver'),
  theoryTitle: t('Как работи', 'How it works'),
  th1: t('Линейният ускорител ускорява електрони до 6–18 MeV във вълновод. Те удрят волфрамова мишена и създават спирачно (bremsstrahlung) рентгеново лъчение. Изравняващ филтър и колиматори оформят снопа.', 'The linac accelerates electrons to 6–18 MeV in a waveguide. They hit a tungsten target and produce bremsstrahlung X-rays; a flattening filter and collimators shape the beam.'),
  th2: t('Дълбочинната доза (PDD) расте в зоната на натрупване и достига максимум при dmax (≈1,5 cm за 6 MV, ≈3 cm за 15 MV). Така кожата е защитена. След това дозата намалява експоненциално. Гентрито се върти около изоцентъра на 100 cm от източника (SAD).', 'Percentage depth dose rises through the build-up region to dmax (≈1.5 cm at 6 MV, ≈3 cm at 15 MV), which spares the skin, then falls exponentially. The gantry rotates around the isocentre 100 cm from the source (SAD).'),
  th3: t('Едно поле дава горещ вход и студен изход. Няколко кръстосани полета събират висока доза само в тумора. Многолистовият колиматор (MLC) следва контура на тумора. IMRT и VMAT модулират интензитета, за да щадят рисковите органи.', 'A single beam gives a hot entrance and a cold exit. Several crossing beams concentrate high dose only in the tumour. The MLC follows the tumour outline, and IMRT and VMAT modulate intensity to spare organs at risk.'),
  th4: t('DVH показва какъв процент от обема на всяка структура получава поне дадена доза. Целта е PTV с почти 100 % обем на 95 % от дозата и криви на органите, които падат бързо.', 'The DVH shows what percentage of each structure’s volume gets at least a given dose. The aim is a PTV with nearly 100 % of its volume at 95 % of the dose, and organ curves that drop quickly.')
}

const host = ref(null)
const planCv = ref(null)
const dvhCv = ref(null)
let sim = null
const planId = ref('prostate')
const plan = computed(() => PLANS.find((p) => p.id === planId.value))
const beams = ref([])
const sel = ref(-1)
const gantry = ref(0)
const energy = ref('6MV')
const conform = ref(true)
const delivering = ref(false)
const angle = ref(0)
const result = shallowRef(computeDose(plan.value, [], {}))
let uid = 0
let ran = false

const WEDGES = [-60, -45, -30, -15, 0, 15, 30, 45, 60].map((v) => ({ value: v, label: v ? `◢ ${v > 0 ? '+' : '−'}${Math.abs(v)}°` : '—' }))
const oarName = (id) => plan.value.oars.find((o) => o.id === id)?.name
function addBeam(a) {
  a = ((Math.round(a / 5) * 5) % 360 + 360) % 360
  if (beams.value.some((b) => Math.abs(((b.angle - a + 540) % 360) - 180) < 5)) return
  if (beams.value.length >= 9) return
  beams.value.push({ id: ++uid, angle: a, weight: 1, wedge: 0 })
  sel.value = beams.value.length - 1
}
function preset(angles) {
  beams.value = angles.map((a) => ({ id: ++uid, angle: a, weight: 1, wedge: 0 }))
  sel.value = -1
}
function selectPlan(id) {
  planId.value = id
  beams.value = []
  sim?.setPlan(plan.value)
  update()
}

function update() {
  result.value = computeDose(plan.value, beams.value, { energy: energy.value, conform: conform.value })
  const w = apertureWidth(plan.value, conform.value)
  sim?.setAperture(w)
  sim?.setPlanBeams(beams.value, w, sel.value)
  sim?.setDose(result.value)
  drawPlan()
  drawDvh()
}
watch([beams, energy, conform, sel], update, { deep: true })
watch(gantry, (a) => {
  if (!delivering.value) sim?.setAngle(a)
  drawPlan()
})

// ── 2D plan view ──
let geom = null
function drawPlan() {
  const cv = planCv.value
  if (!cv) return
  const W = cv.clientWidth || 320
  const H = Math.round(W * 0.72)
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = W * dpr
  cv.height = H * dpr
  cv.style.height = H + 'px'
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const p = plan.value
  const r = result.value
  const ext = p.body.extra || []
  const hx = Math.max(p.body.a, ...ext.map((e) => Math.abs(e.x) + e.a))
  const hy = Math.max(p.body.b, ...ext.map((e) => Math.abs(e.y) + e.b))
  const s = Math.min(W / (2 * hx + 12), H / (2 * hy + 12))
  const cx = W / 2
  const cy = H / 2
  const X = (x) => cx + x * s
  const Y = (y) => cy - y * s
  geom = { X, Y, s, cx, cy }
  g.fillStyle = '#061217'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#1c3138'
  for (const e of [{ x: 0, y: 0, a: p.body.a, b: p.body.b }, ...(p.body.extra || [])]) {
    g.beginPath()
    g.ellipse(X(e.x), Y(e.y), e.a * s, e.b * s, 0, 0, Math.PI * 2)
    g.fill()
  }
  // dose wash
  const off = document.createElement('canvas')
  off.width = r.nx
  off.height = r.ny
  const og = off.getContext('2d')
  const img = og.createImageData(r.nx, r.ny)
  for (let j = 0; j < r.ny; j++) {
    for (let i = 0; i < r.nx; i++) {
      const k = j * r.nx + i
      if (!r.body[k] || r.dose[k] < 10) continue
      const o = ((r.ny - 1 - j) * r.nx + i) * 4
      const [cr, cg, cb] = jet(r.dose[k] / 110)
      img.data[o] = cr
      img.data[o + 1] = cg
      img.data[o + 2] = cb
      img.data[o + 3] = 120 + Math.min(110, r.dose[k])
    }
  }
  og.putImageData(img, 0, 0)
  g.imageSmoothingEnabled = true
  g.drawImage(off, X(r.x0), Y(r.y0 + r.ny * 0.5), r.nx * 0.5 * s, r.ny * 0.5 * s)
  // 95 % isodose (dotted)
  g.fillStyle = '#ffffff'
  for (let j = 1; j < r.ny - 1; j++) {
    for (let i = 1; i < r.nx - 1; i++) {
      const k = j * r.nx + i
      if (r.dose[k] >= 95 && (r.dose[k - 1] < 95 || r.dose[k + 1] < 95 || r.dose[k - r.nx] < 95 || r.dose[k + r.nx] < 95)) {
        g.fillRect(X(r.x0 + (i + 0.5) * 0.5) - 0.8, Y(r.y0 + (j + 0.5) * 0.5) - 0.8, 1.6, 1.6)
      }
    }
  }
  // structures
  g.lineWidth = 2
  for (const o of p.oars) {
    g.beginPath()
    g.ellipse(X(o.x), Y(o.y), o.rx * s, o.ry * s, 0, 0, Math.PI * 2)
    g.strokeStyle = o.color
    g.stroke()
  }
  g.beginPath()
  g.arc(X(p.ptv.x), Y(p.ptv.y), p.ptv.r * s, 0, Math.PI * 2)
  g.strokeStyle = '#ff4d6d'
  g.setLineDash([])
  g.stroke()
  // beams
  const w = apertureWidth(p, conform.value)
  // beam start on an ellipse just outside the body, so lines and labels stay on the canvas
  const reach = (sx, sy) => {
    // distance from the isocentre along (sx, sy) to an ellipse 3 cm outside the skin
    const A = hx + 3
    const Bb = hy + 3
    const qa = (sx / A) ** 2 + (sy / Bb) ** 2
    const qb = 2 * ((p.ptv.x * sx) / (A * A) + (p.ptv.y * sy) / (Bb * Bb))
    const qc = (p.ptv.x / A) ** 2 + (p.ptv.y / Bb) ** 2 - 1
    return (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa)
  }
  const drawBeam = (a, color, dash, label, wedge = 0) => {
    const th = (a * Math.PI) / 180
    const sx = Math.sin(th)
    const sy = Math.cos(th)
    const px = -sy
    const py = sx
    const R = reach(sx, sy)
    g.strokeStyle = color
    g.setLineDash(dash)
    g.lineWidth = 1.5
    for (const side of [-1, 1]) {
      g.beginPath()
      g.moveTo(X(p.ptv.x + sx * R + px * side * (w / 2)), Y(p.ptv.y + sy * R + py * side * (w / 2)))
      g.lineTo(X(p.ptv.x - sx * 6 + px * side * (w / 2)), Y(p.ptv.y - sy * 6 + py * side * (w / 2)))
      g.stroke()
    }
    if (wedge) {
      // wedge drawn at the beam entry: thick end where the intensity is lowest
      const thick = wedge > 0 ? -1 : 1
      const bx = p.ptv.x + sx * (R - 1)
      const by = p.ptv.y + sy * (R - 1)
      const hgt = 0.6 + 1.4 * Math.tan((Math.abs(wedge) * Math.PI) / 180) * 0.6
      g.setLineDash([])
      g.beginPath()
      g.moveTo(X(bx + px * (w / 2) * thick), Y(by + py * (w / 2) * thick))
      g.lineTo(X(bx - px * (w / 2) * thick), Y(by - py * (w / 2) * thick))
      g.lineTo(X(bx + px * (w / 2) * thick + sx * hgt), Y(by + py * (w / 2) * thick + sy * hgt))
      g.closePath()
      g.fillStyle = color
      g.fill()
    }
    if (label) {
      g.setLineDash([])
      g.fillStyle = color
      g.font = '600 11px Onest Variable, sans-serif'
      g.textAlign = 'center'
      g.fillText(label, Math.min(W - 16, Math.max(16, X(p.ptv.x + sx * (R + 1.8)))), Math.min(H - 6, Math.max(12, Y(p.ptv.y + sy * (R + 1.8)) + 4)))
    }
  }
  beams.value.forEach((b, i) => drawBeam(b.angle, i === sel.value ? '#ffd166' : 'rgba(127,230,214,0.85)', [], `${b.angle}°`, b.wedge))
  drawBeam(gantry.value, 'rgba(255,255,255,0.35)', [4, 4], '')
  g.setLineDash([])
}
function onPlanClick(e) {
  if (!geom || delivering.value) return
  const rect = planCv.value.getBoundingClientRect()
  const x = (e.clientX - rect.left - geom.cx) / geom.s - plan.value.ptv.x
  const y = -(e.clientY - rect.top - geom.cy) / geom.s - plan.value.ptv.y
  const a = (Math.atan2(x, y) * 180) / Math.PI
  gantry.value = ((Math.round(a / 5) * 5) % 360 + 360) % 360
  addBeam(gantry.value)
}

// ── DVH ──
function drawDvh() {
  const cv = dvhCv.value
  if (!cv) return
  const W = cv.clientWidth || 320
  const H = 170
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = W * dpr
  cv.height = H * dpr
  cv.style.height = H + 'px'
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const L = 32
  const B = 22
  const pw = W - L - 8
  const ph = H - B - 8
  g.clearRect(0, 0, W, H)
  g.strokeStyle = 'rgba(126,220,204,0.18)'
  g.fillStyle = 'rgba(160,190,195,0.9)'
  g.font = '11px Onest Variable, sans-serif'
  g.lineWidth = 1
  for (let d = 0; d <= 120; d += 20) {
    const x = L + (d / 120) * pw
    g.beginPath()
    g.moveTo(x, 8)
    g.lineTo(x, 8 + ph)
    g.stroke()
    g.textAlign = 'center'
    g.fillText(`${d}%`, x, H - 6)
  }
  for (let v = 0; v <= 100; v += 50) {
    const y = 8 + ph - (v / 100) * ph
    g.textAlign = 'right'
    g.fillText(`${v}`, L - 4, y + 4)
  }
  const ids = ['ptv', ...plan.value.oars.map((o) => o.id)]
  const colors = { ptv: '#ff4d6d' }
  plan.value.oars.forEach((o) => (colors[o.id] = o.color))
  const h = dvh(result.value, ids)
  for (const id of ids) {
    g.beginPath()
    h[id].forEach((v, b) => {
      const x = L + ((b * 2) / 120) * pw
      const y = 8 + ph - (v / 100) * ph
      b ? g.lineTo(x, y) : g.moveTo(x, y)
    })
    g.strokeStyle = colors[id]
    g.lineWidth = id === 'ptv' ? 2.5 : 1.8
    g.stroke()
  }
}

// ── delivery ──
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function deliver() {
  if (!beams.value.length || delivering.value) return
  delivering.value = true
  const final = computeDose(plan.value, beams.value, { energy: energy.value, conform: conform.value })
  const active = beams.value.filter((b) => b.weight > 0)
  for (let i = 0; i < active.length; i++) {
    sim.setAngle(active[i].angle)
    for (let n = 0; n < 80 && Math.abs(((sim.angle - active[i].angle + 540) % 360) - 180) > 1; n++) await sleep(50)
    sim.pulse()
    const part = computeDose(plan.value, active.slice(0, i + 1), { energy: energy.value, conform: conform.value, scaleOverride: final.scale })
    sim.setDose(part)
    await sleep(900)
  }
  sim.setDose(final)
  delivering.value = false
  const m = final.metrics
  if (!ran) {
    ran = true
    run()
  }
  if (m.ok) {
    if (!award(plan.value.id, t(`План „${tx(plan.value.name)}“ е одобрен от физика!`, `Plan “${tx(plan.value.name)}” approved by the physicist!`))) feedback(true, t('Планът отговаря на всички ограничения.', 'The plan meets every constraint.'))
  } else {
    const why = m.v95 < LIMITS.v95 ? t(`Туморът не е покрит: V95 < ${LIMITS.v95} %.`, `The tumour is not covered: V95 < ${LIMITS.v95} %.`) : m.hot > LIMITS.hot ? t('Има гореща точка над 112 %. Добави или преразпредели полетата.', 'There is a hot spot above 112 %. Add or rebalance beams.') : t(`Превишено ограничение: ${tx(oarName(m.oars.find((o) => !o.ok).id))}.`, `Constraint exceeded: ${tx(oarName(m.oars.find((o) => !o.ok).id))}.`)
    feedback(false, why)
  }
}

let raf = 0
function pollAngle() {
  if (sim) angle.value = sim.angle
  raf = requestAnimationFrame(pollAngle)
}
const onResize = () => {
  drawPlan()
  drawDvh()
}
onMounted(async () => {
  sim = createLinacScene(host.value)
  sim.setPlan(plan.value)
  await nextTick()
  update()
  pollAngle()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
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
}
.hud-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(4, 17, 15, 0.85);
  border: 1px solid #12302a;
  color: #cfe9e4;
  font: 600 0.8125rem/1.2 var(--font-body);
  b {
    color: #3ddc84;
    font-variant-numeric: tabular-nums;
  }
  &.beam-on {
    color: #fff;
    background: #c62839;
    border-color: #ff6b7a;
    animation: pulse 0.8s ease-in-out infinite alternate;
  }
}
@keyframes pulse {
  to {
    opacity: 0.6;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hud-pill.beam-on {
    animation: none;
  }
}
.plan-cv,
.dvh-cv {
  display: block;
  width: 100%;
  border-radius: 12px;
}
.plan-cv {
  cursor: crosshair;
}
.beam-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: grid;
  gap: 4px;
  li {
    display: grid;
    grid-template-columns: 44px 1fr 30px 74px 30px;
    align-items: center;
    gap: 8px;
    padding: 2px 8px;
    border-radius: 10px;
    background: var(--bg-2);
    &.sel {
      outline: 1px solid #ffd166;
    }
  }
  &__angle {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  &__w {
    font-variant-numeric: tabular-nums;
    color: var(--muted);
    font-size: 0.8125rem;
  }
  &__wedge {
    font-size: 0.8125rem;
    :deep(.q-field__native) {
      min-height: 28px;
      padding: 0;
    }
  }
}
.star-on {
  color: #ffd166;
}
.star-off {
  opacity: 0.4;
}
</style>
