<template>
  <LabShell :title="$t('lab.sims.pet.name')" icon="sym_r_blur_on" :stars="stars">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <span class="hud-pill">¹⁸F-FDG · 511 keV</span>
        <span class="hud-pill">{{ tx(T.progress) }} <b>{{ Math.round(progress * 100) }}%</b></span>
        <span class="hud-pill legend"><i class="tr" /> {{ tx(T.trues) }} <i class="rn" /> {{ tx(T.randoms) }}</span>
      </div>
    </template>

    <section class="lab-card">
      <div class="row q-gutter-sm items-center">
        <q-btn unelevated no-caps color="primary" :icon="running ? 'sym_r_pause' : 'sym_r_play_arrow'" :label="tx(running ? T.pause : progress >= 1 ? T.again : T.acquire)" @click="toggle" />
        <q-btn outline no-caps icon="sym_r_person" :label="tx(T.newPatient)" @click="newPatient" />
        <q-toggle v-model="ac" :label="tx(T.ac)" />
      </div>
      <q-linear-progress :value="progress" color="primary" class="q-mt-sm" rounded />
    </section>

    <dl class="readout">
      <div><dt>{{ tx(T.trues) }}</dt><dd>{{ fmtK(counts.trues) }}</dd></div>
      <div class="warn"><dt>{{ tx(T.randoms) }}</dt><dd>{{ fmtK(counts.randoms) }}</dd></div>
      <div><dt>{{ tx(T.attenuated) }}</dt><dd>{{ fmtK(counts.attenuated) }}</dd></div>
    </dl>

    <section class="lab-card">
      <canvas ref="imgCv" width="256" height="256" class="img-cv" :aria-label="tx(T.image)" @click="onImageClick" />
      <p class="t-small t-muted q-mt-xs q-mb-none">{{ tx(T.clickHint) }}</p>
    </section>

    <section class="lab-card challenge">
      <h2 class="t-h3"><q-icon name="sym_r_target" /> {{ tx(T.decayTitle) }}</h2>
      <p class="t-small">{{ tx(decayQ.text) }}</p>
      <div class="seg">
        <q-btn v-for="o in decayQ.options" :key="o" no-caps unelevated :color="decayAns == null ? 'dark' : o === decayQ.answer ? 'positive' : o === decayAns ? 'negative' : 'dark'" :label="`${o} MBq`" :disable="decayAns != null" @click="answerDecay(o)" />
      </div>
      <q-btn v-if="decayAns != null" flat dense no-caps class="q-mt-sm" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newDecay" />
    </section>

    <section class="lab-card challenge">
      <h2 class="t-h3"><q-icon name="sym_r_target" /> SUV</h2>
      <p class="t-small">{{ tx(suvQ.text) }}</p>
      <span class="formula lab-theory">SUV = C<sub>tissue</sub> / (A<sub>inj</sub> / m)</span>
      <div class="seg q-mt-sm">
        <q-btn v-for="o in suvQ.options" :key="o" no-caps unelevated :color="suvAns == null ? 'dark' : o === suvQ.answer ? 'positive' : o === suvAns ? 'negative' : 'dark'" :label="o.toFixed(1)" :disable="suvAns != null" @click="answerSuv(o)" />
      </div>
      <q-btn v-if="suvAns != null" flat dense no-caps class="q-mt-sm" icon="sym_r_restart_alt" :label="tx(T.next)" @click="newSuv" />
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
      <span class="formula">e⁺ + e⁻ → γ (511 keV) + γ (511 keV)</span>
      <p>{{ tx(T.th2) }}</p>
      <span class="formula">A(t) = A₀ · (½)<sup>t / T½</sup>, T½(¹⁸F) = 109,8 min</span>
      <p class="q-mb-none">{{ tx(T.th3) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab, hot } from 'src/composables/useLab'
import { createPet, LESION_SITES, LESION_R, decay, suv } from 'src/lab/pet'
import { N, PX } from 'src/lab/ct'
import { createPetScene } from 'src/three/lab/petScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'PetLab' })
const { stars, has, award, run, feedback, tx } = useLab('pet')

const T = {
  progress: t('Сбор', 'Acquired'),
  trues: t('Истински', 'Trues'),
  randoms: t('Случайни', 'Randoms'),
  attenuated: t('Погълнати в тялото', 'Attenuated in body'),
  acquire: t('Започни сбор', 'Start acquisition'),
  pause: t('Пауза', 'Pause'),
  again: t('Нов сбор', 'New acquisition'),
  newPatient: t('Нов пациент', 'New patient'),
  ac: t('Корекция за отслабване (CT-AC)', 'Attenuation correction (CT-AC)'),
  image: t('PET образ', 'PET image'),
  clickHint: t('Кликни върху най-активното огнище (туморът), когато образът се избистри. Изключи корекцията за отслабване и виж как центърът на тялото потъмнява.', 'Click the most active focus (the tumour) once the image is clear. Switch off attenuation correction and watch the centre of the body darken.'),
  decayTitle: t('Разпад на ¹⁸F', '¹⁸F decay'),
  next: t('Друг въпрос', 'Another question'),
  goals: t('Цели', 'Goals'),
  theoryTitle: t('Как работи', 'How it works'),
  th1: t('FDG е глюкоза, белязана с ¹⁸F. Туморите поемат повече глюкоза. ¹⁸F излъчва позитрон, който изминава около милиметър и анихилира с електрон. Получават се два фотона по 511 keV в почти противоположни посоки.', 'FDG is glucose labelled with ¹⁸F, and tumours take up more glucose. ¹⁸F emits a positron that travels about a millimetre and annihilates with an electron, giving two 511 keV photons in almost opposite directions.'),
  th2: t('Два детектора, ударени в рамките на няколко наносекунди, определят линия на отговор (LOR). Милиони LOR се подреждат в синограма и се реконструират. Случайните съвпадения добавят шум. Отслабването в тялото потиска центъра, затова се коригира с CT.', 'Two detectors hit within a few nanoseconds define a line of response (LOR). Millions of LORs are binned into a sinogram and reconstructed. Random coincidences add noise; attenuation in the body suppresses the centre, so it is corrected using CT.'),
  th3: t('SUV нормира активността в тъканта спрямо инжектираната доза и теглото. SUV ≈ 1 означава равномерно разпределение. Стойности над ≈ 2,5 са подозрителни, но възпалението също може да е активно. Ефективната доза на PET/CT е около 25 mSv.', 'SUV normalises tissue activity to the injected dose and body weight. SUV ≈ 1 means even distribution; values above ≈ 2.5 are suspicious, though inflammation can also light up. A PET/CT gives roughly 25 mSv effective dose.')
}
const goals = [
  { id: 'hotspot', label: t('Открий туморното огнище на PET образа', 'Find the tumour focus on the PET image') },
  { id: 'decay', label: t('Изчисли разпада на ¹⁸F (T½ ≈ 110 мин)', 'Work out the decay of ¹⁸F (T½ ≈ 110 min)') },
  { id: 'suv', label: t('Изчисли SUV на лезия', 'Calculate the SUV of a lesion') }
]

const host = ref(null)
const imgCv = ref(null)
let sim = null
let lesion = LESION_SITES[Math.floor(Math.random() * LESION_SITES.length)]
let pet = createPet(lesion)
const counts = reactive({ trues: 0, randoms: 0, attenuated: 0 })
const running = ref(false)
const progress = ref(0)
const ac = ref(true)
const TOTAL = 2400000
const PER_SEC = 140000
let emitted = 0
let lastRecon = 0
let ran = false
const fmtK = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(0) + ' k' : String(n))

function toggle() {
  if (progress.value >= 1) {
    pet = createPet(lesion)
    emitted = 0
    progress.value = 0
  }
  running.value = !running.value
}
function newPatient() {
  lesion = LESION_SITES[Math.floor(Math.random() * LESION_SITES.length)]
  pet = createPet(lesion)
  emitted = 0
  progress.value = 0
  running.value = false
  Object.assign(counts, pet.counts)
  draw()
}

let raf = 0
let last = performance.now()
function loop(now) {
  raf = requestAnimationFrame(loop)
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (!running.value) return
  const n = Math.min(TOTAL - emitted, Math.round(PER_SEC * dt))
  let shown = 0
  for (let i = 0; i < n; i++) {
    const lor = pet.emit()
    // show a few of the detected pairs in 3D
    if (lor && shown < 2 && Math.random() < 0.02) {
      sim?.showLor(lor)
      shown++
    }
  }
  emitted += n
  progress.value = emitted / TOTAL
  Object.assign(counts, pet.counts)
  if (now - lastRecon > 600 || emitted >= TOTAL) {
    lastRecon = now
    draw()
  }
  if (emitted >= TOTAL) {
    running.value = false
    if (!ran) {
      ran = true
      run()
    }
  }
}

let image = null
function draw() {
  const cv = imgCv.value
  if (!cv) return
  const g = cv.getContext('2d')
  const img = g.createImageData(N, N)
  if (emitted > 0) {
    image = pet.reconstruct(ac.value)
    const sorted = Float32Array.from(image).sort()
    const hi = Math.max(1e-6, sorted[Math.floor(sorted.length * 0.997)])
    for (let k = 0; k < N * N; k++) {
      const [r, gg, b] = hot(Math.max(0, image[k]) / hi)
      img.data[k * 4] = r
      img.data[k * 4 + 1] = gg
      img.data[k * 4 + 2] = b
      img.data[k * 4 + 3] = 255
    }
  } else {
    for (let k = 0; k < N * N; k++) img.data[k * 4 + 3] = 255
  }
  const off = document.createElement('canvas')
  off.width = off.height = N
  off.getContext('2d').putImageData(img, 0, 0)
  g.imageSmoothingEnabled = true
  g.drawImage(off, 0, 0, cv.width, cv.height)
  sim?.setImage(cv)
}
watch(ac, draw)

function onImageClick(e) {
  if (progress.value < 0.25) return feedback(false, t('Събери повече съвпадения – образът е още твърде шумен.', 'Collect more coincidences – the image is still too noisy.'))
  const rect = imgCv.value.getBoundingClientRect()
  const x = (((e.clientX - rect.left) / rect.width) * N - N / 2) * PX
  const y = (N / 2 - ((e.clientY - rect.top) / rect.height) * N) * PX
  const d = Math.hypot(x - lesion[0], y - lesion[1])
  if (d <= LESION_R + 1.5) {
    award('hotspot', t('Огнището е открито – висок метаболизъм на глюкоза!', 'Focus found – high glucose metabolism!')) || feedback(true, t('Точно – това е туморът.', 'Exactly – that is the tumour.'))
  } else feedback(false, t('Това не е най-активното огнище. Сърцето и бъбреците също поемат FDG физиологично.', 'That is not the most active focus. The heart and kidneys also take up FDG normally.'))
}

// decay question
const decayQ = ref(null)
const decayAns = ref(null)
function newDecay() {
  const a0 = [370, 300, 400][Math.floor(Math.random() * 3)]
  const n = [1, 2, 3][Math.floor(Math.random() * 3)]
  const minutes = Math.round(109.8 * n)
  const answer = Math.round(decay(a0, minutes))
  const opts = new Set([answer, Math.round(a0 / 2 ** (n + 1)), Math.round(a0 * (1 - 0.25 * n)), Math.round(a0 / 2 ** Math.max(0, n - 1))])
  while (opts.size < 4) opts.add(Math.round(answer * (1.3 + Math.random())))
  const h = Math.floor(minutes / 60)
  const m = String(minutes % 60).padStart(2, '0')
  decayQ.value = {
    text: t(`На пациента са инжектирани ${a0} MBq ¹⁸F-FDG в 8:00. Колко е активността в ${8 + h}:${m} (след ${minutes} мин)?`, `A patient was injected with ${a0} MBq ¹⁸F-FDG at 8:00. What is the activity at ${8 + h}:${m} (after ${minutes} min)?`),
    options: [...opts].sort(() => Math.random() - 0.5),
    answer,
    n
  }
  decayAns.value = null
}
function answerDecay(o) {
  decayAns.value = o
  const ok = o === decayQ.value.answer
  const n = decayQ.value.n
  feedback(ok, ok ? t(`Да: ${n} период(а) на полуразпад → ×(½)^${n}.`, `Yes: ${n} half-life(s) → ×(½)^${n}.`) : t(`Не: минали са ${n} периода на полуразпад, значи ×(½)^${n}.`, `No: ${n} half-lives have passed, so ×(½)^${n}.`))
  if (ok) award('decay', t('Владееш закона за радиоактивния разпад.', 'You have mastered the law of radioactive decay.'))
}

// SUV question
const suvQ = ref(null)
const suvAns = ref(null)
function newSuv() {
  const inj = [300, 350, 370][Math.floor(Math.random() * 3)]
  const kg = [60, 70, 75, 80, 90][Math.floor(Math.random() * 5)]
  const target = [1.2, 3.5, 6.8, 9.5][Math.floor(Math.random() * 4)]
  const c = Math.round(target * ((inj * 1000) / (kg * 1000)) * 10) / 10
  const answer = Math.round(suv(c, inj, kg) * 10) / 10
  const opts = new Set([answer, Math.round(answer * 10) / 100, Math.round(answer * 100) / 10, Math.round((answer / 2) * 10) / 10])
  while (opts.size < 4) opts.add(Math.round(answer * (1.4 + Math.random()) * 10) / 10)
  suvQ.value = {
    text: t(`ROI в лезия показва ${c} kBq/mL. Инжектирани са ${inj} MBq, пациентът тежи ${kg} kg (1 mL ≈ 1 g). Колко е SUV?`, `An ROI in a lesion reads ${c} kBq/mL. ${inj} MBq were injected and the patient weighs ${kg} kg (1 mL ≈ 1 g). What is the SUV?`),
    options: [...opts].sort(() => Math.random() - 0.5),
    answer
  }
  suvAns.value = null
}
function answerSuv(o) {
  suvAns.value = o
  const ok = o === suvQ.value.answer
  feedback(ok, ok ? t(o > 2.5 ? 'Вярно. SUV > 2,5 е подозрително за малигненост.' : 'Вярно. Ниско SUV – по-скоро доброкачествено.', o > 2.5 ? 'Correct. SUV > 2.5 is suspicious for malignancy.' : 'Correct. A low SUV – more likely benign.') : t('Внимавай с единиците: MBq → kBq и kg → g.', 'Watch the units: MBq → kBq and kg → g.'))
  if (ok) award('suv', t('SUV изчислен правилно!', 'SUV calculated correctly!'))
}
newDecay()
newSuv()

onMounted(() => {
  sim = createPetScene(host.value)
  draw()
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
  b {
    color: #3ddc84;
    font-variant-numeric: tabular-nums;
  }
  &.legend i {
    display: inline-block;
    width: 12px;
    height: 3px;
    margin: 0 4px 3px 6px;
    &.tr {
      background: #59ffd9;
    }
    &.rn {
      background: #ff5a66;
    }
  }
}
.img-cv {
  display: block;
  width: 100%;
  max-width: 360px;
  margin: 0 auto;
  aspect-ratio: 1;
  border-radius: 10px;
  background: #000;
  cursor: crosshair;
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
</style>
