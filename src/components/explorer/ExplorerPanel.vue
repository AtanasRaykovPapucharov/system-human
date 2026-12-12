<template>
  <div class="panel">
    <template v-if="!system">
      <PartPanel v-if="part" :part="part" :system="partSystem" @close="emit('select', null)" @step="emit('step', $event)" @focus="emit('focus')" @disease="openDisease" />
      <OverviewPanel v-else @system="emit('system', $event)" />
    </template>

    <template v-else-if="explorer.mode === 'explore'">
      <PartPanel v-if="part" :part="part" :system="system" @close="emit('select', null)" @step="emit('step', $event)" @focus="emit('focus')" @disease="openDisease" />
      <OverviewPanel v-else :system="system" @select="emit('select', $event)" @hover="explorer.hover($event)" />
    </template>

    <ProcessPanel v-else-if="explorer.mode === 'process'" :system="system" />
    <DiseasePanel v-else-if="explorer.mode === 'diseases'" :system="system" @part="emit('select', $event)" />
    <FindQuizPanel v-else-if="explorer.mode === 'quiz'" :system="system" @skip="emit('skip')" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { systemsById } from 'src/data'
import { useExplorerStore } from 'stores/explorer'
import OverviewPanel from './OverviewPanel.vue'
import PartPanel from './PartPanel.vue'
import ProcessPanel from './ProcessPanel.vue'
import DiseasePanel from './DiseasePanel.vue'
import FindQuizPanel from './FindQuizPanel.vue'

const emit = defineEmits(['focus', 'select', 'system', 'step', 'skip'])
const explorer = useExplorerStore()
const system = computed(() => explorer.system)
const part = computed(() => explorer.selectedPart)
const partSystem = computed(() => (part.value ? systemsById[part.value.home] : null))

const router = useRouter()
function openDisease(d) {
  router.push({ path: `/explore/${d.systemId}`, query: { mode: 'diseases', disease: d.id } })
}
</script>
