import { describe, it, expect } from 'vitest'
import { BEAMS as KB, kerma, dose, beta, simulate } from 'src/lab/kerma'
import { BEAMS, PHOTONS, ELECTRONS, analysePdd, analyseProfile, pdd, slabDose, kTP, kQ, doseToWater } from 'src/lab/phantom'
import { collected, regionAt, measuredRate, trueRate, GM_TAU, spectrum, glowCurve, deltaT } from 'src/lab/detectors'
import { QUANTITIES, WT, WR, DETECTORS, DETECTOR_TASKS, detectorById, MATERIALS, AIRKERMA_PER_R } from 'src/data/dosimetry'

describe('dosimetry data', () => {
  it('ICRP 103 tissue weighting factors sum to 1', () => {
    expect(WT.reduce((s, x) => s + x.w, 0)).toBeCloseTo(1, 6)
    expect(WR.find((r) => r.id === 'alpha').w).toBe(20)
  })
  it('every quantity has a bilingual name, a formula and a unit', () => {
    const ids = new Set()
    for (const q of QUANTITIES) {
      expect(ids.has(q.id)).toBe(false)
      ids.add(q.id)
      expect(q.name.bg && q.name.en && q.def.bg && q.def.en).toBeTruthy()
      expect(q.formula && q.unit).toBeTruthy()
    }
    for (const id of ['kerma', 'exposure', 'dose', 'doseRate', 'equivalent', 'effective', 'fluence', 'activity', 'cpe', 'braggGray']) expect(ids.has(id)).toBe(true)
  })
  it('1 R corresponds to about 8.76 mGy air kerma', () => {
    expect(AIRKERMA_PER_R * 1000).toBeCloseTo(8.76, 2)
  })
  it('detector tasks point to existing instruments', () => {
    for (const task of DETECTOR_TASKS) expect(detectorById[task.a]).toBeTruthy()
    expect(DETECTORS.length).toBeGreaterThanOrEqual(15)
    expect(MATERIALS.find((m) => m.id === 'water').rhoE).toBe(1)
  })
})

describe('kerma vs dose', () => {
  it('dose builds up, peaks at R and then exceeds collision kerma (TCPE)', () => {
    for (const b of KB) {
      expect(dose(b, 0.1 * b.R)).toBeLessThan(kerma(b, 0.1 * b.R))
      expect(dose(b, b.R)).toBeGreaterThan(dose(b, 0.5 * b.R))
      expect(dose(b, b.R)).toBeGreaterThan(dose(b, b.R * 2))
      expect(dose(b, 2 * b.R) / kerma(b, 2 * b.R)).toBeCloseTo(beta(b), 6)
      expect(beta(b)).toBeGreaterThan(1)
    }
  })
  it('Monte Carlo dose histogram lags behind kerma', () => {
    const b = KB[2]
    const r = simulate(b, 20000)
    expect(r.D[0]).toBeLessThan(r.K[0])
  })
})

describe('instruments', () => {
  it('gas detector regions and charge', () => {
    expect(regionAt(300).id).toBe('ion')
    expect(regionAt(600).id).toBe('prop')
    expect(regionAt(1100).id).toBe('gm')
    // saturation: independent of voltage
    expect(collected(200, 100)).toBeCloseTo(collected(350, 100), 6)
    // proportional: amplified but α/β ratio kept
    expect(collected(600, 1e5) / collected(600, 100)).toBeCloseTo(1000, 0)
    // GM: same pulse for α and β
    expect(collected(1100, 1e5)).toBeCloseTo(collected(1100, 100), 0)
  })
  it('dead time correction inverts', () => {
    const m = measuredRate(5000, GM_TAU)
    expect(trueRate(m, GM_TAU)).toBeCloseTo(5000, 3)
    expect(Math.round(trueRate(290, GM_TAU))).toBe(299)
  })
  it('HPGe resolves a sharper photopeak than NaI; TLD peak 5 dominates; calorimetry', () => {
    const peak = (res) => Math.max(...spectrum(res).counts)
    expect(peak(0.002)).toBeGreaterThan(peak(0.07))
    expect(glowCurve(1, 215)).toBeGreaterThan(glowCurve(1, 130))
    expect(deltaT(1) * 1000).toBeCloseTo(0.239, 3)
  })
})

describe('phantom dosimetry', () => {
  it('photon beam quality matches typical values', () => {
    const tpr = PHOTONS.map((b) => analysePdd(b).tpr)
    expect(tpr[0]).toBeGreaterThan(0.65)
    expect(tpr[0]).toBeLessThan(0.69)
    expect(tpr[2]).toBeGreaterThan(0.77)
    expect(tpr[0]).toBeLessThan(tpr[1])
    expect(tpr[1]).toBeLessThan(tpr[2])
  })
  it('electron R50 matches E0 = 2.33·R50 and passes 50 %', () => {
    for (const b of ELECTRONS) {
      const a = analysePdd(b)
      expect(pdd(b, a.r50)).toBeCloseTo(50, 0)
      expect(a.rp).toBeGreaterThan(a.r50)
      expect(a.e0).toBeGreaterThan(b.E * 0.85)
      expect(a.e0).toBeLessThan(b.E * 1.05)
    }
  })
  it('profiles widen with depth (divergence)', () => {
    const b = BEAMS[0]
    expect(analyseProfile(b, 20).width).toBeGreaterThan(analyseProfile(b, 5).width)
    expect(analyseProfile(b, 10).width).toBeCloseTo(11, 0)
  })
  it('lung raises and bone lowers the dose behind the insert', () => {
    const b = PHOTONS[0]
    const water = pdd(b, 15)
    expect(slabDose(b, [{ material: 'water', thick: 5 }, { material: 'lung', thick: 5 }], 15)).toBeGreaterThan(water)
    expect(slabDose(b, [{ material: 'water', thick: 5 }, { material: 'bone', thick: 5 }], 15)).toBeLessThan(water)
  })
  it('TRS-398 corrections', () => {
    expect(kTP(20, 101.325)).toBeCloseTo(1, 6)
    expect(kTP(22, 99)).toBeGreaterThan(1)
    expect(kQ(0.57)).toBe(1)
    expect(kQ(0.67)).toBeLessThan(1)
    expect(doseToWater({ Mraw: 18, T: 20, P: 101.325, ND: 0.0538, kq: 1 })).toBeCloseTo(0.9684, 4)
  })
})
