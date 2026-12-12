<template>
  <div class="tools" :class="{ 'is-row': row }" role="toolbar" :aria-label="$t('tools.settings')">
    <q-btn class="tools__btn" flat round icon="sym_r_center_focus_strong" :aria-label="$t('tools.resetView')" @click="explorer.resetCamera()">
      <q-tooltip v-if="!row" v-bind="tip">{{ $t('tools.resetView') }} (R)</q-tooltip>
    </q-btn>

    <q-btn class="tools__btn" flat round icon="sym_r_contrast" :aria-label="$t('tools.xray')">
      <q-tooltip v-if="!row" v-bind="tip">{{ $t('tools.xray') }}</q-tooltip>
      <q-menu :anchor="row ? 'top middle' : 'center right'" :self="row ? 'bottom middle' : 'center left'" :offset="[8, 8]">
        <div class="tools__slider">
          <div class="t-small">{{ $t('tools.xray') }}</div>
          <q-slider v-model="explorer.xray" :min="0" :max="0.8" :step="0.02" color="primary" />
        </div>
      </q-menu>
    </q-btn>

    <q-btn v-for="tg in visible" :key="tg.key" class="tools__btn" :class="{ on: tg.on() }" flat round :icon="tg.icon" :aria-label="tg.label" :aria-pressed="tg.on()" @click="tg.toggle()">
      <q-tooltip v-if="!row" v-bind="tip">{{ tg.label }}{{ tg.kbd ? ` (${tg.kbd})` : '' }}</q-tooltip>
    </q-btn>

    <q-btn v-if="row" class="tools__btn" flat round icon="sym_r_more_horiz" :aria-label="$t('tools.more')">
      <q-menu anchor="top middle" self="bottom middle" :offset="[0, 8]">
        <q-list dense class="tools__menu">
          <q-item v-for="tg in overflow" :key="tg.key" v-ripple clickable @click="tg.toggle()">
            <q-item-section avatar><q-icon :name="tg.icon" /></q-item-section>
            <q-item-section>{{ tg.label }}</q-item-section>
            <q-item-section side><q-toggle :model-value="tg.on()" dense tabindex="-1" class="tools__toggle" /></q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useExplorerStore } from 'stores/explorer'
import { useSettingsStore } from 'stores/settings'

const props = defineProps({ row: Boolean })
const { t } = useI18n()
const explorer = useExplorerStore()
const settings = useSettingsStore()
const tip = { anchor: 'center right', self: 'center left' }
const showSex = computed(() => ['reproductive', 'endocrine', 'urinary', 'overview'].includes(explorer.systemId))

const toggles = computed(() => [
  { key: 'context', icon: 'sym_r_layers', label: t('tools.context'), kbd: 'C', on: () => explorer.context, toggle: () => (explorer.context = !explorer.context) },
  { key: 'labels', icon: 'sym_r_label', label: t('tools.labels'), kbd: 'L', on: () => settings.labels, toggle: () => (settings.labels = !settings.labels) },
  { key: 'isolate', icon: 'sym_r_filter_center_focus', label: t('tools.isolate'), kbd: 'I', on: () => explorer.isolate, toggle: () => (explorer.isolate = !explorer.isolate) },
  { key: 'animate', icon: 'sym_r_animation', label: t('tools.animate'), kbd: 'A', on: () => settings.animate, toggle: () => (settings.animate = !settings.animate) },
  { key: 'rotate', icon: 'sym_r_360', label: t('tools.autoRotate'), on: () => settings.autoRotate, toggle: () => (settings.autoRotate = !settings.autoRotate) },
  ...(showSex.value
    ? [
        {
          key: 'sex',
          icon: settings.sex === 'female' ? 'sym_r_female' : 'sym_r_male',
          label: `${t('explorer.sexToggle')}: ${t('common.' + settings.sex)}`,
          on: () => false,
          toggle: () => (settings.sex = settings.sex === 'female' ? 'male' : 'female')
        }
      ]
    : []),
  { key: 'quality', icon: 'sym_r_high_quality', label: t('tools.quality'), on: () => settings.quality === 'high', toggle: () => (settings.quality = settings.quality === 'high' ? 'balanced' : 'high') }
])
// on phones only the most used toggles stay in the bar, the rest go into a menu
const visible = computed(() => (props.row ? toggles.value.slice(0, 2) : toggles.value))
const overflow = computed(() => toggles.value.slice(2))
</script>

<style lang="scss" scoped>
.tools {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
  backdrop-filter: blur(14px);
  &.is-row {
    flex-direction: row;
  }
  &__btn {
    color: var(--muted);
    &.on {
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 14%, transparent);
    }
  }
  &__slider {
    width: 220px;
    padding: 12px 16px 6px;
  }
  &__toggle {
    pointer-events: none; // the whole row toggles
  }
  &__menu {
    min-width: 250px;
    padding: 4px 0;
  }
}
</style>
