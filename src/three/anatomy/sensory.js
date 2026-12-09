import * as THREE from 'three'
import { V, blob, ellipsoid, tube, merge, place, mirrorX } from '../geometry'

export function buildSensory(api) {
  const eye = place(new THREE.SphereGeometry(0.0122, 24, 18), { pos: [0.031, 1.632, 0.071] })
  const iris = place(new THREE.SphereGeometry(0.01235, 24, 8, 0, Math.PI * 2, 0, 0.5), { pos: [0.031, 1.632, 0.071], rot: [Math.PI / 2, 0, 0] })
  const pupil = place(new THREE.SphereGeometry(0.0124, 16, 4, 0, Math.PI * 2, 0, 0.2), { pos: [0.031, 1.632, 0.071], rot: [Math.PI / 2, 0, 0] })
  const optic = tube(
    [
      [0.031, 1.632, 0.06],
      [0.022, 1.63, 0.035],
      [0.008, 1.628, 0.02]
    ],
    0.0022,
    { radial: 6 }
  )
  api.part('eyes', [
    { geo: merge([eye, mirrorX(eye)]), color: '#f2f1ec', roughness: 0.2 },
    { geo: merge([iris, mirrorX(iris)]), color: '#3f7fb5', roughness: 0.25 },
    { geo: merge([pupil, mirrorX(pupil)]), color: '#101418', roughness: 0.2 },
    { geo: merge([optic, mirrorX(optic)]), color: '#f2c94c' }
  ])

  // ear: auricle ring + cochlea spiral + semicircular canals
  const auricle = place(new THREE.TorusGeometry(0.016, 0.0038, 8, 28, Math.PI * 1.7), { pos: [0.084, 1.614, -0.006], rot: [0, Math.PI / 2, 1.2], scale: [1, 1.45, 1] })
  const lobe = place(ellipsoid(0.003, 0.007, 0.006), { pos: [0.084, 1.592, -0.002] })
  const coch = []
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 5
    const r = 0.0065 * (1 - i / 75)
    coch.push(V(0.058 + 0.004 * (i / 60), 1.603 + r * Math.sin(a), -0.004 + r * Math.cos(a)))
  }
  const cochlea = tube(coch, (t) => 0.0018 - 0.001 * t, { radial: 6 })
  const canals = [0, 1, 2].map((k) =>
    place(new THREE.TorusGeometry(0.0045, 0.0008, 6, 20), { pos: [0.068, 1.612 + (k === 1 ? 0.002 : 0), -0.008 - k * 0.002], rot: [k === 0 ? Math.PI / 2 : 0, k === 2 ? Math.PI / 2 : 0, 0] })
  )
  const canal = tube(
    [
      [0.079, 1.612, -0.004],
      [0.07, 1.609, -0.004],
      [0.064, 1.607, -0.004]
    ],
    0.0022,
    { radial: 6 }
  )
  const earG = merge([auricle, lobe, canal])
  const inner = merge([cochlea, ...canals])
  api.part('ears', [
    { geo: earG, color: '#e6b39a' },
    { geo: mirrorX(earG), color: '#e6b39a' },
    { geo: inner, color: '#ff7ad9' },
    { geo: mirrorX(inner), color: '#ff7ad9' }
  ])

  api.part('nose_olfactory', [{ geo: place(blob(0.009, 0.0045, 0.016), { pos: [0, 1.627, 0.06] }), color: '#ff9fd2' }])

  const tongue = blob(0.019, 0.0075, 0.03, (v) => {
    if (v.z > 0) v.x *= 1 - 0.45 * v.z
    if (v.y > 0.2) v.y = 0.2 + (v.y - 0.2) * 0.6
  })
  tongue.translate(0, 1.551, 0.044)
  api.part('tongue', [{ geo: tongue, color: '#e2777c', roughness: 0.55 }])

  // light entering the eyes
  for (const s of [1, -1]) {
    api.flow('sensory', new THREE.CatmullRomCurve3([V(s * 0.031, 1.632, 0.2), V(s * 0.031, 1.632, 0.12), V(s * 0.031, 1.632, 0.072), V(s * 0.012, 1.63, 0.02), V(0, 1.64, -0.05)]), {
      color: '#fff6c2',
      count: 6,
      speed: 0.25,
      size: 0.0025
    })
    api.flow('sensory', new THREE.CatmullRomCurve3([V(s * 0.2, 1.612, -0.004), V(s * 0.12, 1.612, -0.004), V(s * 0.08, 1.612, -0.004), V(s * 0.058, 1.603, -0.004)]), {
      color: '#ffb3ec',
      count: 5,
      speed: 0.3,
      size: 0.0025
    })
  }
}
