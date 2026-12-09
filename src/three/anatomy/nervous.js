import * as THREE from 'three'
import { V, blob, tube, merge, mirrorX, mirrorPts } from '../geometry'
import { spineCurve, ribPoints } from './landmarks'
import { fbm, noise3 } from '../noise'

const NERVE = '#f2c94c'

export function buildNervous(api) {
  // ── Cerebrum: two hemispheres with gyri ─────────────────
  const hemi = blob(
    0.033,
    0.047,
    0.073,
    (v) => {
      const ridge = 1 - Math.abs(noise3(v.x * 5.5 + 3, v.y * 5.5, v.z * 5.5))
      v.multiplyScalar(1 + 0.055 * ridge * ridge + 0.015 * fbm(v.x * 9, v.y * 9, v.z * 9, 2))
      if (v.x < -0.55) v.x = -0.55 + (v.x + 0.55) * 0.25 // flat medial wall
      if (v.y < -0.35) v.y = -0.35 + (v.y + 0.35) * 0.55 // flatter base
    },
    5
  )
  hemi.translate(0.034, 1.655, -0.004)
  api.part('cerebrum', [
    { geo: hemi, color: '#e8b3ae', roughness: 0.62 },
    { geo: mirrorX(hemi), color: '#e8b3ae', roughness: 0.62 }
  ])

  const cereb = blob(0.048, 0.024, 0.03, (v) => {
    v.multiplyScalar(1 + 0.035 * Math.sin(v.y * 38 + v.z * 6))
    v.z *= 1 - 0.25 * Math.max(0, v.z)
  })
  cereb.translate(0, 1.597, -0.055)
  api.part('cerebellum', [{ geo: cereb, color: '#d5928f', roughness: 0.6 }])

  api.part('brainstem', [
    {
      geo: tube(
        [
          [0, 1.628, -0.008],
          [0, 1.605, -0.018],
          [0, 1.583, -0.026],
          [0, 1.565, -0.031]
        ],
        (t) => 0.012 - 0.004 * t,
        { radial: 12 }
      ),
      color: '#e0a49b'
    }
  ])

  // ── Spinal cord + cauda equina ──────────────────────────
  const cordPts = []
  for (let i = 0; i <= 30; i++) {
    const t = (i / 30) * 0.72
    const p = spineCurve.getPointAt(t)
    const n = spineCurve.getTangentAt(t)
    const back = new THREE.Vector3(0, 0, -1).addScaledVector(n, n.z) // perpendicular-ish
    cordPts.push(p.clone().addScaledVector(back.normalize(), 0.017))
  }
  const cord = tube(cordPts, (t) => 0.0055 - 0.0015 * t, { radial: 8 })
  const cauda = []
  const end = cordPts[cordPts.length - 1]
  for (let k = -2; k <= 2; k++) {
    cauda.push(
      tube([end, V(k * 0.003, 1.0, -0.06), V(k * 0.006, 0.95, -0.072), V(k * 0.014, 0.92, -0.075)], 0.0013, { radial: 5 })
    )
  }
  api.part('spinal_cord', [{ geo: merge([cord, ...cauda]), color: '#f3d58e' }])
  api.flow('nervous', cord.userData.curve, { color: '#fff2b0', count: 8, speed: 0.35, size: 0.005, reverse: true })

  // ── Brachial plexus & arm nerves ────────────────────────
  const armMain = [
    [0.012, 1.47, -0.045],
    [0.06, 1.445, -0.02],
    [0.12, 1.42, -0.005],
    [0.172, 1.36, 0.008],
    [0.213, 1.24, 0.006],
    [0.238, 1.125, 0.004],
    [0.262, 1.0, 0.016],
    [0.283, 0.89, 0.024],
    [0.294, 0.84, 0.03]
  ]
  const radial = [
    [0.172, 1.36, 0.008],
    [0.205, 1.27, -0.03],
    [0.236, 1.15, -0.02],
    [0.262, 1.0, -0.004],
    [0.288, 0.9, 0.0]
  ]
  const fingersN = [-0.016, 0, 0.016].map((z) => [
    [0.294, 0.84, 0.03],
    [0.3, 0.8, 0.02 + z],
    [0.302, 0.765, 0.018 + z * 1.2]
  ])
  const armL = merge([
    tube(armMain, 0.0032, { radial: 6 }),
    tube(radial, 0.0024, { radial: 6 }),
    ...fingersN.map((p) => tube(p, 0.0016, { radial: 5 }))
  ])
  api.part('arm_nerves', [
    { geo: armL, color: NERVE },
    { geo: mirrorX(armL), color: NERVE }
  ])
  const armCurve = tube(armMain, 0.001, { radial: 3 }).userData.curve
  api.flow('nervous', armCurve, { color: '#fff2b0', count: 5, speed: 0.4, size: 0.0045 })
  api.flow('nervous', tube(mirrorPts(armMain), 0.001, { radial: 3 }).userData.curve, { color: '#fff2b0', count: 5, speed: 0.4, size: 0.0045 })

  // ── Sciatic, tibial, peroneal and femoral nerves ────────
  const sciatic = [
    [0.02, 0.94, -0.065],
    [0.06, 0.9, -0.07],
    [0.085, 0.82, -0.045],
    [0.093, 0.7, -0.035],
    [0.1, 0.56, -0.03]
  ]
  const tibialN = [
    [0.1, 0.56, -0.03],
    [0.1, 0.42, -0.035],
    [0.098, 0.25, -0.03],
    [0.092, 0.09, -0.028],
    [0.094, 0.03, 0.02],
    [0.1, 0.02, 0.09]
  ]
  const peroneal = [
    [0.1, 0.56, -0.03],
    [0.122, 0.48, -0.016],
    [0.115, 0.32, 0.022],
    [0.108, 0.12, 0.022],
    [0.108, 0.045, 0.07]
  ]
  const femoral = [
    [0.02, 1.0, -0.035],
    [0.05, 0.94, -0.0],
    [0.072, 0.875, 0.05],
    [0.085, 0.75, 0.05],
    [0.095, 0.6, 0.04]
  ]
  const legL = merge([tube(sciatic, 0.0045, { radial: 7 }), tube(tibialN, 0.0032, { radial: 6 }), tube(peroneal, 0.0026, { radial: 6 }), tube(femoral, 0.003, { radial: 6 })])
  api.part('leg_nerves', [
    { geo: legL, color: NERVE },
    { geo: mirrorX(legL), color: NERVE }
  ])
  const legPath = [...sciatic, ...tibialN.slice(1)]
  api.flow('nervous', tube(legPath, 0.001, { radial: 3 }).userData.curve, { color: '#fff2b0', count: 6, speed: 0.3, size: 0.005 })
  api.flow('nervous', tube(mirrorPts(legPath), 0.001, { radial: 3 }).userData.curve, { color: '#fff2b0', count: 6, speed: 0.3, size: 0.005 })

  // ── Intercostal nerves ──────────────────────────────────
  const ic = []
  for (let i = 2; i < 11; i++) {
    for (const s of [1, -1]) {
      const pts = ribPoints(i, s).map((p) => p.clone().add(V(0, -0.008, 0)).multiply(V(0.97, 1, 0.97)))
      ic.push(tube(pts.slice(1, -2), 0.0016, { radial: 5 }))
    }
  }
  api.part('intercostal_nerves', [{ geo: merge(ic), color: NERVE }])
}
