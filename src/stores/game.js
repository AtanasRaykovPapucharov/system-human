import { defineStore, acceptHMRUpdate } from 'pinia'
import { persist } from './persist'
import { t } from 'src/data/helpers'
import { useSettingsStore } from './settings'

// ── Career ladder ────────────────────────────────────────────
/** Total XP needed to reach a level (level 1 = 0 XP). */
export const xpForLevel = (level) => 50 * (level - 1) * level
export const MAX_LEVEL = 30

export function levelFromXp(xp) {
  let l = 1
  while (l < MAX_LEVEL && xp >= xpForLevel(l + 1)) l++
  return l
}

/** One rank every three levels. */
export const RANKS = [
  { id: 'student', icon: 'sym_r_school', name: t('Студент по медицина', 'Medical student'), physName: t('Студент по физика', 'Physics student') },
  { id: 'intern', icon: 'sym_r_badge', name: t('Стажант', 'Intern'), physName: t('Стажант физик', 'Trainee physicist') },
  { id: 'junior', icon: 'sym_r_stethoscope', name: t('Младши ординатор', 'Junior resident'), physName: t('Младши медицински физик', 'Junior medical physicist') },
  { id: 'resident', icon: 'sym_r_clinical_notes', name: t('Ординатор', 'Resident'), physName: t('Медицински физик', 'Medical physicist') },
  { id: 'trainee', icon: 'sym_r_neurology', name: t('Специализант', 'Specialty trainee'), physName: t('Физик по дозиметрия', 'Dosimetry physicist') },
  { id: 'specialist', icon: 'sym_r_medical_services', name: t('Лекар специалист', 'Specialist'), physName: t('Физик по лъчетерапия', 'Radiotherapy physicist') },
  { id: 'senior', icon: 'sym_r_workspace_premium', name: t('Старши асистент', 'Senior registrar'), physName: t('Старши медицински физик', 'Senior medical physicist') },
  { id: 'head', icon: 'sym_r_local_hospital', name: t('Завеждащ отделение', 'Head of department'), physName: t('Експерт по медицинска физика', 'Medical physics expert') },
  { id: 'chief', icon: 'sym_r_military_tech', name: t('Главен лекар', 'Chief physician'), physName: t('Ръководител „Медицинска физика“', 'Head of medical physics') },
  { id: 'professor', icon: 'sym_r_trophy', name: t('Професор', 'Professor'), physName: t('Професор', 'Professor') }
]
/** Rank title for the chosen career track ('clinical' or 'physics'). */
export const rankTitle = (rank, track) => (track === 'physics' ? rank.physName : rank.name)
export const rankForLevel = (level) => RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 3))]

// ── XP rewards ───────────────────────────────────────────────
export const XP = {
  study: 10, // first time an organ is opened
  disease: 10, // first time a disease is read
  quizCorrect: 10,
  quizDone: 20,
  quizPerfect: 50,
  findCorrect: 15,
  findPerfect: 50,
  cardKnown: 4,
  cardAgain: 1,
  process: 15, // first full look at a system's process (per day)
  mission: 60,
  allMissions: 100
}

// ── Daily missions ───────────────────────────────────────────
export const MISSIONS = [
  { id: 'er_patients', event: 'patient', target: 5, icon: 'sym_r_emergency', name: t('Приеми {n} пациента в Спешно', 'See {n} patients in the ER') },
  { id: 'er_correct', event: 'patientCorrect', target: 3, icon: 'sym_r_diagnosis', name: t('Постави {n} верни диагнози', 'Make {n} correct diagnoses') },
  { id: 'view_parts', event: 'view', target: 6, icon: 'sym_r_accessibility_new', name: t('Разгледай {n} органа в атласа', 'Open {n} organs in the atlas') },
  { id: 'quiz_correct', event: 'quizCorrect', target: 8, icon: 'sym_r_quiz', name: t('Отговори вярно на {n} въпроса', 'Answer {n} questions correctly') },
  { id: 'cards', event: 'card', target: 10, icon: 'sym_r_style', name: t('Преговори {n} флашкарти', 'Review {n} flashcards') },
  { id: 'find', event: 'findCorrect', target: 5, icon: 'sym_r_target', name: t('Намери {n} органа на модела', 'Find {n} organs on the model') },
  { id: 'topics', event: 'topic', target: 4, icon: 'sym_r_medication', name: t('Научи {n} карти за лекарства, хормони или пептиди', 'Learn {n} cards on drugs, hormones or peptides') },
  { id: 'diseases', event: 'disease', target: 3, icon: 'sym_r_coronavirus', name: t('Прочети за {n} заболявания', 'Read about {n} diseases') },
  { id: 'imaging', event: 'imagingCorrect', target: 3, icon: 'sym_r_radiology', name: t('Избери правилно изследване {n} пъти', 'Order the right scan {n} times') },
  { id: 'lab', event: 'labRun', target: 2, icon: 'sym_r_science', name: t('Завърши {n} опита в лабораторията', 'Complete {n} lab experiments') },
  { id: 'stars', event: 'labStar', target: 2, icon: 'sym_r_star', name: t('Спечели {n} звезди в лабораторията', 'Earn {n} stars in the lab') }
]

/** Local calendar day, e.g. "2026-12-20" (never UTC). */
export function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
function daysBetween(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5)
}
/** Three missions per day, always including one ER mission, same for the whole day. */
export function missionsForDay(key, track = 'clinical') {
  let seed = [...key].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 2147483647, 7)
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // one "main" mission from the player's track, two from the rest
  const mainIds = track === 'physics' ? ['lab', 'stars'] : ['er_patients', 'er_correct']
  const main = MISSIONS.filter((m) => mainIds.includes(m.id))
  const rest = MISSIONS.filter((m) => !mainIds.includes(m.id))
  const pick = [main[Math.floor(rnd() * main.length)]]
  const pool = [...rest]
  while (pick.length < 3) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0])
  return pick.map((m) => m.id)
}

const blankDay = (key) => ({ key, counts: {}, seen: {}, done: [], bonus: false })

export const useGameStore = defineStore('game', {
  state: () => ({
    xp: 0,
    day: blankDay(dayKey()),
    streak: { count: 0, best: 0, last: null },
    stats: { patients: 0, correct: 0, shifts: 0, bestShift: 0, imagingCorrect: 0, located: 0 },
    /** last ER cases, newest first: { diseaseId, ok, at } */
    caseLog: [],
    /** physics lab: { [simId]: { stars: Set-like array of earned star ids, runs } } */
    lab: {},
    /** transient UI signals (not persisted) */
    gain: null,
    levelUp: null
  }),
  getters: {
    level: (s) => levelFromXp(s.xp),
    rank() {
      return rankForLevel(this.level)
    },
    /** bilingual rank title for the chosen track */
    rankName() {
      return rankTitle(this.rank, useSettingsStore().track)
    },
    labStars: (s) => (id) => (s.lab[id]?.stars || []).length,
    labTotalStars: (s) => Object.values(s.lab).reduce((n, l) => n + (l.stars || []).length, 0),
    levelProgress() {
      if (this.level >= MAX_LEVEL) return 1
      const a = xpForLevel(this.level)
      const b = xpForLevel(this.level + 1)
      return (this.xp - a) / (b - a)
    },
    xpToNext() {
      return this.level >= MAX_LEVEL ? 0 : xpForLevel(this.level + 1) - this.xp
    },
    missions() {
      return missionsForDay(this.day.key, useSettingsStore().track).map((id) => {
        const m = MISSIONS.find((x) => x.id === id)
        const count = this.day.counts[m.event] || 0
        return { ...m, count: Math.min(count, m.target), done: this.day.done.includes(id) }
      })
    },
    accuracy: (s) => (s.stats.patients ? s.stats.correct / s.stats.patients : 0),
    /** diseases most often missed in the ER – the personal revision list */
    weakSpots: (s) => {
      const miss = {}
      s.caseLog.filter((c) => !c.ok).forEach((c) => (miss[c.diseaseId] = (miss[c.diseaseId] || 0) + 1))
      return Object.entries(miss)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([id, n]) => ({ id, n }))
    }
  },
  actions: {
    rollDay() {
      const key = dayKey()
      if (this.day.key !== key) this.day = blankDay(key)
    },
    /** Add XP with a reason; returns the amount actually added. */
    addXp(amount, reason = '') {
      if (!amount) return 0
      this.rollDay()
      const before = this.level
      this.xp += Math.round(amount)
      this.touchStreak()
      this.gain = { amount: Math.round(amount), reason, id: Date.now() + Math.random() }
      const after = this.level
      if (after > before) this.levelUp = { level: after, rankChanged: rankForLevel(after).id !== rankForLevel(before).id, id: Date.now() }
      return amount
    },
    touchStreak() {
      const today = this.day.key
      if (this.streak.last === today) return
      const gap = this.streak.last ? daysBetween(this.streak.last, today) : null
      this.streak.count = gap === 1 ? this.streak.count + 1 : 1
      this.streak.best = Math.max(this.streak.best, this.streak.count)
      this.streak.last = today
    },
    /**
     * Count an activity for today's missions. `uniqueKey` makes it count once per day
     * (e.g. opening the same organ twice).
     */
    track(event, uniqueKey) {
      this.rollDay()
      if (uniqueKey) {
        const k = event + ':' + uniqueKey
        if (this.day.seen[k]) return
        this.day.seen[k] = 1
      }
      this.day.counts[event] = (this.day.counts[event] || 0) + 1
      for (const m of this.missions) {
        if (!m.done && m.event === event && this.day.counts[event] >= m.target) {
          this.day.done.push(m.id)
          this.addXp(XP.mission, 'mission')
        }
      }
      if (!this.day.bonus && this.day.done.length >= 3) {
        this.day.bonus = true
        this.addXp(XP.allMissions, 'allMissions')
      }
    },
    /** A lab challenge was met: each star id pays once. */
    labStar(simId, starId) {
      const l = (this.lab[simId] ||= { stars: [], runs: 0 })
      if (l.stars.includes(starId)) return false
      l.stars.push(starId)
      this.addXp(40, 'labStar')
      this.track('labStar')
      return true
    },
    labRun(simId) {
      const l = (this.lab[simId] ||= { stars: [], runs: 0 })
      l.runs++
      this.addXp(10, 'labRun')
      this.track('labRun')
    },
    logCase(diseaseId, ok) {
      this.caseLog.unshift({ diseaseId, ok, at: Date.now() })
      this.caseLog = this.caseLog.slice(0, 60)
      this.stats.patients++
      if (ok) this.stats.correct++
      this.track('patient')
      if (ok) this.track('patientCorrect')
    },
    reset() {
      this.xp = 0
      this.day = blankDay(dayKey())
      this.streak = { count: 0, best: 0, last: null }
      this.stats = { patients: 0, correct: 0, shifts: 0, bestShift: 0, imagingCorrect: 0, located: 0 }
      this.caseLog = []
      this.lab = {}
    }
  }
})

export function initGamePersistence(store) {
  persist(store, 'sh.game', ['xp', 'day', 'streak', 'stats', 'caseLog', 'lab'])
  store.rollDay()
  // a streak survives only if yesterday (or today) was active
  if (store.streak.last && daysBetween(store.streak.last, dayKey()) > 1) store.streak.count = 0
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot))
}
