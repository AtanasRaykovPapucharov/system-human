import * as THREE from 'three'
import { V, blob, ellipsoid, tube, merge, place, mirrorPts } from '../geometry'

const LYMPH = '#79d873'

export function buildLymphatic(api) {
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const nodes = []
  const cluster = (cx, cy, cz, n, spread, r = 0.0045) => {
    for (let i = 0; i < n; i++) {
      const p = [cx + (rnd() - 0.5) * spread[0], cy + (rnd() - 0.5) * spread[1], cz + (rnd() - 0.5) * spread[2]]
      nodes.push(place(ellipsoid(r * (0.7 + rnd() * 0.6), r * (0.8 + rnd() * 0.5), r * (0.7 + rnd() * 0.5), 1), { pos: p }))
    }
  }
  for (const s of [1, -1]) {
    cluster(s * 0.038, 1.49, 0.004, 6, [0.012, 0.08, 0.02]) // cervical
    cluster(s * 0.15, 1.34, 0.0, 6, [0.03, 0.04, 0.03], 0.005) // axillary
    cluster(s * 0.075, 0.885, 0.05, 5, [0.04, 0.02, 0.015], 0.005) // inguinal
    cluster(s * 0.233, 1.13, 0.022, 2, [0.01, 0.02, 0.01], 0.0035) // cubital
    cluster(s * 0.1, 0.52, -0.035, 2, [0.015, 0.02, 0.01], 0.004) // popliteal
    cluster(s * 0.022, 1.33, 0.025, 3, [0.015, 0.04, 0.015], 0.004) // mediastinal
  }
  cluster(0, 0.98, 0.012, 8, [0.08, 0.06, 0.02], 0.004) // mesenteric
  api.part('lymph_nodes', [{ geo: merge(nodes), color: LYMPH, roughness: 0.5 }])

  const duct = [
    [-0.004, 1.05, -0.034],
    [0.0, 1.2, -0.05],
    [0.006, 1.33, -0.045],
    [0.018, 1.41, -0.02],
    [0.034, 1.432, 0.0],
    [0.042, 1.418, 0.016]
  ]
  const armL = [
    [0.288, 0.895, 0.026],
    [0.262, 1.0, 0.026],
    [0.236, 1.12, 0.022],
    [0.2, 1.25, 0.02],
    [0.15, 1.34, 0.01],
    [0.07, 1.41, 0.01],
    [0.042, 1.418, 0.016]
  ]
  const legL = [
    [0.1, 0.06, 0.03],
    [0.096, 0.3, 0.025],
    [0.088, 0.52, 0.02],
    [0.08, 0.75, 0.04],
    [0.075, 0.885, 0.05],
    [0.035, 0.96, 0.0],
    [-0.004, 1.05, -0.034]
  ]
  const headL = [
    [0.06, 1.58, 0.0],
    [0.04, 1.5, 0.005],
    [0.036, 1.44, 0.012],
    [0.042, 1.418, 0.016]
  ]
  const vessels = [tube(duct, 0.003, { radial: 7 })]
  for (const p of [armL, legL, headL]) {
    vessels.push(tube(p, 0.0017, { radial: 5 }), tube(mirrorPts(p), 0.0017, { radial: 5 }))
  }
  api.part('lymph_vessels', [{ geo: merge(vessels), color: '#9be38f' }])

  api.part('spleen', [{ geo: place(blob(0.02, 0.042, 0.025, (v) => (v.x < 0 ? (v.x *= 0.6) : 0)), { pos: [0.095, 1.15, -0.03], rot: [0, 0.4, 0.3] }), color: '#7e2c4c', roughness: 0.4 }])

  const thymus = merge([
    place(blob(0.013, 0.03, 0.009), { pos: [-0.011, 1.375, 0.066], rot: [0, 0, 0.12] }),
    place(blob(0.012, 0.027, 0.009), { pos: [0.012, 1.372, 0.066], rot: [0, 0, -0.12] })
  ])
  api.part('thymus', [{ geo: thymus, color: '#e6b2a0' }])

  const tons = merge([1, -1].map((s) => place(ellipsoid(0.005, 0.008, 0.0045), { pos: [s * 0.014, 1.545, 0.026] })))
  api.part('tonsils', [{ geo: tons, color: '#ea8f92' }])

  const c = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)))
  for (const p of [armL, legL]) {
    api.flow('lymphatic', c(p), { color: '#c4ffb8', count: 6, speed: 0.08, size: 0.003 })
    api.flow('lymphatic', c(mirrorPts(p)), { color: '#c4ffb8', count: 6, speed: 0.08, size: 0.003 })
  }
  api.flow('lymphatic', c(duct), { color: '#c4ffb8', count: 6, speed: 0.12, size: 0.0035 })
}
