<template>
  <q-dialog :model-value="modelValue" :position="$q.screen.lt.md ? 'top' : 'standard'" @update:model-value="emit('update:modelValue', $event)" @show="focusInput">
    <div class="search glass">
      <div class="search__bar">
        <q-icon name="sym_r_search" size="22px" class="t-muted" />
        <input ref="input" v-model="q" class="search__input" :placeholder="$t('search.placeholder')" @keydown.enter="goFirst" @keydown.esc="close" />
        <q-btn flat round dense icon="sym_r_close" :aria-label="$t('common.close')" @click="close" />
      </div>
      <div class="search__results">
        <template v-if="q.trim().length > 1">
          <section v-for="g in groups" :key="g.key" class="search__group">
            <h3 class="search__group-title">{{ $t('search.' + g.key) }}</h3>
            <button v-for="r in g.items" :key="r.id" class="search__item" type="button" @click="go(r)">
              <span class="sys-dot" :style="{ '--c': r.color }" />
              <span class="search__name">{{ r.name }}</span>
              <span class="search__meta t-small t-muted">{{ r.meta }}</span>
            </button>
          </section>
          <p v-if="!groups.length" class="search__empty t-muted">{{ $t('search.empty', { q }) }}</p>
        </template>
        <div v-else class="search__systems">
          <button v-for="s in systems" :key="s.id" class="chip-btn" :style="{ '--c': s.color }" type="button" @click="go({ type: 'system', id: s.id })">
            <span class="sys-dot" :style="{ '--c': s.color }" />{{ tx(s.name) }}
          </button>
        </div>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { systems, systemsById, partsById, allDiseases } from 'src/data'
import { useTx } from 'src/composables/useTx'

defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])
const { tx } = useTx()
const router = useRouter()
const q = ref('')
const input = ref(null)

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const match = (obj, query) => ['bg', 'en'].some((l) => norm(obj?.[l] || '').includes(query))

const groups = computed(() => {
  const query = norm(q.value.trim())
  if (query.length < 2) return []
  const sys = systems.filter((s) => match(s.name, query)).map((s) => ({ type: 'system', id: s.id, name: tx(s.name), color: s.color, meta: '' }))
  const parts = Object.values(partsById)
    .filter((p) => match(p.name, query) || norm(p.latin || '').includes(query))
    .slice(0, 12)
    .map((p) => ({ type: 'part', id: p.id, system: p.home, name: tx(p.name), color: systemsById[p.home].color, meta: p.latin || tx(systemsById[p.home].name) }))
  const dis = allDiseases
    .filter((d) => match(d.name, query))
    .slice(0, 10)
    .map((d) => ({ type: 'disease', id: d.id, system: d.systemId, name: tx(d.name), color: systemsById[d.systemId].color, meta: tx(systemsById[d.systemId].name) }))
  return [
    { key: 'systems', items: sys },
    { key: 'parts', items: parts },
    { key: 'diseases', items: dis }
  ].filter((g) => g.items.length)
})

function go(r) {
  if (r.type === 'system') router.push(`/explore/${r.id}`)
  if (r.type === 'part') router.push(`/explore/${r.system}/${r.id}`)
  if (r.type === 'disease') router.push({ path: `/explore/${r.system}`, query: { mode: 'diseases', disease: r.id } })
  close()
}
function goFirst() {
  const first = groups.value[0]?.items[0]
  if (first) go(first)
}
function close() {
  emit('update:modelValue', false)
  q.value = ''
}
function focusInput() {
  setTimeout(() => input.value?.focus(), 50)
}
</script>

<style lang="scss" scoped>
.search {
  width: min(640px, 94vw);
  border-radius: var(--radius-l);
  overflow: hidden;
  color: var(--ink);
  background: var(--surface-solid);
  &__bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px 10px 18px;
    border-bottom: 1px solid var(--line);
  }
  &__input {
    flex: 1;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ink);
    font: 500 1.0625rem/1.4 var(--font-body);
    padding: 8px 0;
    &::placeholder {
      color: var(--muted);
    }
  }
  &__results {
    max-height: min(60vh, 520px);
    overflow-y: auto;
    padding: 8px;
  }
  &__group-title {
    font: 600 0.8125rem/1 var(--font-body);
    color: var(--muted);
    margin: 12px 10px 6px;
  }
  &__item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    border: 0;
    background: transparent;
    color: var(--ink);
    border-radius: 10px;
    text-align: left;
    cursor: pointer;
    &:hover,
    &:focus-visible {
      background: var(--bg-3);
    }
  }
  &__name {
    font-weight: 550;
  }
  &__meta {
    margin-left: auto;
    font-style: italic;
  }
  &__systems {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px;
  }
  &__empty {
    padding: 16px 12px;
  }
}
</style>
