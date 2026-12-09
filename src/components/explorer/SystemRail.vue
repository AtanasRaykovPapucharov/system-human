<template>
  <div ref="rail" class="rail scroll-x" role="tablist" :aria-label="$t('explorer.pickSystem')">
    <button class="chip-btn" :class="{ 'is-active': modelValue === 'overview' }" role="tab" :aria-selected="modelValue === 'overview'" type="button" @click="pick('overview')">
      <q-icon name="sym_r_accessibility_new" size="18px" />{{ $t('common.overview') }}
    </button>
    <button
      v-for="s in systems"
      :key="s.id"
      :data-id="s.id"
      class="chip-btn"
      :class="{ 'is-active': modelValue === s.id }"
      :style="{ '--c': s.color }"
      role="tab"
      :aria-selected="modelValue === s.id"
      type="button"
      @click="pick(s.id)"
    >
      <span class="sys-dot" :style="{ '--c': s.color }" />{{ tx(s.name) }}
    </button>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { systems } from 'src/data'
import { useTx } from 'src/composables/useTx'

const props = defineProps({ modelValue: { type: String, default: 'overview' } })
const emit = defineEmits(['update:modelValue'])
const { tx } = useTx()
const rail = ref(null)

function pick(id) {
  emit('update:modelValue', id)
}
function reveal() {
  nextTick(() => {
    const el = rail.value?.querySelector(`[data-id="${props.modelValue}"]`)
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  })
}
watch(() => props.modelValue, reveal)
onMounted(reveal)
</script>

<style lang="scss" scoped>
.rail {
  display: flex;
  gap: 8px;
  padding: 4px 2px;
  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
  padding-inline: 16px;
}
</style>
