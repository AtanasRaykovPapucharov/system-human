import { defineStore, acceptHMRUpdate } from 'pinia'
import { persist } from './persist'
import { systems, partsById } from 'src/data'

export const useProgressStore = defineStore('progress', {
  state: () => ({
    studied: new Set(),
    diseasesSeen: new Set(),
    /** best text-quiz score per system id ('all' included), in % */
    quizBest: {},
    /** best "find it on the model" score per system id, in % */
    findBest: {},
    /** flashcards (Leitner boxes): { [partId]: { box: 1..5, due: ms timestamp } } */
    cards: {},
    /** unlocked achievement ids → unlock time */
    badges: {}
  }),
  getters: {
    systemProgress: (state) => (systemId) => {
      const sys = systems.find((s) => s.id === systemId)
      if (!sys) return 0
      const ids = sys.partIds
      if (!ids.length) return 0
      return ids.filter((id) => state.studied.has(id)).length / ids.length
    },
    totalProgress(state) {
      const all = Object.keys(partsById)
      return all.length ? all.filter((id) => state.studied.has(id)).length / all.length : 0
    }
  },
  actions: {
    markStudied(partId) {
      if (partId && !this.studied.has(partId)) this.studied.add(partId)
    },
    markDisease(id) {
      if (id) this.diseasesSeen.add(id)
    },
    saveQuiz(systemId, pct) {
      this.quizBest[systemId] = Math.max(this.quizBest[systemId] || 0, pct)
    },
    saveFind(systemId, pct) {
      this.findBest[systemId] = Math.max(this.findBest[systemId] || 0, pct)
    },
    /** Move a flashcard up a box when known, back to box 1 when not. */
    reviewCard(partId, known) {
      const DAY = 864e5
      const intervals = [0, 0, DAY, 3 * DAY, 7 * DAY, 16 * DAY]
      const cur = this.cards[partId]?.box || 0
      const box = known ? Math.min(5, Math.max(1, cur) + 1) : 1
      this.cards[partId] = { box, due: Date.now() + (known ? intervals[box] : 0) }
      if (known) this.markStudied(partId)
    },
    unlockBadge(id) {
      if (this.badges[id]) return false
      this.badges[id] = Date.now()
      return true
    },
    reset() {
      this.studied = new Set()
      this.diseasesSeen = new Set()
      this.quizBest = {}
      this.findBest = {}
      this.cards = {}
      this.badges = {}
    }
  }
})

export function initProgressPersistence(store) {
  persist(store, 'sh.progress', ['studied', 'diseasesSeen', 'quizBest', 'findBest', 'cards', 'badges'])
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useProgressStore, import.meta.hot))
}
