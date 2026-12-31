import { defineStore, acceptHMRUpdate } from 'pinia'
import { persist } from './persist'
import { systems, partsById } from 'src/data'
import { useGameStore, XP } from './game'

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
    badges: {},
    /** study cards read in Pharmaceutics / Hormones / Peptides, e.g. "pharma:pk:halflife" */
    topics: new Set()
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
    /** view: true when the organ was opened in the atlas (counts for the daily mission) */
    markStudied(partId, view = true) {
      if (!partId || !partsById[partId]) return
      const game = useGameStore()
      if (view) game.track('view', partId)
      if (!this.studied.has(partId)) {
        this.studied.add(partId)
        game.addXp(XP.study, 'study')
      }
    },
    /** A card in a topic section (pharma/hormones/peptides) was read. */
    markTopic(key) {
      if (!key || this.topics.has(key)) return
      this.topics.add(key)
      const game = useGameStore()
      game.addXp(XP.study, 'study')
      game.track('topic')
    },
    markDisease(id) {
      if (!id) return
      const game = useGameStore()
      game.track('disease', id)
      if (!this.diseasesSeen.has(id)) {
        this.diseasesSeen.add(id)
        game.addXp(XP.disease, 'disease')
      }
    },
    saveQuiz(systemId, pct) {
      this.quizBest[systemId] = Math.max(this.quizBest[systemId] || 0, pct)
      useGameStore().addXp(XP.quizDone + (pct >= 100 ? XP.quizPerfect : 0), 'quizDone')
    },
    saveFind(systemId, pct) {
      this.findBest[systemId] = Math.max(this.findBest[systemId] || 0, pct)
      if (pct >= 100) useGameStore().addXp(XP.findPerfect, 'findPerfect')
    },
    /** Move a flashcard up a box when known, back to box 1 when not. */
    reviewCard(partId, known) {
      const DAY = 864e5
      const intervals = [0, 0, DAY, 3 * DAY, 7 * DAY, 16 * DAY]
      const cur = this.cards[partId]?.box || 0
      const box = known ? Math.min(5, Math.max(1, cur) + 1) : 1
      this.cards[partId] = { box, due: Date.now() + (known ? intervals[box] : 0) }
      const game = useGameStore()
      game.track('card')
      game.addXp(known ? XP.cardKnown : XP.cardAgain, 'card')
      if (known) this.markStudied(partId, false)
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
      this.topics = new Set()
    }
  }
})

export function initProgressPersistence(store) {
  persist(store, 'sh.progress', ['studied', 'diseasesSeen', 'quizBest', 'findBest', 'cards', 'badges', 'topics'])
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useProgressStore, import.meta.hot))
}
