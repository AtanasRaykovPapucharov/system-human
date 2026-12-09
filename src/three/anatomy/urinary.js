import * as THREE from 'three'
import { V, blob, tube, merge, place, mirrorPts } from '../geometry'

const URINE = '#e9c46a'

function kidney(s, y) {
  return place(
    blob(0.021, 0.046, 0.017, (v) => {
      // bean shape: indent the medial border (hilum)
      const med = -s * v.x
      if (med > 0.2) v.x = -s * (0.2 + (med - 0.2) * (0.35 + 0.65 * Math.min(1, Math.abs(v.y) * 1.6)))
    }),
    { pos: [s * 0.06, y, -0.046], rot: [0.1, -s * 0.35, s * 0.16] }
  )
}

export function buildUrinary(api) {
  api.part('kidneys', [
    { geo: kidney(1, 1.036), color: '#9a3a3c', roughness: 0.4 },
    { geo: kidney(-1, 1.018), color: '#9a3a3c', roughness: 0.4 }
  ])

  const ureterL = [
    [0.044, 1.025, -0.04],
    [0.042, 0.985, -0.036],
    [0.038, 0.94, -0.028],
    [0.034, 0.9, 0.0],
    [0.017, 0.886, 0.03]
  ]
  const ureterR = mirrorPts(ureterL).map((p, i) => (i === 0 ? [p[0], 1.008, p[2]] : p))
  api.part('ureters', [{ geo: merge([tube(ureterL, 0.0024, { radial: 6 }), tube(ureterR, 0.0024, { radial: 6 })]), color: URINE }])

  const bladder = blob(0.03, 0.025, 0.025, (v) => {
    if (v.y > 0.2) v.y = 0.2 + (v.y - 0.2) * 0.75
  })
  bladder.translate(0, 0.888, 0.047)
  api.part('bladder', [{ geo: bladder, color: '#e8bf68', roughness: 0.4 }])

  const female = tube(
    [
      [0, 0.866, 0.046],
      [0, 0.852, 0.048],
      [0, 0.838, 0.05]
    ],
    0.0032,
    { radial: 6 }
  )
  const male = tube(
    [
      [0, 0.866, 0.045],
      [0, 0.852, 0.036],
      [0, 0.842, 0.052],
      [0, 0.833, 0.072],
      [0, 0.81, 0.083],
      [0, 0.785, 0.086]
    ],
    0.0028,
    { radial: 6 }
  )
  api.part('urethra', [
    { geo: female, color: URINE, sex: 'female' },
    { geo: male, color: URINE, sex: 'male' }
  ])

  const flowCurve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)))
  api.flow('urinary', flowCurve(ureterL), { color: '#fff0a8', count: 4, speed: 0.25, size: 0.0035 })
  api.flow('urinary', flowCurve(ureterR), { color: '#fff0a8', count: 4, speed: 0.25, size: 0.0035 })
}
