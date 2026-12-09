import { defineStore, acceptHMRUpdate } from 'pinia'
import { systemsById, partsById, diseasesById } from 'src/data'

export const MODES = ['explore', 'process', 'diseases', 'quiz']

export const useExplorerStore = defineStore('explorer', {
  state: () => ({
    /** 'overview' or a system id */
    systemId: 'overview',
    mode: 'explore',
    selectedPartId: null,
    hoveredPartId: null,
    diseaseId: null,
    processStep: 0,
    playing: false,
    /** skin (integumentary shell) opacity in the 3D view, 0..1 */
    xray: 0.18,
    /** show other systems faintly as anatomical context */
    context: true,
    /** dim everything except the selected part */
    isolate: false,
    /** "find it" quiz */
    quiz: { active: false, queue: [], index: 0, score: 0, answered: null, lastPick: null, done: false },
    /** incremented to ask the viewer to reset its camera */
    cameraResetTick: 0
  }),
  getters: {
    system: (s) => systemsById[s.systemId] || null,
    selectedPart: (s) => partsById[s.selectedPartId] || null,
    disease: (s) => diseasesById[s.diseaseId] || null,
    quizTarget: (s) => (s.quiz.active ? partsById[s.quiz.queue[s.quiz.index]] : null)
  },
  actions: {
    setSystem(id) {
      if (this.systemId === id) return
      this.systemId = systemsById[id] ? id : 'overview'
      this.selectedPartId = null
      this.diseaseId = null
      this.processStep = 0
      this.playing = false
      this.stopQuiz()
      if (this.systemId === 'overview' && this.mode !== 'explore') this.mode = 'explore'
      this.cameraResetTick++
    },
    setMode(m) {
      if (!MODES.includes(m)) return
      this.mode = m
      this.diseaseId = null
      this.playing = m === 'process'
      this.processStep = 0
      if (m !== 'quiz') this.stopQuiz()
      if (m !== 'explore') this.selectedPartId = null
    },
    select(partId) {
      this.selectedPartId = partId && partsById[partId] ? partId : null
    },
    hover(partId) {
      this.hoveredPartId = partId || null
    },
    selectDisease(id) {
      this.diseaseId = id && diseasesById[id] ? id : null
    },
    startQuiz(partIds, rounds = 8) {
      const pool = [...partIds]
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[pool[i], pool[j]] = [pool[j], pool[i]]
      }
      const queue = pool.slice(0, Math.min(rounds, pool.length))
      this.quiz = { active: true, queue, index: 0, score: 0, answered: null, lastPick: null, done: false }
    },
    answerQuiz(partId) {
      const q = this.quiz
      if (!q.active || q.answered !== null || q.done) return null
      const ok = partId === q.queue[q.index]
      q.answered = ok
      q.lastPick = partId
      if (ok) q.score++
      return ok
    },
    nextQuiz() {
      const q = this.quiz
      if (q.index + 1 >= q.queue.length) {
        q.done = true
      } else {
        q.index++
      }
      q.answered = null
      q.lastPick = null
    },
    stopQuiz() {
      this.quiz = { active: false, queue: [], index: 0, score: 0, answered: null, lastPick: null, done: false }
    },
    resetCamera() {
      this.cameraResetTick++
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useExplorerStore, import.meta.hot))
}
