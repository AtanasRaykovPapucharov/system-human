import * as THREE from 'three'
import { V, ellipsoid, merge, place, mirrorX } from '../geometry'
import { bodySDF } from '../body/shell'
import { WRIST } from './landmarks'
import { noise3 } from '../noise'

/** Push a point along `dir` until it sits just outside the skin surface. */
function toSurface(p, dir, lift = 0.0008) {
  const q = p.clone()
  for (let i = 0; i < 80 && bodySDF(q.x, q.y, q.z) < lift; i++) q.addScaledVector(dir, 0.001)
  return q
}

export function buildIntegumentary(api) {
  // ── Hair: a cap over the scalp, longer at the back ──────
  const cap = new THREE.SphereGeometry(1, 56, 28, 0, Math.PI * 2, 0, 1.42)
  const pos = cap.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    // fine strands: stretched noise along the meridians
    const strands = 0.012 * noise3(Math.atan2(v.x, v.z) * 9, v.y * 2, 0.5)
    v.multiplyScalar(1 + strands)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  // rotate in unit space first (hairline higher at the front), then fit to the head ellipsoid
  cap.rotateX(-0.42)
  cap.scale(0.0875, 0.1125, 0.1035)
  cap.translate(0, 1.625, 0.002)
  cap.computeVertexNormals()
  api.part('hair', [{ geo: cap, color: '#3a2a20', roughness: 0.85, doubleSide: true }])

  // ── Nails: fingers (dorsal side faces outwards, +x) and toes (top) ──
  const nails = []
  const out = V(1, 0, 0)
  ;[-0.018, -0.006, 0.006, 0.018].forEach((z, j) => {
    const tip = V(WRIST[0] + 0.006, WRIST[1] - 0.122 + Math.abs(j - 1.5) * 0.008, WRIST[2] + z * 1.12 + 0.006)
    const p = toSurface(tip, out)
    nails.push(place(ellipsoid(0.0012, 0.0065, 0.0045, 2), { pos: p.toArray() }))
  })
  const thumb = toSurface(V(WRIST[0] + 0.006, WRIST[1] - 0.088, WRIST[2] + 0.056), V(0.6, 0, 0.8).normalize())
  nails.push(place(ellipsoid(0.0014, 0.007, 0.005, 2), { pos: thumb.toArray(), rot: [0, -0.9, 0] }))
  for (let k = 0; k < 5; k++) {
    const x = 0.088 + k * 0.0085 + 0.004 * (k - 1)
    const z = 0.03 + (0.052 - Math.abs(k - 1) * 0.004) + 0.03 - k * 0.003
    const p = toSurface(V(x, 0.012, z - 0.006), V(0, 1, 0))
    const big = k === 0
    nails.push(place(ellipsoid(big ? 0.0062 : 0.0036, 0.0012, big ? 0.0068 : 0.0042, 2), { pos: p.toArray() }))
  }
  const nailG = merge(nails)
  api.part('nails', [
    { geo: nailG, color: '#f2d9cf', roughness: 0.25 },
    { geo: mirrorX(nailG), color: '#f2d9cf', roughness: 0.25 }
  ])
}
