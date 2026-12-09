// Validates the anatomy content: bilingual completeness and cross references.
// Run: npm run validate
import { readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'systems')
const errors = []
const systems = []
for (const f of readdirSync(root).filter((f) => f.endsWith('.js'))) {
  // data files import '../helpers' without extension – resolve manually
  const src = (await import('node:fs')).readFileSync(join(root, f), 'utf8').replace("from '../helpers'", `from '${pathToFileURL(join(root, '..', 'helpers.js')).href}'`)
  const mod = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))
  systems.push(mod.default)
}

const parts = new Map()
const diseases = new Map()

function checkText(v, where) {
  if (typeof v === 'string') return
  if (!v || !v.bg || !v.en) errors.push(`Missing translation at ${where}`)
}
function checkList(list, where) {
  if (!Array.isArray(list) || !list.length) errors.push(`Empty list at ${where}`)
  else list.forEach((x, i) => checkText(x, `${where}[${i}]`))
}

for (const s of systems) {
  ;['name', 'tagline', 'overview'].forEach((k) => checkText(s[k], `${s.id}.${k}`))
  s.stats.forEach((st, i) => {
    checkText(st.value, `${s.id}.stats[${i}].value`)
    checkText(st.label, `${s.id}.stats[${i}].label`)
  })
  checkText(s.process.title, `${s.id}.process.title`)
  s.process.steps.forEach((st, i) => {
    checkText(st.title, `${s.id}.process.steps[${i}].title`)
    checkText(st.text, `${s.id}.process.steps[${i}].text`)
  })
  for (const p of s.parts) {
    if (parts.has(p.id)) errors.push(`Duplicate part id ${p.id}`)
    parts.set(p.id, p)
    ;['name', 'desc', 'fact'].forEach((k) => checkText(p[k], `${p.id}.${k}`))
    checkList(p.functions, `${p.id}.functions`)
  }
  for (const d of s.diseases) {
    if (diseases.has(d.id)) errors.push(`Duplicate disease id ${d.id}`)
    diseases.set(d.id, d)
    ;['name', 'desc', 'causes', 'prevention', 'treatment'].forEach((k) => checkText(d[k], `${d.id}.${k}`))
    checkList(d.symptoms, `${d.id}.symptoms`)
  }
}
for (const s of systems) {
  ;(s.shared || []).forEach((id) => parts.has(id) || errors.push(`${s.id}.shared → unknown part ${id}`))
  s.process.steps.forEach((st, i) => st.parts.forEach((id) => parts.has(id) || errors.push(`${s.id}.process[${i}] → unknown part ${id}`)))
  s.diseases.forEach((d) => d.parts.forEach((id) => parts.has(id) || errors.push(`${d.id} → unknown part ${id}`)))
}

console.log(`Systems: ${systems.length}, parts: ${parts.size}, diseases: ${diseases.size}`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('✔ Data is valid')
