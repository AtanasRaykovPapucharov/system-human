<template>
  <q-page class="page-pad dis">
    <StudyTabs />
    <header class="dis__head">
      <h1 class="t-h1">{{ $t('diseases.title') }}</h1>
      <p class="t-body t-muted measure">{{ $t('diseases.lead') }}</p>
    </header>

    <div class="dis__filters">
      <label class="dis__search">
        <q-icon name="sym_r_search" size="20px" class="t-muted" />
        <input v-model="q" :placeholder="$t('diseases.search')" type="search" />
      </label>
      <div class="dis__chips scroll-x">
        <button class="chip-btn" :class="{ 'is-active': !sys }" type="button" @click="sys = null">{{ $t('diseases.all') }}</button>
        <button v-for="s in systems" :key="s.id" class="chip-btn" :class="{ 'is-active': sys === s.id }" :style="{ '--c': s.color }" type="button" @click="sys = sys === s.id ? null : s.id">
          <span class="sys-dot" :style="{ '--c': s.color }" />{{ tx(s.name) }}
        </button>
      </div>
      <p class="t-small t-muted q-mb-none">{{ $t('diseases.count', list.length) }}</p>
    </div>

    <ul class="dis__list">
      <li v-for="d in list" :key="d.id" :style="{ '--c': systemsById[d.systemId].color }">
        <button class="dis__item" type="button" @click="open(d)">
          <span class="dis__sys t-small">
            <span class="sys-dot" :style="{ '--c': systemsById[d.systemId].color }" />
            {{ tx(systemsById[d.systemId].name) }}
            <q-icon v-if="progress.diseasesSeen.has(d.id)" name="sym_r_check" size="14px" class="dis__seen" />
          </span>
          <span class="dis__name">{{ tx(d.name) }}</span>
          <span class="dis__desc t-small t-muted">{{ tx(d.desc) }}</span>
          <span class="dis__organs t-small">{{ d.parts.map((p) => tx(partsById[p].name)).join(' · ') }}</span>
        </button>
      </li>
    </ul>
    <p v-if="!list.length" class="t-body t-muted">{{ $t('common.none') }}</p>

    <q-dialog v-model="dialog" :maximized="$q.screen.lt.sm" transition-show="slide-up" transition-hide="slide-down">
      <article v-if="active" class="dis-card glass" :style="{ '--c': systemsById[active.systemId].color }">
        <header class="dis-card__head">
          <div>
            <span class="dis__sys t-small"><span class="sys-dot" :style="{ '--c': systemsById[active.systemId].color }" />{{ tx(systemsById[active.systemId].name) }}</span>
            <h2 class="t-h2 q-mt-xs">{{ tx(active.name) }}</h2>
          </div>
          <q-btn flat round icon="sym_r_close" :aria-label="$t('common.close')" v-close-popup />
        </header>
        <div class="dis-card__body">
          <p class="t-body">{{ tx(active.desc) }}</p>
          <h3 class="t-h3">{{ $t('explorer.symptoms') }}</h3>
          <ul>
            <li v-for="(s, i) in active.symptoms" :key="i">{{ tx(s) }}</li>
          </ul>
          <h3 class="t-h3">{{ $t('explorer.causes') }}</h3>
          <p>{{ tx(active.causes) }}</p>
          <h3 class="t-h3">{{ $t('explorer.prevention') }}</h3>
          <p>{{ tx(active.prevention) }}</p>
          <h3 class="t-h3">{{ $t('explorer.treatment') }}</h3>
          <p>{{ tx(active.treatment) }}</p>
          <p class="t-small t-muted">{{ $t('explorer.disclaimer') }}</p>
        </div>
        <footer class="dis-card__foot">
          <q-btn unelevated no-caps color="primary" icon="sym_r_accessibility_new" :label="$t('common.showOnModel')" :to="{ path: `/explore/${active.systemId}`, query: { mode: 'diseases', disease: active.id } }" />
        </footer>
      </article>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { systems, systemsById, partsById, allDiseases } from 'src/data'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'

defineOptions({ name: 'DiseasesPage' })

const { tx } = useTx()
const route = useRoute()
const progress = useProgressStore()
const q = ref('')
const sys = ref(systemsById[route.query.system] ? route.query.system : null)
const dialog = ref(false)
const active = ref(null)

const norm = (s) => (s || '').toLowerCase()
const list = computed(() => {
  const query = norm(q.value.trim())
  return allDiseases
    .filter((d) => !sys.value || d.systemId === sys.value)
    .filter((d) => {
      if (!query) return true
      const hay = [d.name.bg, d.name.en, ...d.parts.flatMap((p) => [partsById[p].name.bg, partsById[p].name.en])].map(norm).join(' ')
      return hay.includes(query)
    })
})

function open(d) {
  active.value = d
  dialog.value = true
  progress.markDisease(d.id)
}
</script>

<style lang="scss" scoped>
.dis {
  &__head {
    margin-bottom: 24px;
    p {
      margin-top: 12px;
    }
  }
  &__filters {
    display: grid;
    gap: 12px;
    margin-bottom: 20px;
  }
  &__search {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 48px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: var(--surface);
    max-width: 520px;
    input {
      flex: 1;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--ink);
      font: 500 1rem var(--font-body);
      &::placeholder {
        color: var(--muted);
      }
    }
    &:focus-within {
      border-color: var(--accent);
    }
  }
  &__chips {
    display: flex;
    gap: 8px;
    padding-bottom: 2px;
  }
  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 0 40px;
    li {
      border-top: 1px solid var(--line);
    }
  }
  &__item {
    width: 100%;
    display: grid;
    gap: 6px;
    padding: 18px 0 20px 16px;
    border: 0;
    border-left: 2px solid var(--c);
    margin: 14px 0;
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
    &:hover .dis__name {
      color: var(--c-ink, var(--c));
    }
  }
  &__sys {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
    font-weight: 550;
  }
  &__seen {
    color: var(--accent);
  }
  &__name {
    font: 600 1.125rem/1.3 var(--font-body);
    transition: color 0.2s var(--ease);
  }
  &__desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  &__organs {
    color: var(--ink);
    opacity: 0.8;
  }
}
.dis-card {
  width: min(680px, 100vw);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-l);
  background: var(--surface-solid);
  color: var(--ink);
  &__head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 22px 22px 8px;
    border-top: 4px solid var(--c);
    border-radius: var(--radius-l) var(--radius-l) 0 0;
  }
  &__body {
    overflow-y: auto;
    padding: 0 22px 12px;
    h3 {
      margin: 18px 0 6px;
    }
    p,
    li {
      line-height: 1.6;
    }
  }
  &__foot {
    padding: 14px 22px 20px;
    border-top: 1px solid var(--line);
  }
}
@media (max-width: 599px) {
  .dis-card {
    max-height: none;
    border-radius: 0;
  }
}
</style>
