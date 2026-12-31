import { tests as allTests, testsById, cases, DOSE_SCALE } from 'src/data/clinical'
import { PHYSICS_QUESTIONS } from 'src/data/physics'
import { systems, systemsById, partsById, allDiseases, diseasesById, partVisibleForSex } from 'src/data'

const shuffle = (a) => {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
const pick = (a) => a[Math.floor(Math.random() * a.length)]

/** Pick `n` distractor parts, preferring the same system so questions stay meaningful. */
function distractorParts(correct, n, sex, exclude = []) {
  const same = systemsById[correct.home].partIds.map((id) => partsById[id])
  const all = Object.values(partsById)
  const bad = new Set([correct.id, ...exclude])
  const okSex = (p) => partVisibleForSex(p, sex)
  const pool = shuffle(same.filter((p) => !bad.has(p.id) && okSex(p)))
  const rest = shuffle(all.filter((p) => !bad.has(p.id) && okSex(p) && !pool.includes(p)))
  return [...pool, ...rest].slice(0, n)
}

/**
 * Build a question set.
 * Each question: { kind, prompt: {key, params}, options: [{id, label}], answer, explain, systemId }
 * Labels are bilingual objects resolved in the component.
 */
export function generateQuiz(systemId, count = 10, sex = 'female') {
  const parts = Object.values(partsById).filter((p) => partVisibleForSex(p, sex) && (systemId === 'all' || p.systems.includes(systemId)))
  const diseases = allDiseases.filter((d) => (systemId === 'all' || d.systemId === systemId) && d.parts.some((id) => partVisibleForSex(partsById[id], sex)))
  const asOpts = (list) => list.map((o) => ({ id: o.id, label: o.name }))
  const makers = []

  // "Which part has this function?" – distractors must not share the same function text
  makers.push(() => {
    const p = pick(parts)
    const fn = pick(p.functions)
    const sameFn = Object.values(partsById).filter((o) => o.functions.some((f) => f.bg === fn.bg)).map((o) => o.id)
    const opts = shuffle([p, ...distractorParts(p, 3, sex, sameFn)])
    return { kind: 'partFunction', key: fn.bg, prompt: { key: 'quiz.q.partFunction', params: { fn } }, options: asOpts(opts), answer: p.id, explain: p.desc, partId: p.id }
  })

  // "Which system?" only makes sense in the mixed quiz
  if (systemId === 'all') {
    makers.push(() => {
      const p = pick(parts)
      const home = systemsById[p.home]
      const others = shuffle(systems.filter((s) => !p.systems.includes(s.id))).slice(0, 3)
      return { kind: 'partSystem', key: p.id, prompt: { key: 'quiz.q.partSystem', params: { part: p.name } }, options: asOpts(shuffle([home, ...others])), answer: home.id, explain: home.overview, partId: p.id }
    })
  }

  if (diseases.length) {
    makers.push(() => {
      const d = pick(diseases)
      const correct = partsById[pick(d.parts.filter((id) => partVisibleForSex(partsById[id], sex)))]
      const opts = shuffle([correct, ...distractorParts(correct, 3, sex, d.parts)])
      return { kind: 'diseasePart', key: d.id, prompt: { key: 'quiz.q.diseasePart', params: { disease: d.name } }, options: asOpts(opts), answer: correct.id, explain: d.desc, partId: correct.id }
    })
    // "Which disease has these symptoms?"
    makers.push(() => {
      const d = pick(diseases)
      const symptoms = shuffle(d.symptoms).slice(0, 2)
      const sym = { bg: symptoms.map((x) => x.bg.toLowerCase()).join('; '), en: symptoms.map((x) => x.en.toLowerCase()).join('; ') }
      const same = shuffle(allDiseases.filter((o) => o.id !== d.id && o.systemId === d.systemId))
      const rest = shuffle(allDiseases.filter((o) => o.id !== d.id && o.systemId !== d.systemId))
      const opts = shuffle([d, ...[...same, ...rest].slice(0, 3)])
      return { kind: 'diseaseSymptoms', key: d.id, prompt: { key: 'quiz.q.diseaseSymptoms', params: { symptoms: sym } }, options: asOpts(opts), answer: d.id, explain: d.desc, partId: d.parts[0] }
    })
  }

  const withLatin = parts.filter((p) => p.latin)
  if (withLatin.length > 3) {
    makers.push(() => {
      const p = pick(withLatin)
      const opts = shuffle([p, ...distractorParts(p, 3, sex)])
      return { kind: 'latin', key: p.id, prompt: { key: 'quiz.q.latin', params: { latin: { bg: p.latin, en: p.latin } } }, options: asOpts(opts), answer: p.id, explain: p.desc, partId: p.id }
    })
  }

  // "Which part is this fact about?" – skip facts that give the answer away
  const stem = (s) => s.toLowerCase().replace(/[^\p{L}]/gu, '').slice(0, 5)
  const withFact = parts.filter((p) => !p.fact.bg.toLowerCase().includes(stem(p.name.bg)) && !p.fact.en.toLowerCase().includes(stem(p.name.en)))
  if (withFact.length > 2) {
    makers.push(() => {
      const p = pick(withFact)
      const opts = shuffle([p, ...distractorParts(p, 3, sex)])
      return { kind: 'fact', key: p.id, prompt: { key: 'quiz.q.fact', params: { fact: p.fact } }, options: asOpts(opts), answer: p.id, explain: p.desc, partId: p.id }
    })
  }

  const out = []
  const seen = new Set()
  let guard = 0
  while (out.length < count && guard++ < count * 40) {
    const q = pick(makers)()
    const key = q.kind + ':' + q.key
    if (seen.has(key) || q.options.length < 2) continue
    seen.add(key)
    out.push(q)
  }
  return out
}

// ── Medical physics / diagnostics quiz ───────────────────────

export function generatePhysicsQuiz(count = 10) {
  const imaging = allTests.filter((x) => x.kind === 'imaging')
  const ion = imaging.filter((x) => x.ionizing)
  const nonIon = imaging.filter((x) => !x.ionizing)
  const asTest = (x) => ({ id: x.id, label: x.name })
  const fmt = (v) => ({ bg: `${String(v).replace('.', ',')} mSv`, en: `${v} mSv` })
  const makers = [
    () => {
      const right = pick(nonIon)
      return { kind: 'nonIonizing', key: right.id, prompt: { key: 'quiz.q.nonIonizing', params: {} }, options: shuffle([right, ...shuffle(ion).slice(0, 3)]).map(asTest), answer: right.id, explain: right.principle }
    },
    () => {
      const right = pick(ion)
      return { kind: 'ionizing', key: right.id, prompt: { key: 'quiz.q.ionizing', params: {} }, options: shuffle([right, ...shuffle(nonIon), ...shuffle(allTests.filter((x) => x.kind === 'test')).slice(0, 1)].slice(0, 4)).map(asTest), answer: right.id, explain: right.principle }
    },
    () => {
      const ids = Object.keys(cases)
      const d = diseasesById[pick(ids)]
      const right = testsById[pick(cases[d.id].tests)]
      const wrong = shuffle(allTests.filter((x) => !cases[d.id].tests.includes(x.id))).slice(0, 3)
      return { kind: 'firstTest', key: d.id, prompt: { key: 'quiz.q.firstTest', params: { disease: d.name } }, options: shuffle([right, ...wrong]).map(asTest), answer: right.id, explain: right.principle, partId: d.parts[0] }
    },
    () => {
      const x = pick(allTests)
      const sentence = { bg: x.principle.bg.split(/(?<=\.)\s/)[0], en: x.principle.en.split(/(?<=\.)\s/)[0] }
      const opts = shuffle([x, ...shuffle(allTests.filter((o) => o.id !== x.id && o.kind === x.kind)).slice(0, 3)])
      return { kind: 'principle', key: x.id, prompt: { key: 'quiz.q.principle', params: { text: sentence } }, options: opts.map(asTest), answer: x.id, explain: x.principle }
    },
    () => {
      const rows = DOSE_SCALE.filter((d) => !d.ref)
      const r = pick(rows)
      const values = [...new Set(rows.map((d) => d.value))].filter((v) => v !== r.value)
      const opts = shuffle([r.value, ...shuffle(values).slice(0, 3)])
      return {
        kind: 'dose',
        key: r.id,
        prompt: { key: 'quiz.q.dose', params: { exam: r.name } },
        options: opts.map((v) => ({ id: String(v), label: fmt(v) })),
        answer: String(r.value),
        explain: { bg: `Естественият радиационен фон е около 3 mSv годишно.`, en: `Natural background radiation is about 3 mSv a year.` }
      }
    }
  ]
  // radiation physics bank: dosimetry, radiotherapy, CT, MRI, PET
  makers.push(() => {
    const i = Math.floor(Math.random() * PHYSICS_QUESTIONS.length)
    const b = PHYSICS_QUESTIONS[i]
    const opts = shuffle(b.o.map((label, k) => ({ id: `b${i}_${k}`, label })))
    return { kind: 'bank', key: String(i), prompt: { key: 'quiz.q.raw', params: { text: b.q } }, options: opts, answer: `b${i}_${b.a}`, explain: b.e }
  })
  const bank = makers[makers.length - 1]
  makers.push(bank, bank, bank) // the radiation-physics bank is the core of this quiz

  const out = []
  const seen = new Set()
  let guard = 0
  while (out.length < count && guard++ < count * 40) {
    const q = pick(makers)()
    const key = q.kind + ':' + q.key
    if (seen.has(key) || new Set(q.options.map((o) => o.id)).size !== q.options.length) continue
    // at most one question of each generated kind (the bank can repeat kinds)
    if (q.kind !== 'bank' && out.some((x) => x.kind === q.kind)) continue
    seen.add(key)
    out.push(q)
  }
  return out
}

/**
 * A quiz drawn from a fixed question bank: [{ q, o: [4 options], a, e }].
 * Options are shuffled, so the right answer is never always first.
 */
export function generateBankQuiz(bank, count = 10, prefix = 'q') {
  return shuffle(bank.map((b, i) => ({ b, i })))
    .slice(0, count)
    .map(({ b, i }) => ({
      kind: 'bank',
      key: `${prefix}${i}`,
      prompt: { key: 'quiz.q.raw', params: { text: b.q } },
      options: shuffle(b.o.map((label, k) => ({ id: `${prefix}${i}_${k}`, label }))),
      answer: `${prefix}${i}_${b.a}`,
      explain: b.e
    }))
}
