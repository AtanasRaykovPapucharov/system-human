import * as THREE from 'three'
import { V, blob, ellipsoid, tube, merge, place, mirrorX, mirrorPts } from '../geometry'

const REPRO = '#f29bb0'

export function buildReproductive(api) {
  // ── Female ──────────────────────────────────────────────
  const ovary = place(ellipsoid(0.012, 0.008, 0.007), { pos: [0.058, 0.918, 0.012], rot: [0, 0, 0.4] })
  api.part('ovaries', [
    { geo: ovary, color: '#f3b1c0' },
    { geo: mirrorX(ovary), color: '#f3b1c0' }
  ])

  const tubeL = [
    [0.018, 0.94, 0.026],
    [0.038, 0.948, 0.024],
    [0.058, 0.94, 0.02],
    [0.068, 0.924, 0.016],
    [0.062, 0.91, 0.02]
  ]
  const fimbria = place(blob(0.006, 0.005, 0.006, (v) => v.multiplyScalar(1 + 0.25 * Math.sin(v.x * 18) * Math.sin(v.z * 18))), { pos: [0.064, 0.912, 0.021] })
  const ft = merge([tube(tubeL, (t) => 0.0022 + 0.0018 * t, { radial: 6 }), fimbria])
  api.part('fallopian_tubes', [{ geo: merge([ft, mirrorX(ft)]), color: REPRO }])

  const uterus = blob(0.024, 0.03, 0.017, (v) => {
    if (v.y < 0) {
      const k = 1 + 0.55 * v.y
      v.x *= k
      v.z *= Math.max(0.6, k)
    }
  })
  place(uterus, { pos: [0, 0.922, 0.024], rot: [-0.55, 0, 0] })
  api.part('uterus', [{ geo: uterus, color: '#e9879d', roughness: 0.45 }])

  api.part('vagina', [
    {
      geo: tube(
        [
          [0, 0.9, 0.02],
          [0, 0.875, 0.024],
          [0, 0.85, 0.03],
          [0, 0.835, 0.034]
        ],
        (t) => 0.0042 + 0.0012 * t,
        { radial: 10 }
      ),
      color: '#e99aac'
    }
  ])

  // ── Male ────────────────────────────────────────────────
  const testis = place(ellipsoid(0.0105, 0.016, 0.0115), { pos: [0.017, 0.802, 0.058], rot: [0.2, 0, 0.1] })
  api.part('testes', [
    { geo: testis, color: '#efb8b8' },
    { geo: mirrorX(testis), color: '#efb8b8' }
  ])

  const vasL = [
    [0.022, 0.815, 0.05],
    [0.028, 0.845, 0.052],
    [0.045, 0.885, 0.058],
    [0.05, 0.905, 0.03],
    [0.03, 0.9, 0.012],
    [0.014, 0.872, 0.016],
    [0.004, 0.86, 0.028]
  ]
  const epid = place(ellipsoid(0.004, 0.015, 0.005), { pos: [0.026, 0.805, 0.048] })
  const vas = merge([tube(vasL, 0.0018, { radial: 6 }), epid])
  api.part('vas_deferens', [{ geo: merge([vas, mirrorX(vas)]), color: '#dca0d8' }])

  const prost = merge([
    place(blob(0.016, 0.012, 0.014), { pos: [0, 0.858, 0.032] }),
    place(ellipsoid(0.012, 0.0055, 0.0055), { pos: [0.017, 0.878, 0.014], rot: [0, 0, 0.5] }),
    place(ellipsoid(0.012, 0.0055, 0.0055), { pos: [-0.017, 0.878, 0.014], rot: [0, 0, -0.5] })
  ])
  api.part('prostate', [{ geo: prost, color: '#d98fb6' }])

  api.part('penis', [
    {
      geo: tube(
        [
          [0, 0.85, 0.06],
          [0, 0.838, 0.074],
          [0, 0.81, 0.084],
          [0, 0.782, 0.087]
        ],
        (t) => 0.012 - 0.002 * t,
        { radial: 14 }
      ),
      color: '#e2a39a'
    }
  ])

  // gamete journeys
  api.flow('reproductive', new THREE.CatmullRomCurve3([V(0.058, 0.918, 0.012), ...[...tubeL].reverse().map((p) => V(...p)), V(0, 0.925, 0.024)]), {
    color: '#fff0f5',
    count: 1,
    speed: 0.08,
    size: 0.0045,
    sex: 'female'
  })
  api.flow('reproductive', new THREE.CatmullRomCurve3(vasL.map((p) => V(...p))), { color: '#fff0f5', count: 6, speed: 0.2, size: 0.0022, sex: 'male' })
  api.flow('reproductive', new THREE.CatmullRomCurve3(mirrorPts(vasL).map((p) => V(...p))), { color: '#fff0f5', count: 6, speed: 0.2, size: 0.0022, sex: 'male' })
}
