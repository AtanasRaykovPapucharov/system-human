<template>
  <article class="pp">
    <nav class="pp__nav">
      <q-btn flat dense no-caps icon="sym_r_arrow_back" :label="tx(system?.name)" class="pp__back" @click="emit('close')" />
      <div class="pp__pager">
        <q-btn flat round dense icon="sym_r_chevron_left" :aria-label="$t('common.prev')" @click="emit('step', -1)" />
        <q-btn flat round dense icon="sym_r_chevron_right" :aria-label="$t('common.next')" @click="emit('step', 1)" />
      </div>
    </nav>

    <header class="pp__head">
      <h2 class="t-h2">{{ tx(part.name) }}</h2>
      <div v-if="part.latin" class="t-latin">{{ part.latin }}</div>
    </header>

    <div class="pp__chips">
      <router-link v-for="sid in part.systems" :key="sid" :to="`/explore/${sid}/${part.id}`" class="chip-btn pp__chip" :style="{ '--c': systemsById[sid].color }" :class="{ 'is-active': sid === system?.id }">
        <span class="sys-dot" :style="{ '--c': systemsById[sid].color }" />{{ tx(systemsById[sid].name) }}
      </router-link>
      <span class="pp__actions">
        <ReadAloud :text="readText" :watch-key="part.id" />
        <q-btn flat dense round icon="sym_r_share" :aria-label="$t('common.share')" @click="share">
          <q-tooltip>{{ $t('common.share') }}</q-tooltip>
        </q-btn>
        <q-btn flat dense no-caps icon="sym_r_zoom_in" :label="$t('tools.focus')" class="pp__zoom" @click="emit('focus')" />
      </span>
    </div>

    <p class="t-body">{{ tx(part.desc) }}</p>

    <h3 class="t-h3 pp__h">{{ $t('common.functions') }}</h3>
    <ul class="pp__fn">
      <li v-for="(f, i) in part.functions" :key="i">{{ tx(f) }}</li>
    </ul>

    <aside class="pp__fact" :style="{ '--c': system?.color }">
      <q-icon name="sym_r_lightbulb" size="20px" />
      <div>
        <div class="pp__fact-title">{{ $t('common.fact') }}</div>
        <p class="t-small q-ma-none">{{ tx(part.fact) }}</p>
      </div>
    </aside>

    <template v-if="diseases.length">
      <h3 class="t-h3 pp__h">{{ $t('common.relatedDiseases') }}</h3>
      <div class="pp__diseases">
        <button v-for="d in diseases" :key="d.id" class="chip-btn" type="button" @click="emit('disease', d)">
          <q-icon name="sym_r_coronavirus" size="16px" />{{ tx(d.name) }}
        </button>
      </div>
    </template>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { copyToClipboard, useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { systemsById, diseasesById } from 'src/data'
import { useTx } from 'src/composables/useTx'
import ReadAloud from 'components/ReadAloud.vue'

const props = defineProps({ part: { type: Object, required: true }, system: { type: Object, default: null } })
const emit = defineEmits(['close', 'step', 'focus', 'disease'])
const { tx } = useTx()
const diseases = computed(() => props.part.diseaseIds.map((id) => diseasesById[id]))
const $q = useQuasar()
const { t } = useI18n()

function readText() {
  const p = props.part
  return [tx(p.name), tx(p.desc), t('common.functions') + ': ' + p.functions.map(tx).join('. '), t('common.fact') + ': ' + tx(p.fact)].join('. ')
}

async function share() {
  const url = location.href
  const title = tx(props.part.name)
  try {
    if (navigator.share && $q.platform.is.mobile) {
      await navigator.share({ title, url })
      return
    }
    await copyToClipboard(url)
    $q.notify({ message: t('common.linkCopied'), icon: 'sym_r_check_circle', color: 'positive' })
  } catch {
    /* the user closed the share sheet */
  }
}
</script>

<style lang="scss" scoped>
.pp {
  &__nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: -4px -8px 8px;
  }
  &__back {
    color: var(--muted);
    font-weight: 550;
  }
  &__head {
    margin-bottom: 12px;
  }
  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin-bottom: 14px;
  }
  &__chip {
    text-decoration: none;
    height: 30px;
    font-size: 0.8125rem;
  }
  &__actions {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--muted);
  }
  &__zoom {
    color: var(--accent);
  }
  &__h {
    margin: 18px 0 8px;
  }
  &__fn {
    margin: 0;
    padding-left: 1.1em;
    li {
      margin: 4px 0;
      line-height: 1.5;
    }
    li::marker {
      color: var(--accent);
    }
  }
  &__fact {
    display: flex;
    gap: 12px;
    margin-top: 18px;
    padding: 14px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--c) 10%, var(--bg-2));
    border: 1px solid color-mix(in srgb, var(--c) 30%, transparent);
    .q-icon {
      color: var(--c-ink, var(--c));
    }
  }
  &__fact-title {
    font-weight: 650;
    font-size: 0.875rem;
    margin-bottom: 2px;
  }
  &__diseases {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}
</style>
