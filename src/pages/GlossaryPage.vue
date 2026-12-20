<template>
  <q-page class="page-pad gl">
    <StudyTabs />
    <header class="gl__head">
      <h1 class="t-h1">{{ $t('glossary.title') }}</h1>
      <p class="t-body t-muted measure">{{ $t('glossary.lead', { n: entries.length }) }}</p>
    </header>

    <div class="gl__filters">
      <label class="gl__search">
        <q-icon name="sym_r_search" size="20px" class="t-muted" />
        <input v-model="q" :placeholder="$t('glossary.search')" type="search" />
      </label>
      <div class="gl__chips scroll-x">
        <button class="chip-btn" :class="{ 'is-active': !sys }" type="button" @click="sys = null">{{ $t('diseases.all') }}</button>
        <button v-for="s in systems" :key="s.id" class="chip-btn" :class="{ 'is-active': sys === s.id }" :style="{ '--c': s.color }" type="button" @click="sys = sys === s.id ? null : s.id">
          <span class="sys-dot" :style="{ '--c': s.color }" />{{ tx(s.name) }}
        </button>
      </div>
      <nav class="gl__letters scroll-x" :aria-label="$t('glossary.letters')">
        <a v-for="g in groups" :key="g.letter" :href="`#gl-${g.letter}`" @click.prevent="jump(g.letter)">{{ g.letter }}</a>
      </nav>
    </div>

    <section v-for="g in groups" :id="`gl-${g.letter}`" :key="g.letter" class="gl__group">
      <h2 class="gl__letter t-h2">{{ g.letter }}</h2>
      <dl class="gl__list">
        <div v-for="e in g.items" :key="e.id" class="gl__entry" :style="{ '--c': e.color }">
          <dt>
            <router-link :to="`/explore/${e.home}/${e.id}`" class="gl__name">{{ e.name }}</router-link>
            <span v-if="e.latin" class="t-latin">{{ e.latin }}</span>
            <q-icon v-if="progress.studied.has(e.id)" name="sym_r_check" size="16px" class="gl__seen" :aria-label="$t('common.studied')" />
          </dt>
          <dd>
            <p class="t-small q-ma-none">{{ e.short }}</p>
            <span class="gl__systems t-small t-muted">
              <span v-for="sid in e.systems" :key="sid" class="gl__sys"><span class="sys-dot" :style="{ '--c': systemsById[sid].color }" />{{ tx(systemsById[sid].name) }}</span>
            </span>
          </dd>
        </div>
      </dl>
    </section>
    <p v-if="!groups.length" class="t-body t-muted">{{ $t('common.none') }}</p>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { systems, systemsById, partsById } from 'src/data'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import StudyTabs from 'components/StudyTabs.vue'

defineOptions({ name: 'GlossaryPage' })

const { tx, locale } = useTx()
const progress = useProgressStore()
const q = ref('')
const sys = ref(null)

const firstSentence = (s) => {
  const m = s.match(/^.*?[.!?](\s|$)/)
  return (m ? m[0] : s).trim()
}

const entries = computed(() =>
  Object.values(partsById).map((p) => ({
    id: p.id,
    home: p.home,
    name: tx(p.name),
    latin: p.latin,
    short: firstSentence(tx(p.desc)),
    systems: p.systems,
    color: systemsById[p.home].color,
    hay: [p.name.bg, p.name.en, p.latin || ''].join(' ').toLowerCase()
  }))
)

const groups = computed(() => {
  const collator = new Intl.Collator(locale.value)
  const query = q.value.trim().toLowerCase()
  const list = entries.value
    .filter((e) => !sys.value || e.systems.includes(sys.value))
    .filter((e) => !query || e.hay.includes(query))
    .sort((a, b) => collator.compare(a.name, b.name))
  const map = new Map()
  for (const e of list) {
    const letter = e.name.charAt(0).toLocaleUpperCase(locale.value)
    if (!map.has(letter)) map.set(letter, [])
    map.get(letter).push(e)
  }
  return [...map].map(([letter, items]) => ({ letter, items }))
})

function jump(letter) {
  document.getElementById(`gl-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<style lang="scss" scoped>
.gl {
  &__head {
    margin-bottom: 24px;
    p {
      margin-top: 12px;
    }
  }
  &__filters {
    position: sticky;
    top: var(--header-h);
    z-index: 2;
    display: grid;
    gap: 10px;
    padding: 12px 0;
    background: color-mix(in srgb, var(--bg) 92%, transparent);
    backdrop-filter: blur(10px);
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
  &__chips,
  &__letters {
    display: flex;
    gap: 8px;
  }
  &__letters a {
    flex: none;
    min-width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    color: var(--ink);
    text-decoration: none;
    font: 600 0.875rem/1 var(--font-display);
    &:hover {
      background: var(--bg-3);
    }
  }
  &__group {
    scroll-margin-top: calc(var(--header-h) + 170px);
    display: grid;
    grid-template-columns: 64px 1fr;
    gap: 0 16px;
    padding: 20px 0;
    border-top: 1px solid var(--line);
  }
  &__letter {
    color: var(--accent);
  }
  &__list {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 18px 40px;
  }
  &__entry {
    dt {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 10px;
      margin-bottom: 4px;
    }
    dd {
      margin: 0;
    }
  }
  &__name {
    color: var(--ink);
    font-weight: 650;
    text-decoration: none;
    border-bottom: 1px solid color-mix(in srgb, var(--c) 60%, transparent);
    &:hover {
      color: var(--c-ink, var(--c));
    }
  }
  &__seen {
    color: var(--accent);
  }
  &__systems {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin-top: 6px;
  }
  &__sys {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    .sys-dot {
      width: 7px;
      height: 7px;
    }
  }
}
@media (max-width: 600px) {
  .gl__group {
    grid-template-columns: 1fr;
  }
}
</style>
