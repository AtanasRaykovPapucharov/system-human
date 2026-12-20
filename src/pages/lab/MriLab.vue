<template>
  <LabShell :title="$t('lab.sims.mri.name')" icon="sym_r_neurology" :stars="stars">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <span class="hud-pill">B₀ <b>{{ b0 }} T</b></span>
        <span class="hud-pill">f₀ <b>{{ f0.toFixed(2) }} MHz</b></span>
        <span class="hud-pill legend"><i class="m" /> M <i class="b" /> B₀</span>
      </div>
      <canvas ref="fidCv" class="fid-cv" :aria-label="tx(T.signal)" />
    </template>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.spins) }}</h2>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.field) }}</span>
        <div class="seg">
          <q-btn v-for="b in [0.5, 1.5, 3, 7]" :key="b" dense no-caps unelevated :outline="b0 !== b" color="primary" :label="`${b} T`" @click="b0 = b" />
        </div>
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.rfFreq) }} <b>{{ rf.toFixed(1) }} MHz</b></span>
        <q-slider v-model="rf" :min="10" :max="310" :step="0.1" color="primary" :aria-label="tx(T.rfFreq)" />
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.tissue) }}</span>
        <div class="seg">
          <q-btn v-for="ti in TISSUES" :key="ti.id" dense no-caps unelevated :outline="tissue !== ti.id" color="primary" :label="tx(ti.name)" @click="tissue = ti.id" />
        </div>
        <span class="t-small t-muted">T1 ≈ {{ tis.t1 }} ms · T2 ≈ {{ tis.t2 }} ms (1,5 T)</span>
      </div>
      <div class="row q-gutter-sm q-mt-sm">
        <q-btn unelevated no-caps color="primary" label="RF 90°" @click="fire(90)" />
        <q-btn outline no-caps color="primary" label="RF 180°" @click="fire(180)" />
        <q-toggle v-model="rotating" :label="tx(T.rotating)" />
      </div>
    </section>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.contrast) }}</h2>
      <div class="contrast">
        <canvas ref="brainCv" width="128" height="128" class="brain-cv" :aria-label="tx(T.contrast)" />
        <div>
          <div class="lab-field">
            <span class="lab-field__label">TR <b>{{ TR }} ms</b></span>
            <q-slider v-model="TR" :min="100" :max="5000" :step="50" color="primary" aria-label="TR" />
          </div>
          <div class="lab-field">
            <span class="lab-field__label">TE <b>{{ TE }} ms</b></span>
            <q-slider v-model="TE" :min="5" :max="200" :step="5" color="primary" aria-label="TE" />
          </div>
          <p class="weight-tag" :class="`w-${w}`">{{ tx(WLABEL[w]) }}</p>
        </div>
      </div>
      <div class="bars">
        <div v-for="ti in TISSUES" :key="ti.id" class="bar">
          <span class="bar__name t-small">{{ tx(ti.name) }}</span>
          <span class="bar__track"><span class="bar__fill" :style="{ width: (100 * sig[ti.id]) / sigMax + '%', background: ti.color }" /></span>
        </div>
      </div>
      <span class="formula lab-theory">S = PD · (1 − e<sup>−TR/T1</sup>) · e<sup>−TE/T2</sup></span>
    </section>

    <section class="lab-card">
      <h2 class="t-h3">{{ tx(T.goals) }}</h2>
      <ul class="goals q-mt-sm">
        <li v-for="g in goals" :key="g.id" :class="{ done: has(g.id) }"><q-icon name="sym_r_star" size="20px" /><span>{{ tx(g.label) }}</span></li>
      </ul>
    </section>

    <section class="lab-card lab-theory">
      <h2 class="t-h3">{{ tx(T.theoryTitle) }}</h2>
      <p>{{ tx(T.th1) }}</p>
      <span class="formula">f₀ = γ̄ · B₀ = 42,58 MHz/T · B₀</span>
      <p>{{ tx(T.th2) }}</p>
      <p>{{ tx(T.th3) }}</p>
      <p class="q-mb-none">{{ tx(T.th4) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab } from 'src/composables/useLab'
import { TISSUES } from 'src/data/physics'
import { N, larmor, signal, weighting, brainPhantom, LABELS } from 'src/lab/mri'
import { createMriScene } from 'src/three/lab/mriScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'MriLab' })
const { stars, has, award, run, feedback, tx } = useLab('mri')

const T = {
  signal: t('Сигнал: Mz и Mxy', 'Signal: Mz and Mxy'),
  spins: t('Спинове и резонанс', 'Spins and resonance'),
  field: t('Магнитно поле B₀', 'Magnetic field B₀'),
  rfFreq: t('Честота на RF импулса', 'RF pulse frequency'),
  tissue: t('Тъкан', 'Tissue'),
  rotating: t('Въртяща се система', 'Rotating frame'),
  contrast: t('Контраст на образа', 'Image contrast'),
  goals: t('Цели', 'Goals'),
  theoryTitle: t('Как работи', 'How it works'),
  th1: t('Протоните във водата и мазнините се държат като малки магнити. В поле B₀ те прецесират с Ларморовата честота и създават нетна намагнитеност M по посока на полето.', 'Protons in water and fat behave like tiny magnets. In the field B₀ they precess at the Larmor frequency and produce a net magnetisation M along the field.'),
  th2: t('RF импулс със същата честота (резонанс) завърта M в напречната равнина. Въртящата се Mxy индуцира сигнал в приемната намотка – свободно затихване на индукцията (FID).', 'An RF pulse at the same frequency (resonance) tips M into the transverse plane. The rotating Mxy induces a signal in the receive coil – the free induction decay (FID).'),
  th3: t('T1 е времето за възстановяване на Mz – взаимодействие спин–решетка. T2 е времето за загуба на фазова кохерентност в Mxy – взаимодействие спин–спин. Импулс 180° обръща фазите и създава спиново ехо.', 'T1 is the recovery time of Mz (spin–lattice); T2 is the loss of phase coherence in Mxy (spin–spin). A 180° pulse reverses the phases and creates a spin echo.'),
  th4: t('Кратки TR и TE дават T1-образ: мазнините са светли, ликворът е тъмен. Дълги TR и TE дават T2-образ: течностите и отокът са светли. Дълго TR с кратко TE дава протонна плътност. ЯМР не използва йонизиращо лъчение. Опасни са феромагнитните предмети и някои импланти, а RF нагрява тъканите (SAR).', 'Short TR and TE give a T1 image: fat is bright, CSF dark. Long TR and TE give a T2 image: fluid and oedema are bright. Long TR with short TE gives proton density. MRI uses no ionising radiation; the dangers are ferromagnetic objects, some implants and RF heating (SAR).')
}
const WLABEL = {
  T1: t('T1-претеглен образ', 'T1-weighted image'),
  T2: t('T2-претеглен образ', 'T2-weighted image'),
  PD: t('Протонна плътност (PD)', 'Proton density (PD)'),
  mixed: t('Смесен контраст', 'Mixed contrast')
}
const goals = [
  { id: 'larmor', label: t('Настрой RF на Ларморовата честота и наклони M на 90°', 'Tune the RF to the Larmor frequency and tip M by 90°') },
  { id: 't1', label: t('Направи T1-претеглен образ (тъмен ликвор, бяло вещество > сиво)', 'Make a T1-weighted image (dark CSF, white matter > grey)') },
  { id: 't2', label: t('Направи T2-претеглен образ (ярък ликвор)', 'Make a T2-weighted image (bright CSF)') }
]

const host = ref(null)
const fidCv = ref(null)
const brainCv = ref(null)
let sim = null
const b0 = ref(1.5)
const rf = ref(40)
const tissue = ref('wm')
const rotating = ref(false)
const TR = ref(2500)
const TE = ref(40)
const f0 = computed(() => larmor(b0.value))
const tis = computed(() => TISSUES.find((x) => x.id === tissue.value))
const sig = computed(() => Object.fromEntries(TISSUES.map((x) => [x.id, signal(x, TR.value, TE.value)])))
const sigMax = computed(() => Math.max(0.01, ...Object.values(sig.value)))
const w = computed(() => weighting(TR.value, TE.value))
const phantom = brainPhantom()
let ran = false

function fire(flip) {
  const df = rf.value - f0.value
  // resonance: full flip within ±0.3 MHz, a little within ±1 MHz, nothing beyond
  const eff = Math.abs(df) < 0.3 ? 1 : Math.abs(df) < 1 ? 0.3 : 0
  sim?.pulse(flip, eff)
  if (!eff) return feedback(false, t(`Няма резонанс: RF е ${rf.value.toFixed(1)} MHz, а протоните прецесират с ${f0.value.toFixed(1)} MHz.`, `No resonance: the RF is ${rf.value.toFixed(1)} MHz but the protons precess at ${f0.value.toFixed(1)} MHz.`))
  if (flip === 90 && eff === 1) award('larmor', t(`Резонанс! f₀ = 42,58 × ${b0.value} = ${f0.value.toFixed(1)} MHz`, `Resonance! f₀ = 42.58 × ${b0.value} = ${f0.value.toFixed(1)} MHz`))
  if (!ran) {
    ran = true
    run()
  }
  samples.length = 0
}

watch(b0, (b) => sim?.setB0(b))
watch(tis, (x) => sim?.setTissue(x.t1, x.t2))
watch(rotating, (v) => sim?.setRotating(v))
watch([TR, TE], () => {
  drawBrain()
  if (w.value === 'T1') award('t1', t('T1: кратко TR и TE – мазнината е светла, ликворът е тъмен.', 'T1: short TR and TE – fat bright, CSF dark.'))
  if (w.value === 'T2') award('t2', t('T2: дълго TR и TE – течностите светят.', 'T2: long TR and TE – fluids light up.'))
})

function drawBrain() {
  const cv = brainCv.value
  if (!cv) return
  const g = cv.getContext('2d')
  const img = g.createImageData(N, N)
  const max = sigMax.value
  for (let k = 0; k < N * N; k++) {
    const id = LABELS[phantom[k]]
    const v = id ? (sig.value[id] / max) * 255 : 0
    img.data[k * 4] = v
    img.data[k * 4 + 1] = v
    img.data[k * 4 + 2] = v
    img.data[k * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
}

// FID plot
const samples = []
function onSample(s) {
  samples.push(s)
  if (samples.length > 400) samples.shift()
}
let raf = 0
function drawFid() {
  raf = requestAnimationFrame(drawFid)
  const cv = fidCv.value
  if (!cv) return
  const W = cv.clientWidth
  const H = cv.clientHeight
  if (!W) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (cv.width !== W * dpr) {
    cv.width = W * dpr
    cv.height = H * dpr
  }
  const g = cv.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  g.fillStyle = 'rgba(4,17,15,0.85)'
  g.fillRect(0, 0, W, H)
  g.strokeStyle = 'rgba(126,220,204,0.2)'
  g.beginPath()
  g.moveTo(0, H / 2)
  g.lineTo(W, H / 2)
  g.stroke()
  const plot = (key, color) => {
    g.beginPath()
    samples.forEach((s, i) => {
      const x = (i / 400) * W
      const y = H / 2 - s[key] * (H / 2 - 6)
      i ? g.lineTo(x, y) : g.moveTo(x, y)
    })
    g.strokeStyle = color
    g.lineWidth = 2
    g.stroke()
  }
  plot('mz', '#5ec8ff')
  plot('mxy', '#3ddc84')
  g.font = '600 11px Onest Variable, sans-serif'
  g.fillStyle = '#5ec8ff'
  g.fillText('Mz', 8, 14)
  g.fillStyle = '#3ddc84'
  g.fillText('|Mxy|', 32, 14)
}

onMounted(() => {
  sim = createMriScene(host.value, { onSample })
  sim.setTissue(tis.value.t1, tis.value.t2)
  sim.setB0(b0.value)
  drawBrain()
  drawFid()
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
  b {
    color: #3ddc84;
    font-variant-numeric: tabular-nums;
  }
  &.legend i {
    display: inline-block;
    width: 10px;
    height: 3px;
    margin: 0 4px 3px 6px;
    &.m {
      background: #ffd166;
    }
    &.b {
      background: #5ec8ff;
    }
  }
}
.fid-cv {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  height: 90px;
  width: calc(100% - 24px);
  border-radius: 10px;
  border: 1px solid #12302a;
}
.contrast {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 12px;
  align-items: center;
}
.brain-cv {
  width: 140px;
  height: 140px;
  border-radius: 10px;
  background: #000;
}
.weight-tag {
  display: inline-block;
  margin: 6px 0 0;
  padding: 4px 10px;
  border-radius: 999px;
  font: 600 0.8125rem/1.3 var(--font-body);
  background: var(--bg-2);
  &.w-T1 {
    background: #2e5e8f;
    color: #fff;
  }
  &.w-T2 {
    background: #7b4fbf;
    color: #fff;
  }
  &.w-PD {
    background: #2e7d5b;
    color: #fff;
  }
}
.bars {
  display: grid;
  gap: 4px;
  margin: 10px 0;
}
.bar {
  display: grid;
  grid-template-columns: 110px 1fr;
  align-items: center;
  gap: 8px;
  &__track {
    height: 8px;
    border-radius: 4px;
    background: var(--bg-2);
    overflow: hidden;
  }
  &__fill {
    display: block;
    height: 100%;
    border-radius: 4px;
    transition: width 0.2s;
  }
}
</style>
