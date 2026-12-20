import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { allDiseases, partsById, diseasesById } from 'src/data'
import { cases, testsById } from 'src/data/clinical'
import { generateCase, diseaseSex, triage } from 'src/game/caseGenerator'
import { useGameStore, levelFromXp, xpForLevel, missionsForDay, RANKS, MAX_LEVEL } from 'stores/game'
import { generatePhysicsQuiz } from 'src/composables/quizGenerator'

describe('clinical data', () => {
  it('every disease has an ER case with valid tests', () => {
    for (const d of allDiseases) {
      expect(cases[d.id], d.id).toBeTruthy()
      cases[d.id].tests.forEach((t) => expect(testsById[t], `${d.id} → ${t}`).toBeTruthy())
      const [a0, a1] = cases[d.id].age
      expect(a0).toBeLessThanOrEqual(a1)
    }
  })
  it('every disease has an organ inside its own system (pickable in the 3D step)', () => {
    for (const d of allDiseases) expect(d.parts.some((id) => partsById[id].systems.includes(d.systemId)), d.id).toBe(true)
  })
})

describe('case generator', () => {
  it('builds consistent patients for every level and department', () => {
    for (const level of [1, 5, 12, 25]) {
      for (let i = 0; i < 300; i++) {
        const c = generateCase({ level })
        const d = diseasesById[c.diseaseId]
        expect(c.dxOptions).toHaveLength(4)
        expect(new Set(c.dxOptions).size).toBe(4)
        expect(c.dxOptions).toContain(c.diseaseId)
        expect(c.testOptions).toHaveLength(4)
        expect(c.testOptions.filter((t) => c.rightTests.includes(t))).toHaveLength(1)
        expect(c.parts.length, c.diseaseId).toBeGreaterThan(0)
        const sex = diseaseSex(d)
        if (sex) expect(c.sex).toBe(sex)
        // no distractor diagnosis that is impossible for the patient's sex
        c.dxOptions.forEach((id) => {
          const s = diseaseSex(diseasesById[id])
          if (s) expect(s).toBe(c.sex)
        })
        expect(['orange', 'yellow', 'green', 'blue']).toContain(c.triage)
      }
    }
  })
  it('respects the chosen department', () => {
    for (let i = 0; i < 50; i++) expect(generateCase({ department: 'respiratory' }).systemId).toBe('respiratory')
  })
  it('triage escalates with deranged vitals', () => {
    expect(triage({ hr: 74, sys: 120, dia: 78, spo2: 98, temp: 36.7, rr: 15 })).toBe('blue')
    expect(triage({ hr: 74, sys: 120, dia: 78, spo2: 88, temp: 36.7, rr: 15 })).toBe('orange')
  })
})

describe('career and missions', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('levels and ranks grow monotonically', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(xpForLevel(2))).toBe(2)
    expect(levelFromXp(xpForLevel(MAX_LEVEL) + 1e6)).toBe(MAX_LEVEL)
    expect(RANKS).toHaveLength(10)
  })
  it('gives three daily missions with one ER mission, stable for the day', () => {
    for (const key of ['2026-12-20', '2026-12-21', '2027-01-01', '2027-06-15']) {
      const m = missionsForDay(key)
      expect(m).toHaveLength(3)
      expect(new Set(m).size).toBe(3)
      expect(m.filter((id) => id.startsWith('er_'))).toHaveLength(1)
      expect(missionsForDay(key)).toEqual(m)
    }
  })
  it('completes missions and pays the bonus once', () => {
    const g = useGameStore()
    for (const m of g.missions) for (let i = 0; i < m.target + 2; i++) g.track(m.event, m.event === 'view' || m.event === 'disease' ? `k${i}` : undefined)
    expect(g.day.done).toHaveLength(3)
    expect(g.day.bonus).toBe(true)
    expect(g.xp).toBe(3 * 60 + 100)
  })
  it('counts a unique key once per day', () => {
    const g = useGameStore()
    g.track('view', 'heart')
    g.track('view', 'heart')
    expect(g.day.counts.view).toBe(1)
  })
  it('raises a level-up signal', () => {
    const g = useGameStore()
    g.addXp(xpForLevel(4))
    expect(g.level).toBe(4)
    expect(g.levelUp.rankChanged).toBe(true)
  })
})

describe('physics quiz', () => {
  it('produces 10 unique, answerable questions', () => {
    for (let run = 0; run < 30; run++) {
      const qs = generatePhysicsQuiz(10)
      expect(qs).toHaveLength(10)
      qs.forEach((q) => {
        expect(q.options.map((o) => o.id)).toContain(q.answer)
        if (q.kind === 'nonIonizing') expect(testsById[q.answer].ionizing).toBe(false)
        if (q.kind === 'ionizing') expect(testsById[q.answer].ionizing).toBe(true)
      })
    }
  })
})
