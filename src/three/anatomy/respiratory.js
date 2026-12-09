import * as THREE from 'three'
import { V, blob, tube, merge, place } from '../geometry'
import { fbm } from '../noise'

const CART = '#d6e4ee'
const LUNG = '#eea3ad'

function lung(s) {
  // s = -1 right lung (3 lobes), +1 left lung (2 lobes + cardiac notch)
  const g = blob(
    s < 0 ? 0.068 : 0.064,
    s < 0 ? 0.118 : 0.122,
    0.077,
    (v) => {
      // narrow apex
      if (v.y > 0) {
        const k = 1 - 0.5 * v.y * v.y
        v.x *= k
        v.z *= k
      }
      // flat medial side (towards the heart)
      const med = -s * v.x
      if (med > 0.35) v.x = -s * (0.35 + (med - 0.35) * 0.35)
      // concave base sitting on the diaphragm
      if (v.y < -0.55) v.y = -0.55 + (v.y + 0.55) * (0.35 + 0.65 * (v.x * v.x + v.z * v.z))
      // cardiac notch on the left lung
      if (s > 0 && v.x < 0 && v.y < 0.1 && v.z > 0.1) v.x *= 0.55 + 0.45 * Math.min(1, Math.abs(v.y - 0.1) * 0.8 + (1 - v.z) * 0.6)
      // lobar fissures
      const f1 = Math.exp(-Math.pow((v.y + 0.35 * v.z + 0.05) * 14, 2))
      const f2 = s < 0 ? Math.exp(-Math.pow((v.y - 0.25 + 0.15 * v.z) * 16, 2)) * (v.z > -0.2 ? 1 : 0) : 0
      v.multiplyScalar(1 - 0.05 * (f1 + f2) + 0.012 * fbm(v.x * 6, v.y * 6, v.z * 6, 2))
    },
    5
  )
  g.translate(s < 0 ? -0.074 : 0.078, s < 0 ? 1.28 : 1.287, 0.001)
  return g
}

function bronchialTree(start, dir, len, r, depth, out, rnd) {
  const end = start.clone().addScaledVector(dir, len)
  out.push(tube([start, start.clone().lerp(end, 0.5), end], (t) => r * (1 - 0.25 * t), { radial: 6, caps: true }))
  if (depth <= 0) return
  for (let k = 0; k < 2; k++) {
    const d = dir.clone()
    const axis = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(dir).normalize()
    d.applyAxisAngle(axis, (k ? 1 : -1) * (0.45 + rnd() * 0.25)).normalize()
    bronchialTree(end, d, len * 0.72, r * 0.72, depth - 1, out, rnd)
  }
}

export function buildRespiratory(api) {
  api.part('nasal_cavity', [
    {
      geo: merge([
        place(blob(0.013, 0.02, 0.03, (v) => (v.z > 0 ? (v.y *= 1 - 0.3 * v.z) : 0)), { pos: [0, 1.603, 0.058] }),
        place(blob(0.008, 0.012, 0.012), { pos: [0, 1.6, 0.085] })
      ]),
      color: '#f0b4b0'
    }
  ])

  api.part('pharynx', [
    {
      geo: tube(
        [
          [0, 1.602, 0.03],
          [0, 1.585, 0.02],
          [0, 1.55, 0.014],
          [0, 1.51, 0.012],
          [0, 1.49, 0.004]
        ],
        (t) => 0.011 - 0.003 * t,
        { radial: 12 }
      ),
      color: '#e39a96'
    }
  ])

  const larynx = blob(0.016, 0.02, 0.015, (v) => {
    if (v.z > 0.3) v.x *= 1 - 0.4 * (v.z - 0.3)
    v.multiplyScalar(1 + 0.05 * Math.sin(v.y * 10))
  })
  larynx.translate(0, 1.487, 0.03)
  api.part('larynx', [{ geo: larynx, color: CART }])

  const trachea = tube(
    [
      [0, 1.47, 0.028],
      [0, 1.41, 0.021],
      [0, 1.35, 0.011],
      [0, 1.318, 0.006]
    ],
    (t) => 0.0085 * (1 + 0.13 * Math.max(0, Math.sin(t * Math.PI * 2 * 15))),
    { radial: 12, segments: 160 }
  )
  api.part('trachea', [{ geo: trachea, color: CART }])

  // bronchial tree (deterministic pseudo-random)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const tree = []
  const carina = V(0, 1.318, 0.006)
  const rMain = V(-0.045, 1.297, 0.0)
  const lMain = V(0.052, 1.303, 0.0)
  tree.push(tube([carina, carina.clone().lerp(rMain, 0.5), rMain], 0.0065, { radial: 10 }))
  tree.push(tube([carina, carina.clone().lerp(lMain, 0.5).add(V(0, 0.003, 0)), lMain], 0.006, { radial: 10 }))
  const rDirs = [V(-0.4, 0.75, 0.1), V(-0.6, -0.2, 0.35), V(-0.45, -0.75, -0.1), V(-0.3, -0.5, -0.5)]
  const lDirs = [V(0.45, 0.75, 0.05), V(0.55, -0.35, 0.3), V(0.35, -0.8, -0.2), V(0.4, -0.3, -0.5)]
  rDirs.forEach((d) => bronchialTree(rMain, d.normalize(), 0.035, 0.0042, 3, tree, rnd))
  lDirs.forEach((d) => bronchialTree(lMain, d.normalize(), 0.035, 0.0042, 3, tree, rnd))
  api.part('bronchi', [{ geo: merge(tree), color: '#c9d9e6' }])

  api.part('lung_right', [{ geo: lung(-1), color: LUNG, roughness: 0.7, breathe: true, translucent: true }])
  api.part('lung_left', [{ geo: lung(1), color: LUNG, roughness: 0.7, breathe: true, translucent: true }])

  const dome = new THREE.SphereGeometry(0.136, 40, 14, 0, Math.PI * 2, 0, 1.28)
  dome.scale(1, 0.62, 0.7)
  // right dome is higher (liver underneath)
  const pos = dome.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setY(i, pos.getY(i) + 0.012 * Math.tanh(-x * 20) * Math.max(0, 1 - Math.abs(x) * 4))
  }
  dome.computeVertexNormals()
  dome.translate(0, 1.098, -0.004)
  api.part('diaphragm', [{ geo: dome, color: '#b9484b', doubleSide: true, diaphragm: true, translucent: true }])

  // airflow
  const air = new THREE.CatmullRomCurve3([V(0, 1.6, 0.08), V(0, 1.585, 0.025), V(0, 1.49, 0.01), V(0, 1.4, 0.02), carina, rMain, V(-0.075, 1.25, 0.01)])
  const airL = new THREE.CatmullRomCurve3([V(0, 1.6, 0.08), V(0, 1.585, 0.025), V(0, 1.49, 0.01), V(0, 1.4, 0.02), carina, lMain, V(0.08, 1.26, 0.01)])
  api.flow('respiratory', air, { color: '#bfe9ff', count: 7, speed: 0.25, size: 0.004, pingPong: true })
  api.flow('respiratory', airL, { color: '#bfe9ff', count: 7, speed: 0.25, size: 0.004, pingPong: true })
}
