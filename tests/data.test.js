import { describe, it, expect } from 'vitest'
import { systems, partsById, diseasesById, allDiseases } from 'src/data'
import { allBadges } from 'src/data/badges'
import { BUILDERS } from 'src/three/anatomy'

const bilingual = (v) => typeof v === 'string' || (v && v.bg && v.en)

describe('content', () => {
  it('has 12 systems with parts, process and diseases', () => {
    expect(systems).toHaveLength(12)
    for (const s of systems) {
      expect(s.partIds.length, s.id).toBeGreaterThan(0)
      expect(s.process.steps.length, s.id).toBeGreaterThan(2)
      expect(s.diseases.length, s.id).toBeGreaterThan(0)
    }
  })

  it('every text exists in Bulgarian and English', () => {
    for (const p of Object.values(partsById)) {
      for (const k of ['name', 'desc', 'fact']) expect(bilingual(p[k]), `${p.id}.${k}`).toBeTruthy()
      p.functions.forEach((f) => expect(bilingual(f), p.id).toBeTruthy())
    }
    for (const d of allDiseases) {
      for (const k of ['name', 'desc', 'causes', 'prevention', 'treatment']) expect(bilingual(d[k]), `${d.id}.${k}`).toBeTruthy()
    }
  })

  it('cross references point to existing parts', () => {
    for (const d of allDiseases) d.parts.forEach((id) => expect(partsById[id], `${d.id} → ${id}`).toBeTruthy())
    for (const s of systems) s.process.steps.forEach((st) => st.parts.forEach((id) => expect(partsById[id], `${s.id} → ${id}`).toBeTruthy()))
  })

  it('every part has a 3D model and nothing extra is modelled', () => {
    const modelled = new Set(['skin'])
    const api = { part: (id) => modelled.add(id), flow() {} }
    BUILDERS.forEach((b) => b(api))
    expect([...modelled].sort()).toEqual(Object.keys(partsById).sort())
  })

  it('badges have unique ids', () => {
    const ids = allBadges.map((b) => b.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(diseasesById).toBeTruthy()
  })
})
