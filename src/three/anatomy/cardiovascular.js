import * as THREE from 'three'
import { V, blob, tube, merge, place, mirrorPts } from '../geometry'
import { fbm } from '../noise'

const ART = '#e23b4a'
const VEIN = '#3c6fd6'
const PULM = '#8e5ad6'

/** Offset a path slightly (veins accompany arteries). */
const shift = (pts, d) => pts.map((p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]])

export function buildCardiovascular(api) {
  // ── Heart ───────────────────────────────────────────────
  const heart = blob(
    0.046,
    0.058,
    0.04,
    (v) => {
      if (v.y < 0) {
        const k = 1 + 0.55 * v.y
        v.x *= k
        v.z *= k
      } else {
        v.x *= 1 + 0.12 * v.y
      }
      // interventricular groove
      v.multiplyScalar(1 - 0.06 * Math.exp(-Math.pow((v.x - 0.15) * 7, 2)) * (v.z > 0 ? 1 : 0))
      v.multiplyScalar(1 + 0.02 * fbm(v.x * 4, v.y * 4, v.z * 4))
    },
    4
  )
  place(heart, { pos: [0.018, 1.255, 0.043], rot: [-0.35, 0.25, 0.62] })
  const atria = merge([place(blob(0.022, 0.018, 0.02), { pos: [-0.012, 1.292, 0.032] }), place(blob(0.02, 0.016, 0.018), { pos: [0.04, 1.29, 0.018] })])
  api.part('heart', [
    { geo: heart, color: '#c42f3c', roughness: 0.42, beat: true },
    { geo: atria, color: '#b02a38', roughness: 0.45, beat: true }
  ])

  // ── Aorta ───────────────────────────────────────────────
  const aortaPts = [
    [0.012, 1.292, 0.042],
    [0.008, 1.338, 0.038],
    [0.002, 1.372, 0.014],
    [0.018, 1.37, -0.026],
    [0.026, 1.33, -0.05],
    [0.024, 1.2, -0.055],
    [0.014, 1.08, -0.026],
    [0.006, 1.0, -0.018],
    [0.0, 0.975, -0.015]
  ]
  const aorta = tube(aortaPts, (t) => 0.0115 - 0.0045 * t, { radial: 14 })
  api.part('aorta', [{ geo: aorta, color: ART }])

  // ── Arteries ────────────────────────────────────────────
  const carotid = [
    [0.008, 1.372, 0.01],
    [0.02, 1.43, 0.016],
    [0.025, 1.5, 0.012],
    [0.03, 1.57, 0.0],
    [0.035, 1.62, -0.01]
  ]
  const armArt = [
    [0.022, 1.37, -0.004],
    [0.07, 1.418, 0.0],
    [0.14, 1.402, 0.004],
    [0.182, 1.35, 0.01],
    [0.218, 1.235, 0.014],
    [0.24, 1.12, 0.012],
    [0.263, 1.0, 0.02],
    [0.283, 0.89, 0.026],
    [0.296, 0.835, 0.034]
  ]
  const legArt = [
    [0.0, 0.975, -0.015],
    [0.045, 0.94, 0.0],
    [0.072, 0.878, 0.048],
    [0.088, 0.75, 0.035],
    [0.098, 0.6, 0.0],
    [0.1, 0.5, -0.026],
    [0.1, 0.3, -0.012],
    [0.1, 0.08, 0.002],
    [0.105, 0.03, 0.08]
  ]
  const renal = [
    [0.008, 1.03, -0.022],
    [0.035, 1.03, -0.035],
    [0.05, 1.03, -0.042]
  ]
  const arteryPaths = [carotid, armArt, legArt, renal]
  const arteries = []
  arteryPaths.forEach((p, i) => {
    const r = i === 2 ? (t) => 0.0062 - 0.003 * t : i === 3 ? 0.003 : (t) => 0.0042 - 0.0018 * t
    arteries.push(tube(p, r, { radial: 8 }), tube(mirrorPts(p), r, { radial: 8 }))
  })
  api.part('arteries', [{ geo: merge(arteries), color: ART }])

  // ── Veins ───────────────────────────────────────────────
  const svc = [
    [-0.012, 1.292, 0.036],
    [-0.016, 1.34, 0.028],
    [-0.018, 1.385, 0.02],
    [-0.04, 1.415, 0.018]
  ]
  const ivc = [
    [-0.01, 1.235, 0.03],
    [-0.02, 1.16, -0.015],
    [-0.022, 1.08, -0.028],
    [-0.016, 1.0, -0.022],
    [-0.004, 0.97, -0.02]
  ]
  const jugular = [
    [0.035, 1.415, 0.02],
    [0.036, 1.5, 0.018],
    [0.04, 1.58, 0.0],
    [0.042, 1.62, -0.014]
  ]
  const armVein = shift(armArt.slice(1), [0.004, 0, -0.008])
  armVein.unshift([-0.0, 1.405, 0.02])
  const legVein = shift(legArt, [-0.008, 0, -0.008])
  const saphenous = [
    [0.07, 0.87, 0.05],
    [0.06, 0.72, 0.04],
    [0.072, 0.52, 0.012],
    [0.075, 0.3, 0.016],
    [0.085, 0.085, 0.03],
    [0.095, 0.04, 0.07]
  ]
  const veins = [tube(svc, 0.0095, { radial: 12 }), tube(ivc, 0.0095, { radial: 12 }), tube(mirrorPts(svc.slice(2)), 0.006, { radial: 8 })]
  ;[jugular, armVein, legVein, saphenous].forEach((p, i) => {
    const r = i === 2 ? 0.0055 : i === 3 ? 0.0026 : 0.0038
    veins.push(tube(p, r, { radial: 8 }), tube(mirrorPts(p), r, { radial: 8 }))
  })
  api.part('veins', [{ geo: merge(veins), color: VEIN }])

  // ── Pulmonary vessels ───────────────────────────────────
  const trunk = [
    [0.022, 1.282, 0.066],
    [0.022, 1.315, 0.05],
    [0.02, 1.322, 0.025]
  ]
  const pR = [
    [0.02, 1.322, 0.025],
    [-0.03, 1.315, 0.012],
    [-0.065, 1.3, 0.004]
  ]
  const pL = [
    [0.02, 1.322, 0.025],
    [0.055, 1.318, 0.01],
    [0.08, 1.305, 0.0]
  ]
  const pv = []
  for (const [x, y] of [
    [-0.06, 1.285],
    [-0.058, 1.255],
    [0.07, 1.285],
    [0.068, 1.255]
  ]) {
    pv.push(tube([[x, y, -0.004], [x * 0.5, y - 0.005, 0.006], [0.03, 1.27, 0.012]], 0.0042, { radial: 8 }))
  }
  api.part('pulmonary_vessels', [{ geo: merge([tube(trunk, 0.0098, { radial: 12 }), tube(pR, 0.0068, { radial: 10 }), tube(pL, 0.0068, { radial: 10 }), ...pv]), color: PULM }])

  // ── Blood flow particles ────────────────────────────────
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)))
  api.flow('cardiovascular', curve(aortaPts), { color: '#ff5f6e', count: 14, speed: 0.22, size: 0.0045 })
  for (const p of [armArt, legArt, carotid]) {
    api.flow('cardiovascular', curve(p), { color: '#ff5f6e', count: 9, speed: 0.18, size: 0.0035 })
    api.flow('cardiovascular', curve(mirrorPts(p)), { color: '#ff5f6e', count: 9, speed: 0.18, size: 0.0035 })
  }
  for (const p of [legVein, armVein, jugular]) {
    api.flow('cardiovascular', curve(p), { color: '#6f9bff', count: 8, speed: 0.12, size: 0.0035, reverse: true })
    api.flow('cardiovascular', curve(mirrorPts(p)), { color: '#6f9bff', count: 8, speed: 0.12, size: 0.0035, reverse: true })
  }
  api.flow('cardiovascular', curve(ivc), { color: '#6f9bff', count: 8, speed: 0.15, size: 0.0045, reverse: true })
  api.flow('cardiovascular', curve([...trunk, ...pR.slice(1)]), { color: '#b58cff', count: 6, speed: 0.3, size: 0.004 })
  api.flow('cardiovascular', curve([...trunk, ...pL.slice(1)]), { color: '#b58cff', count: 6, speed: 0.3, size: 0.004 })
}
