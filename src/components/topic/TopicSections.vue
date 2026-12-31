<template>
  <div class="ts" :style="{ '--c': color }">
    <div class="ts__filters">
      <label class="ts__search">
        <q-icon name="sym_r_search" size="20px" class="t-muted" />
        <input v-model="q" :placeholder="$t('topic.search')" type="search" />
      </label>
      <nav class="ts__chips scroll-x" :aria-label="$t('topic.sections')">
        <button v-for="s in sections" :key="s.id" type="button" class="chip-btn" :class="{ 'is-active': active === s.id }" @click="jump(s.id)">{{ tx(s.name) }}</button>
      </nav>
    </div>

    <section v-for="s in shown" :id="`ts-${s.id}`" :key="s.id" class="ts__section">
      <div class="ts__headrow">
        <h2 class="t-h2 ts__h">{{ tx(s.name) }}</h2>
        <router-link v-if="s.link" :to="s.link" class="ts__link t-small"><q-icon name="sym_r_accessibility_new" size="16px" />{{ $t('topic.atlas') }}</router-link>
      </div>

      <table v-if="s.table" class="ts__table">
        <tbody>
          <tr v-for="it in s.items" :key="it.id">
            <th scope="row">{{ tx(it.title) }}</th>
            <td v-if="it.len" class="ts__len">{{ $t('topic.aa', { n: it.len }) }}</td>
            <td>{{ tx(it.text) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="ts__grid">
        <article v-for="it in s.items" :key="it.id" class="ts__item" :class="{ done: isDone(s, it) }">
          <span v-if="it.tag" class="ts__tag t-small" :style="it.tagColor ? { '--tc': it.tagColor } : null"><i v-if="it.tagColor" class="ts__dot" />{{ tx(it.tag) }}</span>
          <h3 class="t-h3">{{ tx(it.title) }}</h3>
          <p class="t-small q-ma-none">{{ tx(it.text) }}</p>
          <dl v-if="it.facts" class="ts__facts">
            <div v-for="(f, k) in it.facts" :key="k">
              <dt>{{ tx(f[0]) }}</dt>
              <dd>{{ tx(f[1]) }}</dd>
            </div>
          </dl>
          <button type="button" class="ts__learn" :aria-pressed="isDone(s, it)" :disabled="isDone(s, it)" @click="learn(s, it)">
            <q-icon :name="isDone(s, it) ? 'sym_r_check_circle' : 'sym_r_task_alt'" size="18px" />
            {{ isDone(s, it) ? $t('topic.done') : $t('topic.learn') }}
          </button>
        </article>
      </div>
    </section>
    <p v-if="!shown.length" class="t-body t-muted">{{ $t('common.none') }}</p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'

const props = defineProps({
  topic: { type: String, required: true },
  sections: { type: Array, required: true },
  color: { type: String, default: 'var(--accent)' }
})
const { tx } = useTx()
const progress = useProgressStore()
const q = ref('')
const active = ref(null)

const key = (s, it) => `${props.topic}:${s.id}:${it.id}`
const isDone = (s, it) => progress.topics.has(key(s, it))
const learn = (s, it) => progress.markTopic(key(s, it))

const hay = (it) => [it.title?.bg, it.title?.en, it.text?.bg, it.text?.en, it.tag?.bg, it.tag?.en].join(' ').toLowerCase()
const shown = computed(() => {
  const query = q.value.trim().toLowerCase()
  if (!query) return props.sections
  return props.sections.map((s) => ({ ...s, items: s.items.filter((it) => hay(it).includes(query)) })).filter((s) => s.items.length)
})

function jump(id) {
  active.value = id
  q.value = ''
  requestAnimationFrame(() => document.getElementById(`ts-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
</script>

<style lang="scss" scoped>
.ts {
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
    height: 46px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: var(--surface);
    max-width: 520px;
    input {
      flex: 1;
      min-width: 0;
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
      border-color: var(--c);
    }
  }
  &__chips {
    display: flex;
    gap: 8px;
  }
  &__section {
    scroll-margin-top: calc(var(--header-h) + 130px);
    padding: 24px 0 8px;
    border-top: 1px solid var(--line);
    margin-top: 12px;
  }
  &__headrow {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 16px;
    margin-bottom: 16px;
  }
  &__h {
    margin: 0;
  }
  &__link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--c-ink, var(--c));
    font-weight: 600;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
  &__dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 6px;
    background: var(--tc);
  }
  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 22px 36px;
  }
  &__item {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-left: 16px;
    border-left: 2px solid var(--line-strong);
    transition: border-color 0.25s var(--ease);
    &.done {
      border-left-color: var(--c);
    }
    h3 {
      margin: 0;
    }
    p {
      line-height: 1.6;
    }
  }
  &__tag {
    color: var(--c-ink, var(--c));
    font-weight: 600;
  }
  &__facts {
    margin: 4px 0 0;
    display: grid;
    gap: 4px;
    div {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 10px;
      align-items: baseline;
    }
    dt {
      font-size: 0.8125rem;
      color: var(--muted);
    }
    dd {
      margin: 0;
      font: 600 0.9375rem var(--font-body);
      font-variant-numeric: tabular-nums;
      color: var(--ink);
    }
  }
  &__learn {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: transparent;
    color: var(--ink);
    font: 600 0.8125rem var(--font-body);
    cursor: pointer;
    &:hover:not(:disabled) {
      border-color: var(--c);
    }
    &:disabled {
      cursor: default;
      border-color: transparent;
      color: var(--c-ink, var(--c));
      padding-left: 0;
    }
    &:focus-visible {
      outline: 2px solid var(--c);
      outline-offset: 2px;
    }
  }
  &__table {
    width: 100%;
    max-width: 900px;
    border-collapse: collapse;
    th,
    td {
      text-align: left;
      vertical-align: top;
      padding: 10px 12px 10px 0;
      border-bottom: 1px solid var(--line);
      font-size: 0.9375rem;
    }
    th {
      font-weight: 650;
      width: 34%;
    }
  }
  &__len {
    width: 90px;
    white-space: nowrap;
    color: var(--c-ink, var(--c));
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
}
@media (max-width: 600px) {
  .ts__table th {
    width: 40%;
  }
}
</style>
