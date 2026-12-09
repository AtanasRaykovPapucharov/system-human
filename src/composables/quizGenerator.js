import { systems, systemsById, partsById, allDiseases, partVisibleForSex } from 'src/data'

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
  const parts = Object.values(partsById).filter(
    (p) => p.id !== 'skin' && partVisibleForSex(p, sex) && (systemId === 'all' || p.systems.includes(systemId))
  )
  const diseases = allDiseases.filter((d) => systemId === 'all' || d.systemId === systemId)
  const makers = []

  makers.push(() => {
    const p = pick(parts)
    const fn = pick(p.functions)
    const opts = shuffle([p, ...distractorParts(p, 3, sex)])
    return { kind: 'partFunction', prompt: { key: 'quiz.q.partFunction', params: { fn } }, options: opts.map((o) => ({ id: o.id, label: o.name })), answer: p.id, explain: p.desc, partId: p.id }
  })
  makers.push(() => {
    const p = pick(parts)
    const home = systemsById[p.home]
    const others = shuffle(systems.filter((s) => !p.systems.includes(s.id))).slice(0, 3)
    const opts = shuffle([home, ...others])
    return { kind: 'partSystem', prompt: { key: 'quiz.q.partSystem', params: { part: p.name } }, options: opts.map((o) => ({ id: o.id, label: o.name })), answer: home.id, explain: home.overview, partId: p.id }
  })
  if (diseases.length) {
    makers.push(() => {
      const d = pick(diseases)
      const correct = partsById[pick(d.parts)]
      const opts = shuffle([correct, ...distractorParts(correct, 3, sex, d.parts)])
      return { kind: 'diseasePart', prompt: { key: 'quiz.q.diseasePart', params: { disease: d.name } }, options: opts.map((o) => ({ id: o.id, label: o.name })), answer: correct.id, explain: d.desc, partId: correct.id }
    })
  }
  const withLatin = parts.filter((p) => p.latin)
  if (withLatin.length > 3) {
    makers.push(() => {
      const p = pick(withLatin)
      const opts = shuffle([p, ...distractorParts(p, 3, sex)])
      return { kind: 'latin', prompt: { key: 'quiz.q.latin', params: { latin: { bg: p.latin, en: p.latin } } }, options: opts.map((o) => ({ id: o.id, label: o.name })), answer: p.id, explain: p.desc, partId: p.id }
    })
  }

  const out = []
  const seen = new Set()
  let guard = 0
  while (out.length < count && guard++ < count * 20) {
    const q = pick(makers)()
    const key = q.kind + q.answer
    if (seen.has(key)) continue
    seen.add(key)
    out.push(q)
  }
  return out
}
