<template>
  <div class="tools" :class="{ 'is-row': row }">
    <q-btn class="tools__btn" flat round icon="sym_r_center_focus_strong" :aria-label="$t('tools.resetView')" @click="explorer.resetCamera()">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.resetView') }}</q-tooltip>
    </q-btn>

    <q-btn class="tools__btn" flat round icon="sym_r_contrast" :aria-label="$t('tools.xray')">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.xray') }}</q-tooltip>
      <q-menu anchor="center right" self="center left" :offset="[8, 0]" class="tools__menu">
        <div class="tools__slider">
          <div class="t-small">{{ $t('tools.xray') }}</div>
          <q-slider v-model="explorer.xray" :min="0" :max="0.8" :step="0.02" color="primary" />
        </div>
      </q-menu>
    </q-btn>

    <q-btn class="tools__btn" :class="{ on: explorer.context }" flat round icon="sym_r_layers" :aria-label="$t('tools.context')" :aria-pressed="explorer.context" @click="explorer.context = !explorer.context">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.context') }}</q-tooltip>
    </q-btn>

    <q-btn class="tools__btn" :class="{ on: settings.labels }" flat round icon="sym_r_label" :aria-label="$t('tools.labels')" :aria-pressed="settings.labels" @click="settings.labels = !settings.labels">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.labels') }}</q-tooltip>
    </q-btn>

    <q-btn class="tools__btn" :class="{ on: settings.animate }" flat round icon="sym_r_animation" :aria-label="$t('tools.animate')" :aria-pressed="settings.animate" @click="settings.animate = !settings.animate">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.animate') }}</q-tooltip>
    </q-btn>

    <q-btn class="tools__btn" :class="{ on: settings.autoRotate }" flat round icon="sym_r_360" :aria-label="$t('tools.autoRotate')" :aria-pressed="settings.autoRotate" @click="settings.autoRotate = !settings.autoRotate">
      <q-tooltip anchor="center right" self="center left">{{ $t('tools.autoRotate') }}</q-tooltip>
    </q-btn>

    <q-btn v-if="showSex" class="tools__btn tools__sex" flat round :aria-label="$t('explorer.sexToggle')" @click="settings.sex = settings.sex === 'female' ? 'male' : 'female'">
      <q-icon :name="settings.sex === 'female' ? 'sym_r_female' : 'sym_r_male'" />
      <q-tooltip anchor="center right" self="center left">{{ $t('explorer.sexToggle') }}: {{ $t('common.' + settings.sex) }}</q-tooltip>
    </q-btn>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useExplorerStore } from 'stores/explorer'
import { useSettingsStore } from 'stores/settings'

defineProps({ row: Boolean })
const explorer = useExplorerStore()
const settings = useSettingsStore()
const showSex = computed(() => ['reproductive', 'endocrine', 'urinary', 'overview'].includes(explorer.systemId))
</script>

<style lang="scss" scoped>
.tools {
  display: flex;
  flex-direction: column;
  gap: 6px;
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
}
</style>
