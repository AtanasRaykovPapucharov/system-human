<template>
  <LabShell :title="$t('lab.sims.ct.name')" icon="sym_r_donut_large" :stars="stars">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <span class="hud-pill">{{ tx(T.proj) }} <b>{{ acquired }}/{{ K }}</b></span>
        <span class="hud-pill">{{ mAs }} mAs · 120 kVp</span>
      </div>
    </template>

    <section class="lab-card">
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.projections) }} <b>{{ K }}</b></span>
        <div class="seg">
          <q-btn v-for="k in [12, 30, 90, 180]" :key="k" dense no-caps unelevated :outline="K !== k" color="primary" :label="String(k)" :disable="scanning" @click="K = k" />
        </div>
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.current) }} <b>{{ mAs }} mAs</b></span>
        <q-slider v-model="mAs" :min="25" :max="400" :step="25" color="primary" :disable="scanning" :aria-label="tx(T.current)" />
      </div>
      <div class="row q-gutter-sm q-mt-xs">
        <q-btn unelevated no-caps color="primary" icon="sym_r_play_arrow" :label="tx(T.scan)" :loading="scanning" @click="scan" />
        <q-btn outline no-caps icon="sym_r_person" :label="tx(T.newPatient)" :disable="scanning" @click="newPatient" />
      </div>
    </section>

    <dl class="readout">
      <div><dt>CTDIvol</dt><dd>{{ dose.ctdi.toFixed(1) }}<small>mGy</small></dd></div>
      <div><dt>DLP</dt><dd>{{ dose.dlp.toFixed(0) }}<small>mGy·cm</small></dd></div>
      <div :class="dose.e > 10 ? 'warn' : ''"><dt>{{ tx(T.effective) }}</dt><dd>≈ {{ dose.e.toFixed(1) }}<small>mSv</small></dd></div>
    </dl>

    <section class="lab-card">
      <div class="row items-center justify-between q-mb-sm">
        <q-btn-toggle v-model="recon" no-caps unelevated dense toggle-color="primary" :options="reconOpts" />
        <span class="t-small t-muted">{{ probe }}</span>
      </div>
      <div class="images">
        <figure>
          <canvas ref="imgCv" width="256" height="256" class="img-cv" :class="{ hunt: task !== 'none' }" @click="onImageClick" />
          <figcaption class="t-small t-muted">{{ tx(T.image) }}</figcaption>
        </figure>
        <figure>
          <canvas ref="sinoCv" width="128" height="180" class="sino-cv" />
          <figcaption class="t-small t-muted">{{ tx(T.sinogram) }}</figcaption>
        </figure>
      </div>
      <div class="seg q-mt-sm">
        <q-btn v-for="w in WINDOWS" :key="w.id" dense no-caps unelevated :outline="!(win.w === w.w && win.l === w.l)" color="primary" @click="setWindow(w)">{{ tx(w.name) }} <small class="q-ml-xs">{{ w.w }}/{{ w.l }}</small></q-btn>
      </div>
      <div class="row q-col-gutter-md">
        <div class="col-6 lab-field">
          <span class="lab-field__label">W <b>{{ win.w }}</b></span>
          <q-slider v-model="win.w" :min="50" :max="2500" :step="10" dense color="primary" aria-label="Window width" />
        </div>
        <div class="col-6 lab-field">
          <span class="lab-field__label">L <b>{{ win.l }}</b></span>
          <q-slider v-model="win.l" :min="-1000" :max="1000" :step="10" dense color="primary" aria-label="Window level" />
        </div>
      </div>
    </section>

    <section class="lab-card challenge">
      <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.tasks) }}</h2>
      <div class="seg q-mt-sm">
        <q-btn no-caps unelevated :outline="task !== 'hu'" color="amber-9" :label="tx(T.huTask)" @click="startHu" />
        <q-btn no-caps unelevated :outline="task !== 'lesion'" color="amber-9" :label="tx(T.lesionTask)" @click="task = task === 'lesion' ? 'none' : 'lesion'" />
      </div>
      <p v-if="task === 'hu'" class="t-body q-mt-sm q-mb-none">{{ tx(T.huPrompt) }} <b class="hu-target">{{ TISSUES[huTarget].hu }} HU</b> · {{ huScore }}/3</p>
      <p v-else-if="task === 'lesion'" class="t-small q-mt-sm q-mb-none">{{ tx(T.lesionPrompt) }}</p>
      <ul class="goals q-mt-md">
        <li v-for="g in goals" :key="g.id" :class="{ done: has(g.id) }"><q-icon name="sym_r_star" size="20px" /><span>{{ tx(g.label) }}</span></li>
      </ul>
    </section>

    <section class="lab-card lab-theory">
      <h2 class="t-h3">{{ tx(T.theoryTitle) }}</h2>
      <p>{{ tx(T.th1) }}</p>
      <span class="formula">I = I₀·e<sup>−∫μ dl</sup> → p = ln(I₀/I) = ∫μ dl</span>
      <p>{{ tx(T.th2) }}</p>
      <span class="formula">HU = 1000 · (μ − μ<sub>вода</sub>) / μ<sub>вода</sub></span>
      <p class="q-mb-none">{{ tx(T.th3) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab } from 'src/composables/useLab'
import { N, PX, TISSUES, WINDOWS, LESION_SPOTS, LESION_R, makePhantom, project, filter, backproject, toHU, ctDose } from 'src/lab/ct'
import { createCtScene } from 'src/three/lab/ctScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'CtLab' })
const { stars, has, award, run, feedback, tx } = useLab('ct')

const T = {
  proj: t('Проекции', 'Projections'),
  projections: t('Брой проекции (180°)', 'Number of projections (180°)'),
  current: t('Ток × време', 'Tube current × time'),
  scan: t('Сканирай', 'Scan'),
  newPatient: t('Нов пациент', 'New patient'),
  effective: t('Ефективна доза', 'Effective dose'),
  bp: t('Обратна проекция', 'Back projection'),
  fbp: t('Филтрирана (FBP)', 'Filtered (FBP)'),
  image: t('Аксиален срез', 'Axial slice'),
  sinogram: t('Синограма', 'Sinogram'),
  tasks: t('Задачи', 'Tasks'),
  huTask: t('Познай по HU', 'Guess by HU'),
  lesionTask: t('Търси лезия', 'Find the lesion'),
  huPrompt: t('Кликни върху тъкан с плътност около', 'Click a tissue with a density of about'),
  lesionPrompt: t('В черния дроб има малка киста (≈ 20 HU срещу ≈ 60 HU за черния дроб). Намери я и кликни върху нея. Помага: повече mAs, 180 проекции, FBP и тесен прозорец.', 'There is a small cyst in the liver (≈ 20 HU against ≈ 60 HU for liver). Find it and click on it. It helps to use more mAs, 180 projections, FBP and a narrow window.'),
  theoryTitle: t('Как работи', 'How it works'),
  th1: t('Рентгеновата тръба и детекторите се въртят около пациента. Всеки детектор мери отслабването по своя лъч – линейния интеграл на коефициента на отслабване μ. Всички проекции заедно образуват синограмата.', 'The X-ray tube and detectors rotate around the patient. Each detector measures attenuation along its ray – the line integral of the attenuation coefficient μ. Together the projections form the sinogram.'),
  th2: t('Обикновената обратна проекция дава размазан образ (1/r). Рамповият филтър (FBP) възстановява остротата. При малко проекции се появяват ивици. Накрая μ се превръща в числа на Хаунсфийлд.', 'Plain back projection gives a 1/r blur; the ramp filter (FBP) restores sharpness. With few projections streaks appear. Finally μ is converted to Hounsfield units.'),
  th3: t('Шумът намалява като 1/√mAs, а дозата расте линейно с mAs. Това е компромисът ALARA. Прозорецът (W/L) не променя данните – само как ги виждаме.', 'Noise falls as 1/√mAs while dose rises linearly with mAs – the ALARA trade-off. The window (W/L) does not change the data, only how we see it.')
}
const reconOpts = computed(() => [
  { value: 'bp', label: tx(T.bp) },
  { value: 'fbp', label: tx(T.fbp) }
])
const goals = [
  { id: 'fbp', label: t('Сканирай с ≥ 90 проекции и сравни обратна проекция с FBP', 'Scan with ≥ 90 projections and compare back projection with FBP') },
  { id: 'hu', label: t('Разпознай 3 тъкани по числото на Хаунсфийлд', 'Identify 3 tissues by their Hounsfield number') },
  { id: 'lesion', label: t('Открий кистата в черния дроб', 'Find the cyst in the liver') }
]

const host = ref(null)
const imgCv = ref(null)
const sinoCv = ref(null)
let sim = null
const K = ref(90)
const mAs = ref(100)
const recon = ref('fbp')
const scanning = ref(false)
const acquired = ref(0)
const win = reactive({ w: 400, l: 40 })
const probe = ref('')
const task = ref('none')
const huTarget = ref('fat')
const huScore = ref(0)
const dose = computed(() => ctDose(mAs.value))
let lesion = LESION_SPOTS[Math.floor(Math.random() * LESION_SPOTS.length)]
let phantom = makePhantom(lesion)
let accBP = new Float32Array(N * N)
let accFBP = new Float32Array(N * N)
let sino = []
let complete = false
let scanK = 0
const seen = { bp: false, fbp: false }
let runs = 0

function setWindow(w) {
  win.w = w.w
  win.l = w.l
}
function newPatient() {
  lesion = LESION_SPOTS[Math.floor(Math.random() * LESION_SPOTS.length)]
  phantom = makePhantom(lesion)
  accBP = new Float32Array(N * N)
  accFBP = new Float32Array(N * N)
  sino = []
  acquired.value = 0
  complete = false
  probe.value = ''
  draw()
}

async function scan() {
  if (scanning.value) return
  newScan()
  scanning.value = true
  sim?.setSpinning(true)
  const total = K.value
  scanK = total
  const perFrame = Math.max(1, Math.ceil(total / 90))
  await new Promise((resolve) => {
    const step = () => {
      for (let n = 0; n < perFrame && acquired.value < total; n++) {
        const k = acquired.value
        const th = (k * Math.PI) / total
        const p = project(phantom.mu, th, { mAs: mAs.value })
        sino.push(p)
        backproject(accBP, p, th)
        backproject(accFBP, filter(p), th)
        acquired.value++
      }
      draw()
      if (acquired.value < total) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
  scanning.value = false
  sim?.setSpinning(false)
  complete = true
  seen.bp = recon.value === 'bp'
  seen.fbp = recon.value === 'fbp'
  if (runs < 3) {
    runs++
    run()
  }
}
function newScan() {
  accBP = new Float32Array(N * N)
  accFBP = new Float32Array(N * N)
  sino = []
  acquired.value = 0
  complete = false
}

watch(recon, (r) => {
  if (complete && scanK >= 90) {
    seen[r] = true
    if (seen.bp && seen.fbp) award('fbp', t('Филтърът превръща размазания образ в остър – това е FBP!', 'The filter turns a blurred image into a sharp one – that is FBP!'))
  }
  draw()
})
watch(win, draw)

/** Image in HU (FBP) or a normalised blur (BP). */
function currentImage() {
  const k = Math.max(1, acquired.value)
  if (recon.value === 'fbp') return { hu: toHU(accFBP, k), norm: false }
  return { hu: accBP, norm: true }
}

function draw() {
  const cv = imgCv.value
  if (!cv) return
  const g = cv.getContext('2d')
  const img = g.createImageData(N, N)
  const { hu, norm } = currentImage()
  let lo = win.l - win.w / 2
  let hi = win.l + win.w / 2
  if (norm) {
    lo = Infinity
    hi = -Infinity
    for (const v of hu) {
      if (v < lo) lo = v
      if (v > hi) hi = v
    }
    if (hi <= lo) hi = lo + 1
  }
  for (let i = 0; i < N * N; i++) {
    const v = acquired.value ? Math.max(0, Math.min(255, ((hu[i] - lo) / (hi - lo)) * 255)) : 0
    img.data[i * 4] = v
    img.data[i * 4 + 1] = v
    img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  const off = document.createElement('canvas')
  off.width = off.height = N
  off.getContext('2d').putImageData(img, 0, 0)
  g.imageSmoothingEnabled = true
  g.drawImage(off, 0, 0, cv.width, cv.height)
  sim?.setSlice(cv)
  // sinogram
  const sc = sinoCv.value
  if (!sc) return
  const sg = sc.getContext('2d')
  sg.fillStyle = '#000'
  sg.fillRect(0, 0, sc.width, sc.height)
  if (!sino.length) return
  const rows = scanK || K.value
  const simg = sg.createImageData(N, rows)
  let max = 0
  for (const p of sino) for (const v of p) if (v > max) max = v
  sino.forEach((p, r) => {
    for (let d = 0; d < N; d++) {
      const v = Math.max(0, Math.min(255, (p[d] / max) * 255))
      const o = (r * N + d) * 4
      simg.data[o] = v * 0.75
      simg.data[o + 1] = v
      simg.data[o + 2] = v
      simg.data[o + 3] = 255
    }
  })
  const so = document.createElement('canvas')
  so.width = N
  so.height = rows
  so.getContext('2d').putImageData(simg, 0, 0)
  sg.imageSmoothingEnabled = false
  sg.drawImage(so, 0, 0, sc.width, sc.height)
}

function pixelAt(e) {
  const rect = imgCv.value.getBoundingClientRect()
  const i = Math.floor(((e.clientX - rect.left) / rect.width) * N)
  const j = Math.floor(((e.clientY - rect.top) / rect.height) * N)
  return { i: Math.max(0, Math.min(N - 1, i)), j: Math.max(0, Math.min(N - 1, j)) }
}
function startHu() {
  if (task.value === 'hu') {
    task.value = 'none'
    return
  }
  task.value = 'hu'
  nextHu()
}
function nextHu() {
  const pool = ['fat', 'bone', 'air', 'liver', 'csf'].filter((x) => x !== huTarget.value)
  huTarget.value = pool[Math.floor(Math.random() * pool.length)]
}
function onImageClick(e) {
  if (!acquired.value) return
  const { i, j } = pixelAt(e)
  const k = j * N + i
  const { hu } = currentImage()
  const label = phantom.label[k]
  probe.value = recon.value === 'fbp' ? `${Math.round(hu[k])} HU` : tx(t('HU не са верни без филтър', 'HU are not valid without the filter'))
  if (task.value === 'hu') {
    if (recon.value !== 'fbp' || !complete) return feedback(false, t('Първо направи пълен скан с FBP.', 'Do a full FBP scan first.'))
    const ok = Math.abs(TISSUES[label].hu - TISSUES[huTarget.value].hu) <= 15
    feedback(ok, ok ? t(`Да! ${tx(TISSUES[label].name)} ≈ ${TISSUES[label].hu} HU`, `Yes! ${tx(TISSUES[label].name)} ≈ ${TISSUES[label].hu} HU`) : t(`Това е ${tx(TISSUES[label].name)} (${TISSUES[label].hu} HU).`, `That is ${tx(TISSUES[label].name)} (${TISSUES[label].hu} HU).`))
    if (ok) {
      huScore.value++
      if (huScore.value >= 3) {
        award('hu', t('Познаваш скалата на Хаунсфийлд!', 'You know the Hounsfield scale!'))
        task.value = 'none'
        huScore.value = 0
      } else nextHu()
    }
  } else if (task.value === 'lesion') {
    if (recon.value !== 'fbp' || !complete) return feedback(false, t('Първо направи пълен скан с FBP.', 'Do a full FBP scan first.'))
    const x = (i + 0.5 - N / 2) * PX
    const y = (N / 2 - j - 0.5) * PX
    const dist = Math.hypot(x - lesion[0], y - lesion[1])
    if (dist <= LESION_R + 0.8) {
      award('lesion', t('Кистата е открита! Ниският контраст изисква нисък шум и тесен прозорец.', 'Cyst found! Low contrast needs low noise and a narrow window.')) || feedback(true, t('Точно там е.', 'That is exactly where it is.'))
      task.value = 'none'
    } else feedback(false, t('Не е тук. Опитай с по-тесен прозорец.', 'Not here. Try a narrower window.'))
  }
}

onMounted(() => {
  sim = createCtScene(host.value)
  draw()
})
onBeforeUnmount(() => sim?.dispose())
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
}
.images {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 10px;
  figure {
    margin: 0;
  }
}
.img-cv,
.sino-cv {
  display: block;
  width: 100%;
  border-radius: 10px;
  background: #000;
}
.img-cv {
  aspect-ratio: 1;
  cursor: crosshair;
  &.hunt {
    outline: 2px solid #ffb300;
  }
}
.sino-cv {
  height: calc(100% - 22px);
  image-rendering: pixelated;
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
.hu-target {
  color: #ffd166;
  font-variant-numeric: tabular-nums;
}
</style>
