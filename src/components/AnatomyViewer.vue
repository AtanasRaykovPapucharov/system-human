<template>
  <div ref="wrap" class="anatomy-viewer">
    <div ref="labelsEl" class="atlas-labels" aria-hidden="true" />
    <transition name="fade">
      <div v-if="!ready && !error" class="anatomy-viewer__loading">
        <div class="anatomy-viewer__spinner" />
        <span class="t-small t-muted">{{ $t('common.loading') }}</span>
      </div>
    </transition>
    <div v-if="error" class="anatomy-viewer__error" role="alert">
      <q-icon name="sym_r_view_in_ar" size="40px" />
      <p class="t-body q-mb-xs">{{ $t(error === 'lost' ? 'viewer.lost' : 'viewer.noWebgl') }}</p>
      <q-btn v-if="error === 'lost'" flat no-caps color="primary" :label="$t('viewer.reload')" @click="reload" />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

const props = defineProps({
  view: { type: Object, required: true },
  labels: { type: Array, default: () => [] },
  quality: { type: String, default: 'balanced' },
  dark: { type: Boolean, default: true },
  insets: { type: Object, default: () => ({ top: 0, bottom: 0 }) }
})
const emit = defineEmits(['pick', 'hover', 'ready'])

const wrap = ref(null)
const labelsEl = ref(null)
const ready = ref(false)
const error = ref('')
const scene = shallowRef(null)

onMounted(async () => {
  try {
    // three.js and the model builders are loaded on demand to keep the first page light
    if (!hasWebGL()) {
      error.value = 'nowebgl'
      return
    }
    const { AnatomyScene } = await import('src/three/AnatomyScene')
    const s = new AnatomyScene(wrap.value, {
      quality: props.quality,
      dark: props.dark,
      labelsLayer: labelsEl.value,
      onPick: (id) => emit('pick', id),
      onHover: (id) => emit('hover', id),
      onContextLost: () => (error.value = 'lost'),
      onReady: () => {
        ready.value = true
        emit('ready')
      }
    })
    scene.value = s
    s.view = { ...props.view }
    s.insets = { ...props.insets }
    await s.init()
    s.setLabels(props.labels)
  } catch (e) {
    console.error(e)
    error.value = 'nowebgl'
  }
})

onBeforeUnmount(() => scene.value?.dispose())

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
function reload() {
  location.reload()
}

watch(
  () => props.view,
  (v) => scene.value?.setView(v),
  { deep: true }
)
watch(
  () => props.labels,
  (l) => scene.value?.setLabels(l),
  { deep: true }
)
watch(
  () => props.insets,
  (i) => scene.value?.setInsets(i),
  { deep: true }
)
watch(
  () => props.quality,
  (q) => scene.value?.setQuality(q)
)
watch(
  () => props.dark,
  (d) => scene.value?.setDark(d)
)

defineExpose({
  focusPart: (id) => scene.value?.focusPart(id),
  focusParts: (ids) => scene.value?.focusParts(ids),
  frame: () => scene.value?.frameView(true)
})
</script>

<style lang="scss" scoped>
.anatomy-viewer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  :deep(.anatomy-canvas) {
    display: block;
    width: 100%;
    height: 100%;
    outline: none;
  }
  &__loading {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 14px;
    z-index: 3;
  }
  &__spinner {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 2px solid var(--line);
    border-top-color: var(--accent);
    animation: spin 0.9s linear infinite;
  }
  &__error {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 8px;
    padding: 24px;
    text-align: center;
    color: var(--muted);
    z-index: 3;
    p {
      max-width: 36ch;
    }
  }
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s var(--ease);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
