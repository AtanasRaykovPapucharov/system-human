<template>
  <div class="modes" role="tablist">
    <button
      v-for="m in modes"
      :key="m.id"
      class="modes__btn"
      :class="{ 'is-active': modelValue === m.id }"
      type="button"
      role="tab"
      :aria-selected="modelValue === m.id"
      :disabled="disabled"
      @click="emit('update:modelValue', m.id)"
    >
      <q-icon :name="m.icon" size="18px" />
      <span>{{ $t('modes.' + m.id) }}</span>
    </button>
  </div>
</template>

<script setup>
defineProps({ modelValue: { type: String, default: 'explore' }, disabled: Boolean })
const emit = defineEmits(['update:modelValue'])
const modes = [
  { id: 'explore', icon: 'sym_r_touch_app' },
  { id: 'process', icon: 'sym_r_play_circle' },
  { id: 'diseases', icon: 'sym_r_coronavirus' },
  { id: 'quiz', icon: 'sym_r_target' }
]
</script>

<style lang="scss" scoped>
.modes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: var(--bg-2);
  border: 1px solid var(--line);
  &__btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 7px 4px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--muted);
    font: 600 0.75rem/1.1 var(--font-body);
    cursor: pointer;
    transition: background 0.2s var(--ease), color 0.2s var(--ease);
    &:hover:not(:disabled) {
      color: var(--ink);
    }
    &.is-active {
      background: var(--surface-solid);
      color: var(--ink);
      box-shadow: 0 1px 0 var(--line-strong) inset, 0 4px 14px rgba(0, 0, 0, 0.12);
      :deep(.q-icon) {
        color: var(--c-ink, var(--c, var(--accent)));
      }
    }
    &:disabled {
      opacity: 0.4;
      cursor: default;
    }
  }
}
</style>
