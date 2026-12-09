import * as THREE from 'three'
import { V, blob, ellipsoid, tube, merge, place, mirrorX } from '../geometry'
import { fbm } from '../noise'

export function buildDigestive(api) {
  // ── Mouth: dental arches ────────────────────────────────
  const teeth = []
  for (const [y, sgn] of [
    [1.562, 1],
    [1.546, -1]
  ]) {
    for (let k = 0; k < 16; k++) {
      const u = (k / 15) * 2 - 1 // -1..1 along the arch
      const x = 0.028 * u
      const z = 0.072 - 0.034 * u * u
      const big = Math.abs(u) > 0.55
      const tooth = ellipsoid(big ? 0.0042 : 0.003, 0.0048, big ? 0.0045 : 0.0022, 1)
      place(tooth, { pos: [x, y + sgn * 0.001, z], rot: [0, Math.atan2(x, 0.03) * 0.8, 0] })
      teeth.push(tooth)
    }
  }
  const gums = [1.566, 1.542].map((y) =>
    tube(
      Array.from({ length: 9 }, (_, i) => {
        const u = (i / 8) * 2 - 1
        return [0.029 * u, y, 0.071 - 0.034 * u * u]
      }),
      0.0035,
      { radial: 6 }
    )
  )
  api.part('mouth', [
    { geo: merge(teeth), color: '#f6f0e1', roughness: 0.3 },
    { geo: merge(gums), color: '#e48b8b' }
  ])

  const sal = merge([
    place(blob(0.011, 0.02, 0.012, (v) => v.multiplyScalar(1 + 0.08 * fbm(v.x * 5, v.y * 5, v.z * 5))), { pos: [0.054, 1.572, 0.004] }),
    place(ellipsoid(0.009, 0.007, 0.012), { pos: [0.033, 1.528, 0.03] }),
    place(ellipsoid(0.008, 0.0035, 0.009), { pos: [0.012, 1.536, 0.058] })
  ])
  api.part('salivary_glands', [
    { geo: sal, color: '#e7b48a' },
    { geo: mirrorX(sal), color: '#e7b48a' }
  ])

  // ── Oesophagus ──────────────────────────────────────────
  const esoPts = [
    [0, 1.49, 0.002],
    [0, 1.44, -0.012],
    [-0.002, 1.36, -0.034],
    [-0.002, 1.28, -0.038],
    [0.008, 1.2, -0.022],
    [0.025, 1.158, 0.0],
    [0.042, 1.15, 0.018]
  ]
  api.part('esophagus', [{ geo: tube(esoPts, 0.0072, { radial: 10 }), color: '#e08a7c' }])

  // ── Stomach ─────────────────────────────────────────────
  const stPts = [
    [0.042, 1.15, 0.018],
    [0.066, 1.158, 0.012],
    [0.088, 1.135, 0.03],
    [0.088, 1.098, 0.048],
    [0.066, 1.07, 0.06],
    [0.035, 1.064, 0.065],
    [0.008, 1.078, 0.058],
    [-0.006, 1.086, 0.052]
  ]
  const stomach = tube(
    stPts,
    (t) => {
      if (t < 0.12) return 0.012 + (t / 0.12) * 0.022
      if (t < 0.45) return 0.034 + 0.006 * Math.sin(((t - 0.12) / 0.33) * Math.PI)
      return 0.034 - ((t - 0.45) / 0.55) * 0.022
    },
    { radial: 18, segments: 120 }
  )
  api.part('stomach', [{ geo: stomach, color: '#ef8f78', roughness: 0.45 }])

  // ── Liver ───────────────────────────────────────────────
  const liver = blob(
    0.098,
    0.05,
    0.064,
    (v) => {
      const lt = (v.x + 1) / 2 // 0 at right (−x) … 1 at left tip
      v.y *= 1 - 0.62 * lt
      v.z *= 1 - 0.25 * lt
      if (v.y > 0.55) v.y = 0.55 + (v.y - 0.55) * 0.5 // under the dome
      if (v.y < -0.3) v.y = -0.3 + (v.y + 0.3) * 0.6 // flat visceral surface
      v.multiplyScalar(1 + 0.012 * fbm(v.x * 4, v.y * 4, v.z * 4, 2))
    },
    4
  )
  place(liver, { pos: [-0.034, 1.128, 0.028], rot: [0, 0, -0.12] })
  api.part('liver', [{ geo: liver, color: '#8f3429', roughness: 0.38 }])

  api.part('gallbladder', [{ geo: place(blob(0.0095, 0.02, 0.0095, (v) => (v.y < 0 ? 0 : (v.x *= 1 - 0.3 * v.y))), { pos: [-0.052, 1.082, 0.07], rot: [0.55, 0, 0.2] }), color: '#4f9a52', roughness: 0.35 }])

  // ── Pancreas ────────────────────────────────────────────
  const panc = tube(
    [
      [-0.026, 1.058, 0.03],
      [-0.012, 1.07, 0.03],
      [0.02, 1.08, 0.022],
      [0.06, 1.096, 0.008],
      [0.098, 1.112, -0.012]
    ],
    (t) => 0.015 - 0.008 * t,
    { radial: 12 }
  )
  const pancPos = panc.attributes.position
  for (let i = 0; i < pancPos.count; i++) {
    const x = pancPos.getX(i)
    const y = pancPos.getY(i)
    const z = pancPos.getZ(i)
    const n = 1 + 0.08 * fbm(x * 120, y * 120, z * 120, 2)
    pancPos.setXYZ(i, x, 1.08 + (y - 1.08) * n, z)
  }
  panc.computeVertexNormals()
  api.part('pancreas', [{ geo: panc, color: '#f0c27a', roughness: 0.6 }])

  // ── Small intestine (duodenum + coiled jejunum/ileum) ───
  const duod = [
    [-0.006, 1.086, 0.052],
    [-0.026, 1.088, 0.044],
    [-0.038, 1.065, 0.036],
    [-0.033, 1.04, 0.038],
    [-0.01, 1.032, 0.042],
    [0.018, 1.04, 0.04]
  ]
  const coil = []
  const rows = 6
  for (let r = 0; r < rows; r++) {
    const y0 = 1.012 - r * 0.021
    const dir = r % 2 ? -1 : 1
    for (let i = 0; i <= 14; i++) {
      const u = i / 14
      const x = dir * (-0.06 + 0.12 * u)
      coil.push([x, y0 + 0.008 * Math.sin(u * Math.PI * 5 + r), 0.038 + 0.02 * Math.sin(u * Math.PI * 3 + r * 1.7)])
    }
  }
  coil.push([-0.075, 0.9, 0.035])
  const smallPts = [...duod, ...coil]
  const small = tube(smallPts, 0.0095, { radial: 9, segments: 900, tension: 0.5 })
  api.part('small_intestine', [{ geo: small, color: '#f0a383', roughness: 0.5 }])

  // ── Large intestine ─────────────────────────────────────
  const colonPts = [
    [-0.082, 0.918, 0.035],
    [-0.094, 0.96, 0.03],
    [-0.097, 1.03, 0.028],
    [-0.09, 1.07, 0.038],
    [-0.06, 1.052, 0.06],
    [-0.02, 1.036, 0.066],
    [0.025, 1.04, 0.066],
    [0.07, 1.07, 0.052],
    [0.098, 1.11, 0.022],
    [0.106, 1.06, 0.016],
    [0.106, 0.97, 0.02],
    [0.088, 0.925, 0.038],
    [0.045, 0.912, 0.045],
    [0.012, 0.915, 0.0],
    [0.0, 0.9, -0.044],
    [0.0, 0.87, -0.05],
    [0.0, 0.85, -0.035]
  ]
  const colon = tube(
    colonPts,
    (t) => {
      const base = t < 0.82 ? 0.019 : 0.019 - (t - 0.82) * 0.04
      const haustra = t < 0.8 ? 1 + 0.13 * Math.max(0, Math.sin(t * Math.PI * 2 * 26)) : 1
      return base * haustra
    },
    { radial: 14, segments: 420 }
  )
  api.part('large_intestine', [{ geo: colon, color: '#d88d6c', roughness: 0.5 }])

  api.part('appendix', [
    {
      geo: tube(
        [
          [-0.084, 0.912, 0.038],
          [-0.078, 0.888, 0.05],
          [-0.066, 0.875, 0.045],
          [-0.058, 0.882, 0.035]
        ],
        (t) => 0.004 - 0.0015 * t,
        { radial: 8 }
      ),
      color: '#d27f63'
    }
  ])

  // food bolus travelling through the tract
  const path = new THREE.CatmullRomCurve3([...[[0, 1.56, 0.05], [0, 1.53, 0.02]], ...esoPts, ...stPts.slice(1), ...duod.slice(1), ...coil.filter((_, i) => i % 2 === 0), ...colonPts].map((p) => V(...p)))
  api.flow('digestive', path, { color: '#ffd29a', count: 5, speed: 0.012, size: 0.007 })
}
