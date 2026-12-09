// Dev helper: checks that organ geometry stays inside the skin shell.
import { BUILDERS } from '../../src/three/anatomy/index.js'
import { bodySDF } from '../../src/three/body/shell.js'
const parts = {}
let tris = 0
const api = {
  part(id, layers) {
    parts[id] = layers
    layers.forEach((l) => (tris += l.geo.attributes.position.count / 3))
  },
  flow() {}
}
const t0 = performance.now()
BUILDERS.forEach((b) => b(api))
console.log('build ms', (performance.now() - t0).toFixed(0), 'parts', Object.keys(parts).length, 'tris', Math.round(tris))
const rows = []
for (const [id, layers] of Object.entries(parts)) {
  let out = 0, n = 0, worst = 0
  for (const l of layers) {
    const p = l.geo.attributes.position
    for (let i = 0; i < p.count; i += 3) {
      const d = bodySDF(p.getX(i), p.getY(i), p.getZ(i))
      n++
      if (d > 0.001) { out++; worst = Math.max(worst, d) }
    }
  }
  rows.push([id, ((out / n) * 100).toFixed(1) + '%', (worst * 1000).toFixed(1) + 'mm'])
}
rows.filter((r) => parseFloat(r[1]) > 0.5).forEach((r) => console.log(r.join('\t')))
