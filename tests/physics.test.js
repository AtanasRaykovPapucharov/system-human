import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { PLANS, computeDose } from 'src/lab/linacDose'
import { makePhantom, project, filter, backproject, toHU, N } from 'src/lab/ct'
import { signal, weighting, larmor } from 'src/lab/mri'
import { createPet, decay, suv, LESION_SITES } from 'src/lab/pet'
import { PHYSICS_QUESTIONS, SOURCES, LIMITS } from 'src/data/physics'
import { generatePhysicsQuiz } from 'src/composables/quizGenerator'
import { useGameStore, missionsForDay, MISSIONS, RANKS } from 'stores/game'

const B = (...angles) => angles.map((angle) => ({ angle, weight: 1 }))

describe('radiotherapy dose engine', () => {
  it('a single beam is never an acceptable plan (hot entrance, cold exit)', () => {
    for (const plan of PLANS) for (const a of [0, 90, 180, 270]) expect(computeDose(plan, B(a)).metrics.ok).toBe(false)
  })
  it('every level can be solved with a sensible multi-field plan', () => {
    const solutions = {
      prostate: B(0, 60, 120, 240, 300),
      lung: B(20, 160, 300),
      brain: B(270, 90, 210)
    }
    for (const plan of PLANS) {
      const m = computeDose(plan, solutions[plan.id]).metrics
      expect(m.ok, plan.id + JSON.stringify(m)).toBe(true)
    }
  })
  it('normalises the PTV mean to 100 % and peaks near dmax for one beam', () => {
    const plan = PLANS[0]
    const r = computeDose(plan, B(0))
    let sum = 0
    r.masks.ptv.forEach((k) => (sum += r.dose[k]))
    expect(sum / r.masks.ptv.length).toBeCloseTo(100, 0)
    expect(r.metrics.hot).toBeGreaterThan(130)
  })
})

describe('CT reconstruction', () => {
  it('FBP returns Hounsfield units close to the phantom', () => {
    const ph = makePhantom(null)
    const K = 90
    const acc = new Float32Array(N * N)
    for (let k = 0; k < K; k++) {
      const th = (k * Math.PI) / K
      backproject(acc, filter(project(ph.mu, th, { mAs: 4000 })), th)
    }
    const hu = toHU(acc, K)
    const mean = (tis) => {
      let s = 0
      let n = 0
      ph.label.forEach((l, k) => {
        if (l === tis) {
          s += hu[k]
          n++
        }
      })
      return s / n
    }
    expect(Math.abs(mean('liver') - 60)).toBeLessThan(20)
    expect(Math.abs(mean('kidney') - 32)).toBeLessThan(25)
    expect(mean('bone')).toBeGreaterThan(450)
  })
})

describe('MRI contrast', () => {
  it('Larmor frequency is 42.58 MHz/T', () => {
    expect(larmor(1.5)).toBeCloseTo(63.87, 1)
    expect(larmor(3)).toBeCloseTo(127.74, 1)
  })
  it('short TR/TE gives T1 weighting, long TR/TE gives T2', () => {
    expect(weighting(500, 15)).toBe('T1')
    expect(weighting(4000, 100)).toBe('T2')
    expect(weighting(3000, 15)).toBe('PD')
    expect(signal('csf', 4000, 100)).toBeGreaterThan(signal('wm', 4000, 100))
  })
})

describe('PET', () => {
  it('the lesion is the hottest spot after a full acquisition', () => {
    let seed = 3
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const site = LESION_SITES[1]
    const pet = createPet(site, rnd)
    for (let i = 0; i < 1500000; i++) pet.emit()
    const img = pet.reconstruct(true)
    let max = -Infinity
    let at = 0
    img.forEach((v, k) => {
      if (v > max) {
        max = v
        at = k
      }
    })
    const x = ((at % N) + 0.5 - N / 2) * (40 / N)
    const y = (N / 2 - Math.floor(at / N) - 0.5) * (40 / N)
    expect(Math.hypot(x - site[0], y - site[1])).toBeLessThan(2.5)
    expect(pet.counts.attenuated).toBeGreaterThan(pet.counts.trues) // most pairs are absorbed in the body
  })
  it('decay and SUV', () => {
    expect(decay(370, 109.8)).toBeCloseTo(185, 0)
    expect(decay(400, 219.6)).toBeCloseTo(100, 0)
    expect(suv(18, 370, 74)).toBeCloseTo(3.6, 1)
  })
})

describe('physics content', () => {
  it('reference values', () => {
    expect(LIMITS).toEqual({ occupational: 20, public: 1 })
    expect(SOURCES.find((s) => s.id === 'cs137').hvlPb).toBeGreaterThan(0.5)
  })
  it('question bank is well formed and the quiz has no duplicate options', () => {
    for (const q of PHYSICS_QUESTIONS) {
      expect(q.o).toHaveLength(4)
      expect(q.a).toBeGreaterThanOrEqual(0)
      expect(new Set(q.o.map((o) => o.bg)).size).toBe(4)
      expect(q.e.bg && q.e.en).toBeTruthy()
    }
    for (let n = 0; n < 30; n++) {
      const quiz = generatePhysicsQuiz(10)
      expect(quiz).toHaveLength(10)
      for (const q of quiz) {
        expect(q.options.some((o) => o.id === q.answer)).toBe(true)
        expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length)
      }
    }
  })
})

describe('physicist track', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('each rank has a physicist title', () => {
    for (const r of RANKS) expect(r.physName.bg && r.physName.en).toBeTruthy()
  })
  it('the physics track always gets a lab mission', () => {
    for (let d = 1; d <= 28; d++) {
      const ids = missionsForDay(`2026-12-${String(d).padStart(2, '0')}`, 'physics')
      expect(ids.some((id) => id === 'lab' || id === 'stars')).toBe(true)
      expect(new Set(ids).size).toBe(3)
      ids.forEach((id) => expect(MISSIONS.some((m) => m.id === id)).toBe(true))
    }
  })
  it('lab stars pay once', () => {
    const game = useGameStore()
    expect(game.labStar('ct', 'hu')).toBe(true)
    expect(game.labStar('ct', 'hu')).toBe(false)
    expect(game.labStars('ct')).toBe(1)
    expect(game.xp).toBe(40)
  })
})
