import { allDiseases, diseasesById, partsById, systemsById } from 'src/data'
import { cases, tests, testsById, NAMES, NORMAL_VITALS, VITAL_RANGES } from 'src/data/clinical'

const shuffle = (a, rnd = Math.random) => {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
const pick = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)]
const jitter = (v, d, rnd) => v + (rnd() * 2 - 1) * d

/** Biological sex implied by a disease (from its organs or the case table), or null. */
export function diseaseSex(d) {
  const sexes = new Set(d.parts.map((id) => partsById[id]?.sex).filter(Boolean))
  if (sexes.size === 1) return [...sexes][0]
  return cases[d.id]?.sex || null
}

/**
 * Difficulty grows with the player's level:
 *  - fewer symptoms shown
 *  - more look-alike diagnoses (same system)
 *  - less time in duty mode
 */
export function difficultyFor(level) {
  if (level <= 3) return { symptoms: 4, sameSystem: 1, time: 120, systemHint: true }
  if (level <= 8) return { symptoms: 3, sameSystem: 2, time: 100, systemHint: true }
  if (level <= 15) return { symptoms: 3, sameSystem: 3, time: 80, systemHint: false }
  return { symptoms: 2, sameSystem: 3, time: 65, systemHint: false }
}

function makeVitals(d, rnd) {
  const over = cases[d.id]?.vitals || {}
  const v = {
    hr: Math.round(over.hr ? jitter(over.hr, 4, rnd) : jitter(NORMAL_VITALS.hr, 8, rnd)),
    sys: Math.round(over.sys ? jitter(over.sys, 4, rnd) : jitter(NORMAL_VITALS.sys, 8, rnd)),
    dia: Math.round(over.dia ? jitter(over.dia, 3, rnd) : jitter(NORMAL_VITALS.dia, 5, rnd)),
    spo2: Math.min(100, Math.round(over.spo2 ? jitter(over.spo2, 1, rnd) : jitter(NORMAL_VITALS.spo2, 1, rnd))),
    temp: Math.round((over.temp ? jitter(over.temp, 0.2, rnd) : jitter(NORMAL_VITALS.temp, 0.3, rnd)) * 10) / 10,
    rr: Math.round(over.rr ? jitter(over.rr, 2, rnd) : jitter(NORMAL_VITALS.rr, 2, rnd)),
    irregular: !!over.irregular
  }
  if (over.glu) v.glu = Math.round(jitter(over.glu, 0.6, rnd) * 10) / 10
  return v
}

/** Number of vital signs outside the normal range. */
export function abnormal(vitals) {
  return Object.entries(VITAL_RANGES).filter(([k, [lo, hi]]) => vitals[k] != null && (vitals[k] < lo || vitals[k] > hi)).length
}

/** Manchester-style triage colour, derived from how deranged the vitals are. */
export function triage(vitals) {
  if (vitals.spo2 < 91 || vitals.sys > 180 || vitals.hr > 125 || vitals.temp >= 39.5) return 'orange'
  const n = abnormal(vitals) + (vitals.irregular ? 1 : 0)
  if (n >= 2) return 'yellow'
  if (n === 1) return 'green'
  return 'blue'
}

/**
 * Build one patient case.
 * opts: { level, sex (atlas setting, used when the disease has no fixed sex), department ('all' | systemId), exclude: Set<diseaseId>, prefer: diseaseId[] }
 */
export function generateCase({ level = 1, department = 'all', exclude = new Set(), prefer = [], rnd = Math.random } = {}) {
  const diff = difficultyFor(level)
  let pool = allDiseases.filter((d) => cases[d.id] && (department === 'all' || d.systemId === department) && !exclude.has(d.id))
  if (!pool.length) pool = allDiseases.filter((d) => cases[d.id] && (department === 'all' || d.systemId === department))
  // 1 in 3 patients comes from the player's weak spots, so mistakes come back to be learned
  const weak = prefer.filter((id) => pool.some((d) => d.id === id))
  const disease = weak.length && rnd() < 0.34 ? diseasesById[pick(weak, rnd)] : pick(pool, rnd)
  const c = cases[disease.id]

  const sex = diseaseSex(disease) || (rnd() < 0.5 ? 'female' : 'male')
  const [a0, a1] = c.age || [20, 70]
  const age = Math.round(a0 + rnd() * (a1 - a0))
  const first = pick(NAMES[sex], rnd)
  const last = pick(NAMES.surnames, rnd)
  const fem = sex === 'female'
  const name = { bg: `${first[0]} ${last[0]}${fem ? 'а' : ''}`, en: `${first[1]} ${last[1]}${fem ? 'a' : ''}` }

  const symptoms = shuffle(disease.symptoms, rnd).slice(0, Math.min(diff.symptoms, disease.symptoms.length))
  const vitals = makeVitals(disease, rnd)

  // tests: one correct + three from other tests that do not fit this disease
  const right = c.tests
  const wrongTests = shuffle(
    tests.filter((x) => !right.includes(x.id)),
    rnd
  ).slice(0, 3)
  const testOptions = shuffle([testsById[pick(right, rnd)], ...wrongTests], rnd).map((x) => x.id)

  // diagnoses: look-alikes from the same system first, the rest from anywhere
  const sexOk = (d) => !diseaseSex(d) || diseaseSex(d) === sex
  const same = shuffle(
    allDiseases.filter((d) => d.id !== disease.id && d.systemId === disease.systemId && sexOk(d)),
    rnd
  ).slice(0, diff.sameSystem)
  const other = shuffle(
    allDiseases.filter((d) => d.id !== disease.id && d.systemId !== disease.systemId && sexOk(d)),
    rnd
  )
  const dxOptions = shuffle([disease, ...[...same, ...other].slice(0, 3)], rnd).map((d) => d.id)

  return {
    id: Math.random().toString(36).slice(2),
    diseaseId: disease.id,
    systemId: disease.systemId,
    system: systemsById[disease.systemId],
    sex,
    age,
    name,
    symptoms,
    vitals,
    triage: triage(vitals),
    rightTests: right,
    testOptions,
    dxOptions,
    parts: disease.parts.filter((id) => !partsById[id].sex || partsById[id].sex === sex),
    time: diff.time,
    systemHint: diff.systemHint
  }
}
