<template>
  <section class="sheet glass" :class="`is-${snap}`" :style="style" @transitionend="dragging = false">
    <div
      class="sheet__handle"
      role="button"
      tabindex="0"
      :aria-expanded="snap !== 'peek'"
      @pointerdown="onDown"
      @keydown.enter.prevent="cycle"
      @keydown.space.prevent="cycle"
    >
      <span class="sheet__grip" />
      <slot name="header" />
    </div>
    <div ref="body" class="sheet__body" :class="{ 'no-scroll': snap === 'peek' }">
      <slot />
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: 'peek' }, // 'peek' | 'half' | 'full'
  peek: { type: Number, default: 150 }
})
const emit = defineEmits(['update:modelValue'])

const snap = ref(props.modelValue)
const dragging = ref(false)
const dragY = ref(null)
const body = ref(null)
watch(
  () => props.modelValue,
  (v) => (snap.value = v)
)

const heights = () => {
  const vh = window.innerHeight
  return { peek: props.peek, half: Math.round(vh * 0.5), full: Math.round(vh * 0.86) }
}
const style = computed(() => {
  const h = heights()[snap.value]
  const cur = dragY.value !== null ? dragY.value : h
  return { height: `${cur}px`, transition: dragY.value !== null ? 'none' : undefined }
})

let start = null
function onDown(e) {
  start = { y: e.clientY, h: heights()[snap.value], t: performance.now() }
  dragging.value = true
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp, { once: true })
}
function onMove(e) {
  if (!start) return
  const hs = heights()
  dragY.value = Math.max(hs.peek - 40, Math.min(hs.full + 20, start.h + (start.y - e.clientY)))
}
function onUp(e) {
  window.removeEventListener('pointermove', onMove)
  if (!start) return
  const moved = start.y - e.clientY
  const fast = Math.abs(moved) / Math.max(1, performance.now() - start.t) > 0.5
  const hs = heights()
  let next = snap.value
  if (Math.abs(moved) < 6) next = snap.value === 'peek' ? 'half' : snap.value === 'half' ? 'full' : 'peek'
  else if (fast) next = moved > 0 ? (snap.value === 'peek' ? 'half' : 'full') : snap.value === 'full' ? 'half' : 'peek'
  else {
    const cur = dragY.value ?? hs[snap.value]
    next = Object.entries(hs).sort((a, b) => Math.abs(a[1] - cur) - Math.abs(b[1] - cur))[0][0]
  }
  dragY.value = null
  start = null
  set(next)
}
function cycle() {
  set(snap.value === 'peek' ? 'half' : snap.value === 'half' ? 'full' : 'peek')
}
function set(v) {
  snap.value = v
  emit('update:modelValue', v)
  if (v === 'peek' && body.value) body.value.scrollTop = 0
}
</script>

<style lang="scss" scoped>
.sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 6;
  border-radius: var(--radius-l) var(--radius-l) 0 0;
  border-bottom: 0;
  display: flex;
  flex-direction: column;
  transition: height 0.35s var(--ease);
  color: var(--ink);
  &__handle {
    flex: none;
    padding: 8px 16px 6px;
    touch-action: none;
    cursor: grab;
    user-select: none;
  }
  &__grip {
    display: block;
    width: 40px;
    height: 4px;
    border-radius: 4px;
    background: var(--line-strong);
    margin: 0 auto 8px;
  }
  &__body {
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0 16px 20px;
    &.no-scroll {
      overflow: hidden;
    }
  }
}
</style>
