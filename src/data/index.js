import skeletal from './systems/skeletal'
import muscular from './systems/muscular'
import nervous from './systems/nervous'
import endocrine from './systems/endocrine'
import cardiovascular from './systems/cardiovascular'
import respiratory from './systems/respiratory'
import digestive from './systems/digestive'
import urinary from './systems/urinary'
import lymphatic from './systems/lymphatic'
import integumentary from './systems/integumentary'
import sensory from './systems/sensory'
import reproductive from './systems/reproductive'

export { tr } from './helpers'

/** Display order of the systems. */
const raw = [
  nervous,
  endocrine,
  cardiovascular,
  respiratory,
  digestive,
  urinary,
  skeletal,
  muscular,
  lymphatic,
  integumentary,
  sensory,
  reproductive
]

export const partsById = {}
export const diseasesById = {}

// 1) collect parts, remember their "home" system
raw.forEach((sys) => {
  sys.parts.forEach((p) => {
    partsById[p.id] = { ...p, home: sys.id, systems: new Set(p.systems || [sys.id]) }
    partsById[p.id].systems.add(sys.id)
  })
})

// 2) shared references add membership
raw.forEach((sys) => {
  ;(sys.shared || []).forEach((id) => partsById[id]?.systems.add(sys.id))
})

// 3) freeze systems with computed part lists
export const systems = raw.map((sys) => {
  const partIds = Object.values(partsById)
    .filter((p) => p.systems.has(sys.id))
    .sort((a, b) => (a.home === sys.id ? 0 : 1) - (b.home === sys.id ? 0 : 1))
    .map((p) => p.id)
  const diseases = sys.diseases.map((d) => ({ ...d, systemId: sys.id }))
  diseases.forEach((d) => (diseasesById[d.id] = d))
  return { ...sys, partIds, diseases }
})

Object.values(partsById).forEach((p) => {
  p.systems = [...p.systems]
  p.diseaseIds = Object.values(diseasesById)
    .filter((d) => d.parts.includes(p.id))
    .map((d) => d.id)
})

export const systemsById = Object.fromEntries(systems.map((s) => [s.id, s]))
export const allDiseases = Object.values(diseasesById)

/** Parts that are visible for the given biological sex setting. */
export function partVisibleForSex(part, sex) {
  return !part.sex || part.sex === sex
}
