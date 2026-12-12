<template>
  <div class="dp">
    <template v-if="!disease">
      <h2 class="t-h2">{{ $t('modes.diseases') }}</h2>
      <p class="t-small t-muted">{{ $t('modeHints.diseases') }}</p>
      <ul class="dp__list">
        <li v-for="d in system.diseases" :key="d.id">
          <button class="dp__item" type="button" @click="explorer.selectDisease(d.id)">
            <span class="dp__name">{{ tx(d.name) }}</span>
            <span class="t-small t-muted dp__parts">{{ d.parts.map((p) => tx(partsById[p].name)).join(', ') }}</span>
            <q-icon name="sym_r_chevron_right" size="18px" class="t-muted" />
          </button>
        </li>
      </ul>
    </template>

    <article v-else>
      <q-btn flat dense no-caps icon="sym_r_arrow_back" :label="$t('modes.diseases')" class="dp__back" @click="explorer.selectDisease(null)" />
      <div class="dp__title">
        <h2 class="t-h2 q-mt-sm">{{ tx(disease.name) }}</h2>
        <ReadAloud :text="readText" :watch-key="disease.id" />
      </div>
      <p class="t-body q-mt-sm">{{ tx(disease.desc) }}</p>

      <h3 class="t-h3 dp__h">{{ $t('explorer.affected') }}</h3>
      <div class="dp__chips">
        <button v-for="p in disease.parts" :key="p" class="chip-btn" type="button" style="--c: #ff3b4e" @click="emit('part', p)">
          <span class="sys-dot" style="--c: #ff3b4e" />{{ tx(partsById[p].name) }}
        </button>
      </div>

      <h3 class="t-h3 dp__h">{{ $t('explorer.symptoms') }}</h3>
      <ul class="dp__symptoms">
        <li v-for="(s, i) in disease.symptoms" :key="i">{{ tx(s) }}</li>
      </ul>

      <dl class="dp__facts">
        <div>
          <dt>{{ $t('explorer.causes') }}</dt>
          <dd>{{ tx(disease.causes) }}</dd>
        </div>
        <div>
          <dt>{{ $t('explorer.prevention') }}</dt>
          <dd>{{ tx(disease.prevention) }}</dd>
        </div>
        <div>
          <dt>{{ $t('explorer.treatment') }}</dt>
          <dd>{{ tx(disease.treatment) }}</dd>
        </div>
      </dl>
      <p class="dp__note t-small">
        <q-icon name="sym_r_info" size="16px" />
        {{ $t('explorer.disclaimer') }}
      </p>
    </article>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { partsById, diseasesById } from 'src/data'
import { useExplorerStore } from 'stores/explorer'
import { useProgressStore } from 'stores/progress'
import { useTx } from 'src/composables/useTx'
import { useI18n } from 'vue-i18n'
import ReadAloud from 'components/ReadAloud.vue'

defineProps({ system: { type: Object, required: true } })
const emit = defineEmits(['part'])
const explorer = useExplorerStore()
const progress = useProgressStore()
const { tx } = useTx()
const disease = computed(() => diseasesById[explorer.diseaseId] || null)
const { t } = useI18n()
function readText() {
  const d = disease.value
  return [
    tx(d.name),
    tx(d.desc),
    t('explorer.symptoms') + ': ' + d.symptoms.map(tx).join(', '),
    t('explorer.causes') + ': ' + tx(d.causes),
    t('explorer.prevention') + ': ' + tx(d.prevention),
    t('explorer.treatment') + ': ' + tx(d.treatment)
  ].join('. ')
}
watch(
  () => explorer.diseaseId,
  (id) => progress.markDisease(id),
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.dp {
  &__list {
    list-style: none;
    padding: 0;
    margin: 12px 0 0;
  }
  &__item {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto auto;
    column-gap: 10px;
    padding: 12px 6px;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
    &:hover {
      background: var(--bg-2);
    }
    .q-icon {
      grid-row: 1 / span 2;
      grid-column: 2;
      align-self: center;
    }
  }
  &__name {
    font-weight: 600;
  }
  &__title {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  &__back {
    color: var(--muted);
    margin-left: -8px;
  }
  &__h {
    margin: 18px 0 8px;
  }
  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  &__symptoms {
    margin: 0;
    padding-left: 1.1em;
    li {
      margin: 4px 0;
    }
    li::marker {
      color: #ff3b4e;
    }
  }
  &__facts {
    margin: 18px 0 0;
    display: grid;
    gap: 12px;
    div {
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--bg-2);
      border: 1px solid var(--line);
    }
    dt {
      font-weight: 650;
      font-size: 0.875rem;
      margin-bottom: 4px;
    }
    dd {
      margin: 0;
      line-height: 1.55;
    }
  }
  &__note {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    color: var(--muted);
    margin-top: 16px;
  }
}
</style>
