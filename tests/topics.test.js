import { describe, it, expect } from 'vitest'
import { PHARMA, PHARMA_QUIZ, PK_DRUGS, concentration, steadyState } from 'src/data/pharma'
import { HORMONES, GLANDS, CLASSES, AXES, PRINCIPLES, HORMONES_QUIZ } from 'src/data/hormones'
import { PEPTIDES, PEPTIDES_QUIZ, VIEWER, AA, peptideStats } from 'src/data/peptides'
import { TOPICS } from 'src/data/topics'
import { TOPIC_META } from 'src/data/topicsMeta'
import { generateBankQuiz } from 'src/composables/quizGenerator'
import { partsById } from 'src/data'

const bi = (v) => typeof v === 'string' || (v && v.bg && v.en)

describe('topic content', () => {
  it('every card is bilingual and ids are unique per section', () => {
    for (const sections of [PHARMA.sections, PEPTIDES.sections]) {
      const sIds = new Set()
      for (const s of sections) {
        expect(sIds.has(s.id)).toBe(false)
        sIds.add(s.id)
        expect(bi(s.name)).toBeTruthy()
        const ids = new Set()
        for (const it of s.items) {
          expect(ids.has(it.id)).toBe(false)
          ids.add(it.id)
          expect(bi(it.title) && bi(it.text)).toBeTruthy()
        }
      }
    }
  })
  it('quiz banks: 4 options, valid answer, explanation, enough questions', () => {
    for (const bank of [PHARMA_QUIZ, HORMONES_QUIZ, PEPTIDES_QUIZ]) {
      expect(bank.length).toBeGreaterThanOrEqual(10)
      for (const q of bank) {
        expect(q.o).toHaveLength(4)
        expect(q.a).toBeGreaterThanOrEqual(0)
        expect(q.a).toBeLessThan(4)
        expect(bi(q.q) && bi(q.e)).toBeTruthy()
        const labels = q.o.map((o) => (typeof o === 'string' ? o : o.bg))
        expect(new Set(labels).size).toBe(4)
      }
    }
  })
  it('bank quiz shuffles but keeps the right answer', () => {
    const qs = generateBankQuiz(PHARMA_QUIZ, 10, 'pharma')
    expect(qs).toHaveLength(10)
    expect(new Set(qs.map((q) => q.key)).size).toBe(10)
    for (const q of qs) expect(q.options.some((o) => o.id === q.answer)).toBe(true)
  })
  it('topics: meta and content line up, keys unique', () => {
    expect(TOPICS.map((x) => x.id)).toEqual(TOPIC_META.map((x) => x.id))
    for (const tp of TOPICS) {
      expect(new Set(tp.keys).size).toBe(tp.keys.length)
      expect(tp.keys.every((k) => k.startsWith(tp.id + ':'))).toBe(true)
    }
  })
})

describe('pharmacokinetics', () => {
  const base = { dose: 100, F: 1, vd: 50, thalf: 4, tau: 4, route: 'iv' }
  it('IV bolus halves every half-life', () => {
    const c0 = concentration({ ...base, n: 1 }, 0)
    expect(c0).toBeCloseTo(2, 6)
    expect(concentration({ ...base, n: 1 }, 4)).toBeCloseTo(1, 6)
    expect(concentration({ ...base, n: 1 }, 8)).toBeCloseTo(0.5, 6)
  })
  it('steady state ≈ 97 % after 5 half-lives; average = F·D/(CL·τ)', () => {
    const s = steadyState(base)
    expect(s.cl).toBeCloseTo((Math.LN2 * 50) / 4, 6)
    // mean over one interval at steady state equals F·D / (CL·τ)
    const n = 40
    const t0 = (n - 1) * base.tau
    let sum = 0
    const N = 4000
    for (let i = 0; i < N; i++) sum += concentration({ ...base, n }, t0 + ((i + 0.5) / N) * base.tau)
    expect(sum / N).toBeCloseTo(s.cssAvg, 3)
    expect(1 - Math.pow(0.5, 5)).toBeCloseTo(0.969, 3)
  })
  it('oral dosing peaks later and lower than IV', () => {
    const iv = concentration({ ...base, n: 1 }, 0)
    let peak = 0
    let tPeak = 0
    for (let tt = 0; tt < 12; tt += 0.01) {
      const c = concentration({ ...base, route: 'oral', n: 1 }, tt)
      if (c > peak) [peak, tPeak] = [c, tt]
    }
    expect(peak).toBeLessThan(iv)
    expect(tPeak).toBeGreaterThan(0.5)
  })
  it('presets sit in a plausible range at steady state', () => {
    const avg = (d) => steadyState(d).cssAvg * (d.scale || 1)
    const by = Object.fromEntries(PK_DRUGS.map((d) => [d.id, d]))
    expect(avg(by.digoxin)).toBeGreaterThan(0.5)
    expect(avg(by.digoxin)).toBeLessThan(2)
    expect(avg(by.lithium)).toBeGreaterThan(0.4)
    expect(avg(by.lithium)).toBeLessThan(1)
  })
})

describe('hormones', () => {
  it('every hormone has a known gland and class, ids unique', () => {
    const glands = new Set(GLANDS.map((g) => g.id))
    const ids = new Set()
    for (const h of HORMONES) {
      expect(ids.has(h.id)).toBe(false)
      ids.add(h.id)
      expect(glands.has(h.gland)).toBe(true)
      expect(CLASSES[h.cls]).toBeTruthy()
      expect(bi(h.name) && bi(h.action)).toBeTruthy()
    }
    expect(HORMONES.length).toBeGreaterThanOrEqual(35)
    expect(PRINCIPLES.length).toBeGreaterThan(3)
  })
  it('glands link to existing atlas parts', () => {
    for (const g of GLANDS) expect(partsById[g.part]).toBeTruthy()
  })
  it('feedback cases follow the physiology', () => {
    for (const a of AXES) {
      for (const c of a.cases) {
        const [up, down] = a.labs.map((l) => c.labs[l.id])
        expect(up && down).toBeTruthy()
        // gland failure → upstream high; pituitary failure → both low
        if (c.lesion === 1 && down === 'low') expect(up).toBe('low')
        if (c.lesion === 2 && down === 'low') expect(up).toBe('high')
        // autonomous gland or external hormone → upstream suppressed
        if ((c.lesion === 2 || c.lesion === -1) && down === 'high') expect(up).toBe('low')
      }
      // every pattern in an axis is distinct, so the challenge has one answer
      const pats = a.cases.map((c) => a.labs.map((l) => c.labs[l.id]).join('/'))
      expect(new Set(pats).size).toBe(pats.length)
    }
  })
})

describe('peptides', () => {
  it('sequences use the 20 standard amino acids and bridges join cysteines', () => {
    for (const p of VIEWER) {
      for (const ch of p.chains) for (const c of ch.seq) expect(AA[c]).toBeTruthy()
      for (const [a, b] of p.ss || []) {
        expect(p.chains[a[0]].seq[a[1] - 1]).toBe('C')
        expect(p.chains[b[0]].seq[b[1] - 1]).toBe('C')
      }
    }
  })
  it('known lengths and masses', () => {
    const by = Object.fromEntries(VIEWER.map((p) => [p.id, peptideStats(p)]))
    expect(by.insulin.length).toBe(51)
    expect(by.insulin.mass).toBeCloseTo(5807.6, 0)
    expect(by.oxytocin.length).toBe(9)
    expect(by.oxytocin.mass).toBeCloseTo(1007.2, 0)
    expect(by.glucagon.length).toBe(29)
    expect(by.glucagon.mass).toBeCloseTo(3482.8, 0)
    expect(by.glp1.length).toBe(30)
    expect(by.exenatide.length).toBe(39)
    expect(by.calcitonin.length).toBe(32)
    expect(by.ll37.length).toBe(37)
    expect(by.ll37.charge).toBe(6)
    expect(by.trh.mass).toBeCloseTo(362.4, 0)
  })
})

describe("research-peptide catalogue", async () => {
  const { CATALOG, STATUS, CATALOG_NOTES } = await import('src/data/peptideCatalog')
  it('entries are bilingual with a known status and unique ids', () => {
    const ids = new Set()
    for (const c of CATALOG) {
      expect(ids.has(c.id)).toBe(false)
      ids.add(c.id)
      expect(STATUS[c.status]).toBeTruthy()
      expect(bi(c.name) && bi(c.kind) && bi(c.text)).toBeTruthy()
    }
    expect(CATALOG.length).toBeGreaterThan(40)
    expect(CATALOG_NOTES.every(bi)).toBe(true)
  })
})
