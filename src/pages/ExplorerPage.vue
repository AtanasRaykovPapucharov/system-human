<template>
  <q-page class="explorer" :style-fn="pageStyle" :style="{ '--c': system?.color || 'var(--accent)' }">
    <div class="explorer__stage">
      <div class="explorer__plate" aria-hidden="true" />
      <AnatomyViewer ref="viewer" :view="view" :labels="labels" :quality="settings.quality" :dark="settings.dark" :insets="insets" @pick="onPick" @hover="explorer.hover($event)" @ready="onViewerReady" />
    </div>

    <div class="explorer__top">
      <SystemRail :model-value="explorer.systemId" @update:model-value="goSystem" />
    </div>

    <ViewTools v-show="desktop || sheet === 'peek'" class="explorer__tools" :row="!desktop" :style="desktop ? null : { bottom: peekHeight + 12 + 'px' }" />

    <!-- quiz prompt floating on the canvas (mobile) -->
    <transition name="pop">
      <div v-if="!desktop && explorer.mode === 'quiz' && explorer.quiz.active && !explorer.quiz.done && sheet === 'peek'" class="explorer__quiz-chip glass">
        <span class="t-small t-muted">{{ $t('explorer.quizFind') }}</span>
        <b>{{ tx(explorer.quizTarget?.name) }}</b>
      </div>
    </transition>

    <aside v-if="desktop" class="explorer__panel glass">
      <div v-if="system" class="explorer__panel-modes">
        <ModeSwitch :model-value="explorer.mode" :style="{ '--c': system.color }" @update:model-value="setMode" />
      </div>
      <div class="explorer__panel-body">
        <ExplorerPanel @focus="focusSelected" @select="select" @system="goSystem" @step="stepPart" @skip="onPick('__skip__')" />
      </div>
    </aside>

    <BottomSheet v-else v-model="sheet" :peek="peekHeight">
      <template #header>
        <div class="sheet-head">
          <ModeSwitch v-if="system" :model-value="explorer.mode" :style="{ '--c': system.color }" @update:model-value="setMode" @pointerdown.stop />
        </div>
      </template>
      <ExplorerPanel @focus="focusSelected" @select="select" @system="goSystem" @step="stepPart" @skip="onPick('__skip__')" />
    </BottomSheet>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { systemsById, partsById, partVisibleForSex } from 'src/data'
import { useExplorerStore } from 'stores/explorer'
import { useSettingsStore } from 'stores/settings'
import { useProgressStore } from 'stores/progress'
import { useGameStore, XP } from 'stores/game'
import { useTx } from 'src/composables/useTx'
import AnatomyViewer from 'components/AnatomyViewer.vue'
import SystemRail from 'components/explorer/SystemRail.vue'
import ModeSwitch from 'components/explorer/ModeSwitch.vue'
import ViewTools from 'components/explorer/ViewTools.vue'
import ExplorerPanel from 'components/explorer/ExplorerPanel.vue'
import BottomSheet from 'components/BottomSheet.vue'

defineOptions({ name: 'ExplorerPage' })

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const explorer = useExplorerStore()
const settings = useSettingsStore()
const progress = useProgressStore()
const game = useGameStore()
const { tx } = useTx()

const viewer = ref(null)
const sheet = ref('peek')
const flash = ref(null)
const desktop = computed(() => $q.screen.gt.sm)
const peekHeight = computed(() => (explorer.system ? 172 : 128))
const insets = computed(() => (desktop.value ? { top: 64, bottom: 0 } : { top: 58, bottom: peekHeight.value + 64 }))
const system = computed(() => explorer.system)

const pageStyle = (offset) => ({ height: `calc(100dvh - ${offset}px)`, minHeight: 0 })

// ── Route ⇄ store sync ───────────────────────────────────
function syncFromRoute() {
  const sid = systemsById[route.params.systemId] ? route.params.systemId : 'overview'
  explorer.setSystem(sid)
  const pid = route.params.partId
  if (pid && partsById[pid]) {
    if (partsById[pid].sex && partsById[pid].sex !== settings.sex) settings.sex = partsById[pid].sex
    if (explorer.mode !== 'explore') explorer.setMode('explore')
    explorer.select(pid)
  } else if (!pid && explorer.selectedPartId) {
    explorer.select(null)
  }
  if (route.query.mode && sid !== 'overview') {
    explorer.setMode(String(route.query.mode))
    if (route.query.disease) explorer.selectDisease(String(route.query.disease))
    router.replace({ path: route.path })
  }
}
watch(() => [route.params.systemId, route.params.partId, route.query.mode], syncFromRoute, { immediate: true })

function pathFor(sid, pid) {
  if (!sid || sid === 'overview') return pid ? `/explore/${partsById[pid].home}/${pid}` : '/explore'
  return pid ? `/explore/${sid}/${pid}` : `/explore/${sid}`
}
function goSystem(id) {
  router.push(pathFor(id, null))
  if (!desktop.value && sheet.value === 'full') sheet.value = 'half'
}
function select(id) {
  const sid = explorer.systemId === 'overview' && id ? partsById[id].home : explorer.systemId
  if (explorer.mode !== 'explore') explorer.setMode('explore')
  router.replace(pathFor(sid, id))
  if (id && !desktop.value && sheet.value === 'peek') sheet.value = 'half'
}
function setMode(m) {
  explorer.setMode(m)
  if (explorer.selectedPartId) router.replace(pathFor(explorer.systemId, null))
  if (!desktop.value && sheet.value === 'peek' && m !== 'quiz') sheet.value = 'half'
}
function stepPart(d) {
  const list = (system.value?.partIds || []).filter((id) => partVisibleForSex(partsById[id], settings.sex))
  if (!list.length) return
  const i = list.indexOf(explorer.selectedPartId)
  select(list[(i + d + list.length) % list.length])
}
function focusSelected() {
  if (explorer.selectedPartId) viewer.value?.focusPart(explorer.selectedPartId)
}

function onViewerReady() {
  if (explorer.disease) setTimeout(() => viewer.value?.focusParts(explorer.disease.parts), 100)
}

// ── Picking on the model ─────────────────────────────────
let flashTimer = null
function onPick(id) {
  if (explorer.mode === 'quiz') {
    // in quiz mode the model is only a game board
    if (!explorer.quiz.active || explorer.quiz.done || !id || explorer.quiz.answered !== null) return
    const target = explorer.quiz.queue[explorer.quiz.index]
    const ok = explorer.answerQuiz(id)
    if (ok) {
      game.addXp(XP.findCorrect, 'findCorrect')
      game.track('findCorrect')
    }
    flash.value = { id, ok, target }
    clearTimeout(flashTimer)
    flashTimer = setTimeout(() => (flash.value = null), ok ? 1200 : 2400)
    return
  }
  if (!id) {
    if (explorer.mode === 'explore' && explorer.selectedPartId) select(null)
    return
  }
  if (explorer.systemId !== 'overview' && !partsById[id].systems.includes(explorer.systemId)) {
    // clicked a context organ from another system → jump there
    router.push(pathFor(partsById[id].home, id))
    return
  }
  select(id === explorer.selectedPartId ? null : id)
}
watch(
  () => explorer.quiz.index,
  () => (flash.value = null)
)
watch(
  () => explorer.selectedPartId,
  (id) => progress.markStudied(id)
)
watch(
  () => explorer.diseaseId,
  (id, old) => {
    if (id) setTimeout(() => viewer.value?.focusParts(explorer.disease.parts), 60)
    else if (old) viewer.value?.frame()
  }
)
watch(
  () => explorer.cameraResetTick,
  () => viewer.value?.frame()
)

// ── View model passed to the 3D scene ────────────────────
const focusParts = computed(() => {
  if (!system.value) return []
  if (explorer.mode === 'process') return system.value.process.steps[explorer.processStep]?.parts || []
  if (explorer.mode === 'diseases' && explorer.disease) return explorer.disease.parts
  return []
})
const view = computed(() => ({
  systemId: explorer.systemId,
  mode: explorer.mode,
  selected: explorer.mode === 'explore' ? explorer.selectedPartId : null,
  hovered: explorer.hoveredPartId,
  focus: focusParts.value,
  focusKind: explorer.mode === 'diseases' ? 'disease' : 'process',
  flash: flash.value,
  xray: explorer.xray,
  context: explorer.context,
  isolate: explorer.isolate,
  sex: settings.sex,
  animate: settings.animate && (explorer.mode !== 'process' || explorer.playing),
  autoRotate: settings.autoRotate,
  reducedMotion: settings.reducedMotion
}))

const labels = computed(() => {
  const out = []
  const color = system.value?.color || '#46d4c0'
  const name = (id) => tx(partsById[id]?.name)
  if (settings.labels) {
    if (view.value.selected) out.push({ id: view.value.selected, text: name(view.value.selected), color, kind: 'primary' })
    focusParts.value.forEach((id) => partVisibleForSex(partsById[id], settings.sex) && out.push({ id, text: name(id), color: explorer.mode === 'diseases' ? '#ff3b4e' : color, kind: 'secondary' }))
  }
  if (flash.value) {
    out.push({ id: flash.value.target, text: name(flash.value.target), color: '#3ddc84', kind: 'primary' })
    if (!flash.value.ok && flash.value.id !== '__skip__') out.push({ id: flash.value.id, text: name(flash.value.id), color: '#ff3b4e', kind: 'secondary' })
  }
  const h = explorer.hoveredPartId
  if (h && h !== view.value.selected && !(explorer.mode === 'quiz' && explorer.quiz.active)) out.push({ id: h, text: name(h), color, kind: 'hover' })
  return out
})

// ── Keyboard shortcuts ───────────────────────────────────
const MODE_KEYS = { 1: 'explore', 2: 'process', 3: 'diseases', 4: 'quiz' }
function onKey(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
  const tag = e.target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable || document.querySelector('.q-dialog')) return
  const k = e.key.toLowerCase()
  if (k === 'arrowright' || k === 'arrowleft') {
    if (explorer.mode === 'explore' && system.value) stepPart(k === 'arrowright' ? 1 : -1)
    else if (explorer.mode === 'process' && system.value) {
      const n = system.value.process.steps.length
      explorer.processStep = (explorer.processStep + (k === 'arrowright' ? 1 : -1) + n) % n
    } else return
  } else if (k === 'escape') {
    if (explorer.selectedPartId) select(null)
    else if (explorer.diseaseId) explorer.selectDisease(null)
    else return
  } else if (k === 'r') explorer.resetCamera()
  else if (k === 'f') focusSelected()
  else if (k === 'c') explorer.context = !explorer.context
  else if (k === 'l') settings.labels = !settings.labels
  else if (k === 'i') explorer.isolate = !explorer.isolate
  else if (k === 'a') settings.animate = !settings.animate
  else if (k === ' ' && explorer.mode === 'process') explorer.playing = !explorer.playing
  else if (MODE_KEYS[k] && system.value) setMode(MODE_KEYS[k])
  else return
  e.preventDefault()
}
window.addEventListener('keydown', onKey)

onBeforeUnmount(() => {
  clearTimeout(flashTimer)
  explorer.hover(null)
  window.removeEventListener('keydown', onKey)
})
</script>

<style lang="scss" scoped>
.explorer {
  position: relative;
  overflow: hidden;
  &__stage {
    position: absolute;
    inset: 0;
  }
  &__plate {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 50% 60% at 50% 48%, color-mix(in srgb, var(--c) 12%, transparent), transparent 70%),
      radial-gradient(ellipse 40% 55% at 50% 50%, var(--plate-shade, transparent), transparent 75%),
      linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 40px 40px,
      linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 40px 40px;
    transition: background 0.6s var(--ease);
  }
  &__top {
    position: absolute;
    top: 10px;
    left: 0;
    right: 0;
    z-index: 4;
    display: flex;
    flex-direction: column;
    gap: 10px;
    pointer-events: none;
    > * {
      pointer-events: auto;
    }
  }
  &__panel-modes {
    padding: 14px 14px 0;
  }
  &__tools {
    position: absolute;
    z-index: 4;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
  }
  &__panel {
    position: absolute;
    z-index: 5;
    top: 14px;
    right: 14px;
    bottom: 14px;
    width: clamp(340px, 30vw, 420px);
    border-radius: var(--radius-l);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    color: var(--ink);
  }
  &__panel-body {
    flex: 1;
    overflow-y: auto;
    padding: 22px 22px 28px;
  }
  &__quiz-chip {
    position: absolute;
    z-index: 5;
    left: 50%;
    top: 64px;
    transform: translateX(-50%);
    padding: 10px 18px;
    border-radius: 999px;
    display: flex;
    gap: 8px;
    align-items: baseline;
    color: var(--ink);
    white-space: nowrap;
  }
}
@media (min-width: 1024px) {
  .explorer__top,
  .explorer__stage {
    right: calc(clamp(340px, 30vw, 420px) + 28px);
  }
}
@media (max-width: 1023px) {
  .explorer__tools {
    top: auto;
    transform: none;
    left: 50%;
    translate: -50% 0;
    bottom: 196px;
  }
}
.sheet-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  &__title {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 24px;
    span.t-h3 {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.25s var(--ease), transform 0.25s var(--ease);
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translate(-50%, -6px);
}
</style>
