<template>
  <div class="ov">
    <template v-if="system">
      <header class="ov__head">
        <q-icon :name="system.icon" size="28px" :style="{ '--c': system.color, color: 'var(--c-ink, var(--c))' }" />
        <div>
          <h2 class="t-h2">{{ tx(system.name) }}</h2>
          <p class="t-small t-muted q-ma-none">{{ tx(system.tagline) }}</p>
        </div>
      </header>
      <p class="t-body ov__text">{{ tx(system.overview) }}</p>
      <dl class="ov__stats">
        <div v-for="(s, i) in system.stats" :key="i" class="ov__stat">
          <dt class="ov__stat-v" :style="{ '--c': system.color, color: 'var(--c-ink, var(--c))' }">{{ tx(s.value) }}</dt>
          <dd class="t-small t-muted">{{ tx(s.label) }}</dd>
        </div>
      </dl>
      <div class="ov__list-head">
        <h3 class="t-h3">{{ $t('common.parts') }}</h3>
        <span class="t-small t-muted">{{ studiedCount }}/{{ visibleParts.length }} · {{ $t('common.studied').toLowerCase() }}</span>
      </div>
      <q-linear-progress :value="studiedCount / Math.max(1, visibleParts.length)" rounded size="4px" :style="{ '--c': system.color, color: 'var(--c-ink, var(--c))' }" track-color="transparent" class="q-mb-sm" />
      <ul class="ov__parts">
        <li v-for="p in visibleParts" :key="p.id">
          <button class="ov__part" type="button" @click="emit('select', p.id)" @mouseenter="emit('hover', p.id)" @mouseleave="emit('hover', null)">
            <span class="ov__check" :class="{ done: progress.studied.has(p.id) }">
              <q-icon :name="progress.studied.has(p.id) ? 'sym_r_check' : 'sym_r_circle'" size="14px" />
            </span>
            <span class="ov__part-name">{{ tx(p.name) }}</span>
            <span v-if="p.home !== system.id" class="ov__shared t-small">
              <span class="sys-dot" :style="{ '--c': systemsById[p.home].color }" />
            </span>
            <q-icon name="sym_r_chevron_right" size="18px" class="t-muted" />
          </button>
        </li>
      </ul>
    </template>

    <template v-else>
      <h2 class="t-h2">{{ $t('explorer.overviewTitle') }}</h2>
      <p class="t-body ov__text">{{ $t('explorer.overviewText') }}</p>
      <ul class="ov__systems">
        <li v-for="s in systems" :key="s.id">
          <button class="ov__sys" type="button" :style="{ '--c': s.color }" @click="emit('system', s.id)">
            <q-icon :name="s.icon" size="22px" :style="{ '--c': s.color, color: 'var(--c-ink, var(--c))' }" />
            <span class="ov__sys-text">
              <span class="ov__part-name">{{ tx(s.name) }}</span>
              <span class="t-small t-muted">{{ tx(s.tagline) }}</span>
            </span>
            <q-circular-progress :value="progress.systemProgress(s.id) * 100" size="26px" :thickness="0.22" :style="{ '--c': s.color, color: 'var(--c-ink, var(--c))' }" track-color="grey-8" />
          </button>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { systems, systemsById, partsById, partVisibleForSex } from 'src/data'
import { useProgressStore } from 'stores/progress'
import { useSettingsStore } from 'stores/settings'
import { useTx } from 'src/composables/useTx'

const props = defineProps({ system: { type: Object, default: null } })
const emit = defineEmits(['select', 'hover', 'system'])
const { tx } = useTx()
const progress = useProgressStore()
const settings = useSettingsStore()

const visibleParts = computed(() => (props.system ? props.system.partIds.map((id) => partsById[id]).filter((p) => partVisibleForSex(p, settings.sex)) : []))
const studiedCount = computed(() => visibleParts.value.filter((p) => progress.studied.has(p.id)).length)
</script>

<style lang="scss" scoped>
.ov {
  &__head {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    margin-bottom: 12px;
  }
  &__text {
    color: var(--ink);
    opacity: 0.92;
  }
  &__stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin: 16px 0 20px;
  }
  &__stat {
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--bg-2);
    border: 1px solid var(--line);
    dd {
      margin: 2px 0 0;
    }
  }
  &__stat-v {
    font: 600 0.95rem/1.2 var(--font-display);
    white-space: nowrap;
  }
  &__list-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  &__parts,
  &__systems {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  &__part,
  &__sys {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 8px;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
    border-radius: 0;
    &:hover {
      background: var(--bg-2);
    }
  }
  &__sys {
    padding: 12px 8px;
  }
  &__sys-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  &__part-name {
    flex: 1;
    font-weight: 550;
  }
  &__check {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: var(--line-strong);
    &.done {
      color: var(--bg);
      background: var(--accent);
    }
  }
}
</style>
