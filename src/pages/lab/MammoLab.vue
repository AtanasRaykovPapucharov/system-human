<template>
  <LabShell :title="$t('lab.sims.mammo.name')" icon="sym_r_woman" :stars="stars">
    <template #stage>
      <div ref="host" class="stage-host" />
      <div class="stage-hud">
        <q-btn-toggle v-model="view" no-caps unelevated rounded dense toggle-color="primary" color="dark" text-color="white" :options="[{ value: 'CC', label: 'CC' }, { value: 'MLO', label: 'MLO' }]" />
        <span class="hud-pill">{{ thickness.toFixed(1) }} cm · {{ Math.round(force(thickness)) }} N</span>
        <span class="hud-pill">{{ target.name }} · {{ kVp }} kV · {{ mAs }} mAs</span>
      </div>
    </template>

    <section class="lab-card">
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.anode) }}</span>
        <div class="seg">
          <q-btn v-for="tg in TARGETS" :key="tg.id" dense no-caps unelevated :outline="targetId !== tg.id" color="primary" :label="tg.name" @click="targetId = tg.id" />
        </div>
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.voltage) }} <b>{{ kVp }} kV</b></span>
        <q-slider v-model="kVp" :min="24" :max="35" :step="1" color="primary" :aria-label="tx(T.voltage)" />
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.current) }} <b>{{ mAs }} mAs</b></span>
        <q-slider v-model="mAs" :min="10" :max="300" :step="5" color="primary" :aria-label="tx(T.current)" />
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.compression) }} <b>{{ thickness.toFixed(1) }} cm</b></span>
        <q-slider v-model="thickness" :min="3" :max="NATURAL_THICKNESS" :step="0.1" color="primary" :aria-label="tx(T.compression)" />
      </div>
      <div class="lab-field">
        <span class="lab-field__label">{{ tx(T.density) }}</span>
        <div class="seg">
          <q-btn v-for="d in DENSITY" :key="d.id" dense no-caps unelevated :outline="densityId !== d.id" color="primary" :label="tx(d.name)" @click="densityId = d.id" />
        </div>
      </div>
      <div class="row q-gutter-sm q-mt-sm">
        <q-btn unelevated no-caps color="primary" icon="sym_r_radiology" :label="tx(T.expose)" @click="shoot" />
        <q-btn outline no-caps icon="sym_r_person" :label="tx(T.newPatient)" @click="newPatient" />
      </div>
    </section>

    <dl class="readout">
      <div><dt>{{ tx(T.energy) }}</dt><dd>{{ ex.E.toFixed(1) }}<small>keV</small></dd></div>
      <div :class="ex.mgd > MGD_LIMIT ? 'bad' : ''"><dt>MGD</dt><dd>{{ ex.mgd.toFixed(2) }}<small>mGy ≤ {{ MGD_LIMIT }}</small></dd></div>
      <div :class="ex.cnr < ROSE ? 'warn' : ''"><dt>CNR</dt><dd>{{ ex.cnr.toFixed(1) }}<small>≥ {{ ROSE }}</small></dd></div>
      <div><dt>{{ tx(T.entrance) }}</dt><dd>{{ ex.K.toFixed(1) }}<small>mGy</small></dd></div>
    </dl>

    <section class="lab-card">
      <canvas ref="imgCv" :width="IMG_W" :height="IMG_H" class="img-cv" :aria-label="tx(T.image)" @click="onImageClick" />
      <p class="t-small t-muted q-mt-xs q-mb-none">{{ shot ? tx(T.clickHint) : tx(T.noImage) }}</p>
    </section>

    <section class="lab-card challenge">
      <h2 class="t-h3"><q-icon name="sym_r_target" /> BI-RADS</h2>
      <p class="t-small">{{ tx(bi.q) }}</p>
      <div class="birads">
        <q-btn v-for="(lbl, n) in BIRADS_LABEL" :key="n" no-caps unelevated dense :color="biAns == null ? 'dark' : n === bi.a ? 'positive' : n === biAns ? 'negative' : 'dark'" :label="tx(lbl)" :disable="biAns != null" @click="answerBirads(n)" />
      </div>
      <q-btn v-if="biAns != null" flat dense no-caps class="q-mt-sm" icon="sym_r_restart_alt" :label="tx(T.next)" @click="nextBirads" />
      <p class="t-small t-muted q-mt-sm q-mb-none">{{ tx(T.biScore) }}: {{ biScore }}/2</p>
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
      <span class="formula">μ<sub>photo</sub> ∝ Z³ / E³ · MGD = K · DgN</span>
      <p>{{ tx(T.th2) }}</p>
      <span class="formula">CNR = ΔS / σ ≥ 5 (Rose)</span>
      <p>{{ tx(T.th3) }}</p>
      <p class="q-mb-none">{{ tx(T.th4) }}</p>
    </section>
  </LabShell>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import LabShell from 'components/lab/LabShell.vue'
import { useLab } from 'src/composables/useLab'
import { TARGETS, DENSITY, NATURAL_THICKNESS, MGD_LIMIT, ROSE, BIRADS, BIRADS_LABEL, IMG_W, IMG_H, expose, force, makeBreast, renderImage } from 'src/lab/mammo'
import { createMammoScene } from 'src/three/lab/mammoScene'
import { t } from 'src/data/helpers'

defineOptions({ name: 'MammoLab' })
const { stars, has, award, run, feedback, tx } = useLab('mammo')

const T = {
  anode: t('Анод / филтър', 'Anode / filter'),
  voltage: t('Напрежение на тръбата', 'Tube voltage'),
  current: t('Ток × време', 'Tube current × time'),
  compression: t('Дебелина след компресия', 'Compressed thickness'),
  density: t('Плътност на гърдата', 'Breast density'),
  expose: t('Експонирай', 'Expose'),
  newPatient: t('Нова пациентка', 'New patient'),
  energy: t('Ефективна енергия', 'Effective energy'),
  entrance: t('Входяща керма', 'Entrance air kerma'),
  image: t('Мамограма (CC проекция)', 'Mammogram (CC view)'),
  noImage: t('Натисни „Експонирай“, за да получиш образ.', 'Press “Expose” to get an image.'),
  clickHint: t('Гръдната стена е вляво, зърното – вдясно. Кликни върху групата микрокалцификати (малки ярки точки) – типичен белег на DCIS.', 'Chest wall on the left, nipple on the right. Click the cluster of microcalcifications (tiny bright dots) – a typical sign of DCIS.'),
  next: t('Друг случай', 'Another case'),
  biScore: t('Верни отговори', 'Correct answers'),
  goals: t('Цели', 'Goals'),
  theoryTitle: t('Как работи', 'How it works'),
  th1: t('Нормалната жлезиста тъкан, мазнините и туморът се различават съвсем малко по плътност. При ниска енергия (≈ 17–20 keV) фотоелектричният ефект засилва разликите. Затова се използват 24–32 kV и аноди от Mo, Rh или W с K-ръб филтри, които оставят тесен спектър.', 'Normal gland, fat and tumour differ only slightly in density. At low energy (≈ 17–20 keV) the photoelectric effect amplifies these differences, so 24–32 kV is used with Mo, Rh or W anodes and K-edge filters that leave a narrow spectrum.'),
  th2: t('Компресията изтънява гърдата. Така отслабването, разсейването и дозата намаляват, а тъканите се раздалечават. По-високото напрежение прониква по-добре в дебела или плътна гърда, но намалява контраста. Малка находка се вижда надеждно при CNR ≥ 5 – критерий на Роуз.', 'Compression thins the breast, reducing attenuation, scatter and dose and spreading the tissues apart. A higher voltage penetrates a thick or dense breast better but lowers contrast. A small finding is reliably seen when CNR ≥ 5 (the Rose criterion).'),
  th3: t('Средната жлезиста доза (MGD) е дозата в жлезистата тъкан – най-чувствителната към лъчение. Обикновено е около 1–2 mGy на проекция. Скринингът включва две проекции на всяка гърда – краниокаудална (CC) и медиолатерална коса (MLO). Нашият модел е опростен и цифрите са приблизителни.', 'The mean glandular dose (MGD) is the dose to the glandular tissue, the most radiosensitive part, usually about 1–2 mGy per view. Screening uses two views of each breast: craniocaudal (CC) and mediolateral oblique (MLO). Our model is simplified and its numbers are approximate.'),
  th4: t('В плътна гърда туморът може да остане скрит зад жлезистата тъкан. Тогава помагат ехография, томосинтеза (DBT) или ЯМР. Находката се оценява по BI-RADS от 0 до 6. При категории 4–5 се прави биопсия.', 'In a dense breast a tumour can be masked by glandular tissue, so ultrasound, tomosynthesis (DBT) or MRI help. Findings are graded BI-RADS 0–6; categories 4–5 lead to biopsy.')
}
const goals = [
  { id: 'calc', label: t('Открий групата микрокалцификати (DCIS)', 'Find the microcalcification cluster (DCIS)') },
  { id: 'rose', label: t(`Образ с CNR ≥ ${ROSE} при MGD ≤ ${MGD_LIMIT} mGy (смесена плътност)`, `An image with CNR ≥ ${ROSE} at MGD ≤ ${MGD_LIMIT} mGy (mixed density)`) },
  { id: 'birads', label: t('Класифицирай 2 находки по BI-RADS', 'Classify 2 findings using BI-RADS') }
]

const host = ref(null)
const imgCv = ref(null)
let sim = null
const view = ref('CC')
const targetId = ref('MoMo')
const kVp = ref(28)
const mAs = ref(60)
const thickness = ref(NATURAL_THICKNESS)
const densityId = ref('mixed')
const target = computed(() => TARGETS.find((x) => x.id === targetId.value))
const density = computed(() => DENSITY.find((x) => x.id === densityId.value))
const params = computed(() => ({ kVp: kVp.value, mAs: mAs.value, thickness: thickness.value, target: target.value, g: density.value.g }))
const ex = computed(() => expose(params.value))
const shot = ref(false)
let breast = makeBreast()
let ran = false

watch(thickness, (v) => sim?.setThickness(v))
watch(view, (v) => sim?.setView(v))

function shoot() {
  sim?.flash()
  const { pixels, exposure } = renderImage(breast, params.value)
  const cv = imgCv.value
  const g = cv.getContext('2d')
  const img = g.createImageData(IMG_W, IMG_H)
  for (let k = 0; k < pixels.length; k++) {
    img.data[k * 4] = pixels[k]
    img.data[k * 4 + 1] = pixels[k]
    img.data[k * 4 + 2] = pixels[k]
    img.data[k * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  sim?.setImage(cv)
  shot.value = true
  if (!ran) {
    ran = true
    run()
  }
  if (exposure.cnr >= ROSE && exposure.mgd <= MGD_LIMIT && densityId.value === 'mixed') {
    award('rose', t('CNR ≥ 5 при ниска доза – компресията и правилният спектър правят чудеса!', 'CNR ≥ 5 at a low dose – compression and the right spectrum work wonders!'))
  } else if (exposure.mgd > MGD_LIMIT) {
    feedback(false, t(`MGD ${exposure.mgd.toFixed(1)} mGy е над ${MGD_LIMIT} mGy. Компресирай повече или намали mAs.`, `MGD ${exposure.mgd.toFixed(1)} mGy is above ${MGD_LIMIT} mGy. Compress more or lower the mAs.`))
  }
}
function newPatient() {
  breast = makeBreast()
  shot.value = false
  const g = imgCv.value?.getContext('2d')
  if (g) {
    g.fillStyle = '#060606'
    g.fillRect(0, 0, IMG_W, IMG_H)
  }
}
function onImageClick(e) {
  if (!shot.value) return
  const r = imgCv.value.getBoundingClientRect()
  const x = ((e.clientX - r.left) / r.width) * IMG_W
  const y = ((e.clientY - r.top) / r.height) * IMG_H
  if (Math.hypot(x - breast.calc.x, y - breast.calc.y) < 12) {
    award('calc', t('Микрокалцификатите са открити! При DCIS често това е единственият признак.', 'Microcalcifications found! In DCIS this is often the only sign.')) || feedback(true, t('Да – група микрокалцификати.', 'Yes – a microcalcification cluster.'))
  } else if (Math.hypot(x - breast.mass.x, y - breast.mass.y) < 16) {
    feedback(true, t('Спикулирана маса – силно подозрителна (BI-RADS 5). Сега намери и калцификатите.', 'A spiculated mass – highly suspicious (BI-RADS 5). Now find the calcifications too.'))
  } else feedback(false, t('Тук няма находка. Калцификатите са малки ярки точки, събрани на едно място.', 'Nothing here. Calcifications are tiny bright dots grouped together.'))
}

// BI-RADS
const bi = ref(BIRADS[0])
const biAns = ref(null)
const biScore = ref(0)
function nextBirads() {
  const pool = BIRADS.filter((x) => x !== bi.value)
  bi.value = pool[Math.floor(Math.random() * pool.length)]
  biAns.value = null
}
function answerBirads(n) {
  biAns.value = n
  const ok = n === bi.value.a
  feedback(ok, ok ? t('Вярно.', 'Correct.') : t(`Не – това е BI-RADS ${bi.value.a}.`, `No – this is BI-RADS ${bi.value.a}.`))
  if (ok && ++biScore.value >= 2) award('birads', t('Говориш езика на мамографията – BI-RADS!', 'You speak the language of mammography – BI-RADS!'))
}
nextBirads()

onMounted(() => {
  sim = createMammoScene(host.value)
  sim.setThickness(thickness.value)
  newPatient()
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
}
.img-cv {
  display: block;
  width: 100%;
  max-width: 300px;
  margin: 0 auto;
  aspect-ratio: 180 / 220;
  border-radius: 10px;
  background: #060606;
  cursor: crosshair;
  image-rendering: auto;
}
.challenge {
  border-color: color-mix(in srgb, #ffd166 40%, var(--line));
  h2 .q-icon {
    color: #ffd166;
  }
}
.birads {
  display: grid;
  gap: 6px;
  :deep(.q-btn) {
    justify-content: flex-start;
    text-align: left;
  }
}
</style>
