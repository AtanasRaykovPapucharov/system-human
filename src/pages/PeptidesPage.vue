<template>
  <q-page class="page-pad topic-page">
    <StudyTabs />
    <TopicHead :topic="topic" />

    <!-- ── 3D chain viewer ── -->
    <section class="pv" :style="{ '--c': topic.color }" aria-labelledby="pv-title">
      <div class="pv__intro">
        <h2 id="pv-title" class="t-h2">{{ tx(T.title) }}</h2>
        <p class="t-small t-muted measure">{{ tx(T.lead) }}</p>
      </div>
      <div class="pv__pick scroll-x" role="tablist">
        <button v-for="p in VIEWER" :key="p.id" type="button" role="tab" class="chip-btn" :class="{ 'is-active': pep.id === p.id }" :aria-selected="pep.id === p.id" @click="choose(p)">{{ tx(p.name) }}</button>
      </div>

      <div class="pv__body">
        <div class="pv__stage">
          <div ref="host" class="pv__host" />
          <ul class="pv__legend">
            <li v-for="(c, id) in AA_CLASSES" :key="id"><i :style="{ background: c.color }" />{{ tx(c.name) }}</li>
            <li><i class="ss" />{{ tx(T.ss) }}</li>
          </ul>
          <p class="pv__hint t-small">{{ tx(T.hint) }}</p>
        </div>

        <div class="pv__info">
          <h3 class="t-h2 q-ma-none">{{ tx(pep.name) }}</h3>
          <dl class="readout pv__readout">
            <div><dt>{{ tx(T.len) }}</dt><dd>{{ stats.length }}<small>aa</small></dd></div>
            <div><dt>{{ tx(T.mass) }}</dt><dd>{{ fmtMass }}<small>Da</small></dd></div>
            <div><dt>{{ tx(T.charge) }}</dt><dd>{{ stats.charge > 0 ? '+' : '' }}{{ stats.charge }}</dd></div>
          </dl>
          <div v-for="(ch, ci) in pep.chains" :key="ci" class="pv__seq">
            <span v-if="ch.label" class="pv__chain t-small">{{ tx(T.chain) }} {{ ch.label }}</span>
            <span v-if="ci === 0 && pep.nterm" class="pv__mod">{{ pep.nterm }}–</span>
            <button
              v-for="(c, i) in ch.seq"
              :key="i"
              type="button"
              class="pv__aa"
              :class="{ on: sel && sel.chain === ci && sel.pos === i + 1, cys: isBridged(ci, i + 1) }"
              :style="{ '--a': AA_CLASSES[AA[c][2]].color }"
              :aria-label="`${i + 1} ${tx(AA[c][1])}`"
              @click="select(ci, i + 1)"
            >
              {{ c }}
            </button>
            <span v-if="ci === pep.chains.length - 1 && pep.cterm" class="pv__mod">–{{ pep.cterm }}</span>
          </div>
          <p v-if="sel" class="pv__sel t-small" role="status">
            <b>{{ selLabel }}</b> · {{ tx(AA_CLASSES[AA[selChar][2]].name) }}<template v-if="isBridged(sel.chain, sel.pos)"> · {{ tx(T.bridge) }}</template>
          </p>
          <p class="t-small q-mb-none pv__note">{{ tx(pep.note) }}</p>
        </div>
      </div>
    </section>

    <!-- ── what online "research peptides" really are ── -->
    <section class="cat" :style="{ '--c': topic.color }" aria-labelledby="cat-title">
      <h2 id="cat-title" class="t-h2">{{ tx(T.catTitle) }}</h2>
      <p class="t-small t-muted measure cat__lead">{{ tx(T.catLead) }}</p>
      <ul class="cat__notes">
        <li v-for="(n, i) in CATALOG_NOTES" :key="i" class="t-small">{{ tx(n) }}</li>
      </ul>
      <div class="cat__filters scroll-x">
        <button type="button" class="chip-btn" :class="{ 'is-active': !status }" @click="status = null">{{ tx(T.all) }} · {{ CATALOG.length }}</button>
        <button v-for="(s, id) in STATUS" :key="id" type="button" class="chip-btn" :class="{ 'is-active': status === id }" :title="tx(s.text)" @click="status = status === id ? null : id">
          <i class="cat__dot" :style="{ background: s.color }" />{{ tx(s.name) }} · {{ counts[id] || 0 }}
        </button>
      </div>
      <p v-if="status" class="t-small t-muted cat__stext">{{ tx(STATUS[status].text) }}</p>
      <div class="cat__grid">
        <article v-for="c in shownCatalog" :key="c.id" class="cat__item" :style="{ '--s': STATUS[c.status].color }">
          <header>
            <h3 class="t-h3">{{ tx(c.name) }}</h3>
            <span class="cat__badge t-small">{{ tx(STATUS[c.status].name) }}</span>
            <span v-if="c.wada" class="cat__wada t-small" :title="tx(T.wada)">WADA</span>
          </header>
          <p class="cat__kind t-small">{{ tx(c.kind) }}</p>
          <p class="t-small q-ma-none">{{ tx(c.text) }}</p>
        </article>
      </div>
    </section>

    <TopicSections topic="peptides" :sections="PEPTIDES.sections" :color="topic.color" />
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { AA, AA_CLASSES, PEPTIDES, VIEWER, peptideStats } from 'src/data/peptides'
import { CATALOG, CATALOG_NOTES, STATUS } from 'src/data/peptideCatalog'
import { topicsById } from 'src/data/topics'
import { t } from 'src/data/helpers'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'
import TopicHead from 'components/topic/TopicHead.vue'
import TopicSections from 'components/topic/TopicSections.vue'

defineOptions({ name: 'PeptidesPage' })

const topic = topicsById.peptides
const { tx, locale } = useTx()
const progress = useProgressStore()

const T = {
  title: t('Пептидите в 3D', 'Peptides in 3D'),
  lead: t('Всяка сфера е аминокиселина, оцветена според страничната си верига. Жълтите пръчки са дисулфидни мостове между цистеини. Моделът е схематичен: показва последователността и мостовете, а не точната пространствена структура.', 'Each sphere is an amino acid coloured by its side chain; yellow rods are disulfide bridges between cysteines. The model is schematic: it shows the sequence and the bridges, not the exact 3D structure.'),
  ss: t('Дисулфиден мост', 'Disulfide bridge'),
  hint: t('Върти с пръст или мишка, натисни аминокиселина.', 'Drag to rotate, tap an amino acid.'),
  len: t('Дължина', 'Length'),
  mass: t('Маса', 'Mass'),
  charge: t('Заряд при pH 7,4 (≈)', 'Charge at pH 7.4 (≈)'),
  chain: t('Верига', 'Chain'),
  bridge: t('свързан с дисулфиден мост', 'joined by a disulfide bridge'),
  catTitle: t('„Изследователски пептиди“ от онлайн магазините: какво се знае наистина', 'Online “research peptides”: what is actually known'),
  catLead: t('Онлайн се продават десетки пептиди и смеси с обещания за възстановяване, отслабване, младост и памет. Тук е всяко вещество от каталога на един европейски магазин (декември 2026): какво представлява и докъде стигат доказателствата. Не е препоръка и не съдържа дози.', 'Dozens of peptides and blends are sold online with promises of repair, weight loss, youth and memory. Here is every substance from one European shop’s catalogue (December 2026): what it is and how far the evidence goes. Not a recommendation; no doses.'),
  all: t('Всички', 'All'),
  wada: t('Забранено в спорта (WADA)', 'Banned in sport (WADA)')
}
const status = ref(null)
const counts = CATALOG.reduce((m, c) => ((m[c.status] = (m[c.status] || 0) + 1), m), {})
const shownCatalog = computed(() => (status.value ? CATALOG.filter((c) => c.status === status.value) : CATALOG))

const host = ref(null)
const scene = shallowRef(null)
const pep = ref(VIEWER[0])
const sel = ref(null)
const stats = computed(() => peptideStats(pep.value))
const fmtMass = computed(() => new Intl.NumberFormat(locale.value === 'bg' ? 'bg-BG' : 'en-GB', { maximumFractionDigits: 1 }).format(stats.value.mass))
const selChar = computed(() => (sel.value ? pep.value.chains[sel.value.chain].seq[sel.value.pos - 1] : ''))
const selLabel = computed(() => {
  if (!sel.value) return ''
  const a = AA[selChar.value]
  const chain = pep.value.chains[sel.value.chain].label || ''
  return `${a[0]}${chain ? ` ${chain}` : ''}${sel.value.pos} – ${tx(a[1])}`
})
const isBridged = (ci, pos) => (pep.value.ss || []).some(([a, b]) => (a[0] === ci && a[1] === pos) || (b[0] === ci && b[1] === pos))

function choose(p) {
  pep.value = p
  sel.value = null
  scene.value?.show(p)
  progress.markTopic(`peptides:viewer:${p.id}`)
}
function select(chain, pos) {
  sel.value = { chain, pos }
  scene.value?.highlight(chain, pos)
}

onMounted(async () => {
  const { createPeptideScene } = await import('src/three/peptideScene')
  if (!host.value) return
  scene.value = createPeptideScene(host.value, { onSelect: (c, p) => (sel.value = { chain: c, pos: p }) })
  scene.value.show(pep.value)
})
onBeforeUnmount(() => scene.value?.dispose())
</script>

<style lang="scss" scoped>
.pv {
  margin-bottom: 36px;
  padding: 22px;
  border-radius: var(--radius-l);
  border: 1px solid var(--line);
  background: var(--surface);
  &__intro p {
    margin-top: 8px;
  }
  &__pick {
    display: flex;
    gap: 8px;
    margin: 16px 0;
  }
  &__body {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr);
    gap: 24px;
    align-items: start;
  }
  &__stage {
    position: relative;
    border-radius: var(--radius-m);
    background: radial-gradient(120% 90% at 50% 40%, #12303a, #071419);
    overflow: hidden;
  }
  &__host {
    height: clamp(300px, 46vh, 460px);
  }
  &__legend {
    position: absolute;
    left: 12px;
    bottom: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 0.75rem;
    color: #d6ecea;
    pointer-events: none;
    li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      &.ss {
        width: 14px;
        height: 4px;
        border-radius: 2px;
        background: #ffe14d;
      }
    }
  }
  &__hint {
    position: absolute;
    right: 12px;
    top: 8px;
    margin: 0;
    color: #9cc0c2;
    pointer-events: none;
  }
  &__readout {
    margin: 12px 0 14px;
  }
  &__seq {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 3px;
    margin-bottom: 10px;
  }
  &__chain {
    width: 100%;
    color: var(--muted);
    font-weight: 600;
  }
  &__mod {
    font: 700 0.8125rem var(--font-body);
    color: var(--muted);
  }
  &__aa {
    width: 24px;
    height: 26px;
    padding: 0;
    border-radius: 6px;
    border: 1px solid transparent;
    background: color-mix(in srgb, var(--a) 26%, var(--bg-2));
    color: var(--ink);
    font: 700 0.8125rem/1 var(--font-body);
    cursor: pointer;
    &.cys {
      box-shadow: inset 0 -3px 0 #e6c200;
    }
    &.on {
      border-color: var(--ink);
      background: var(--a);
      color: #06141a;
    }
    &:focus-visible {
      outline: 2px solid var(--c);
      outline-offset: 1px;
    }
  }
  &__sel {
    margin: 4px 0 10px;
  }
  &__note {
    line-height: 1.6;
  }
}
.cat {
  margin-bottom: 36px;
  &__lead {
    margin-top: 8px;
  }
  &__notes {
    margin: 12px 0 16px;
    padding-left: 18px;
    max-width: 80ch;
    display: grid;
    gap: 6px;
    li::marker {
      color: var(--c);
    }
  }
  &__filters {
    display: flex;
    gap: 8px;
  }
  &__stext {
    margin: 10px 0 0;
  }
  &__dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 6px;
  }
  &__grid {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 20px 32px;
  }
  &__item {
    padding-left: 14px;
    border-left: 3px solid var(--s);
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 10px;
    }
    h3 {
      margin: 0;
    }
    p {
      line-height: 1.55;
    }
  }
  &__badge {
    color: color-mix(in srgb, var(--s) 70%, var(--ink));
    font-weight: 650;
  }
  &__wada {
    padding: 0 6px;
    border-radius: 6px;
    border: 1px solid #ff8fa3;
    color: #ff8fa3;
    font-weight: 700;
    font-size: 0.6875rem;
  }
  &__kind {
    margin: 4px 0 6px;
    color: var(--muted);
  }
}
@media (max-width: 900px) {
  .pv {
    padding: 16px;
    &__body {
      grid-template-columns: 1fr;
    }
  }
}
</style>
