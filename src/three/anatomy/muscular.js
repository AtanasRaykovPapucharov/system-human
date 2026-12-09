import { blob, fusiform, merge, place, mirrorX } from '../geometry'

const MUSCLE = '#a22f39'
const MUSCLE_DARK = '#8c2832'

const both = (geo, color = MUSCLE) => [
  { geo, color, striated: true },
  { geo: mirrorX(geo), color, striated: true }
]

export function buildMuscular(api) {
  api.part('sternocleidomastoid', both(fusiform([0.05, 1.575, -0.014], [0.016, 1.432, 0.068], 0.011, { min: 0.35 })))

  const trap = place(
    blob(0.13, 0.095, 0.012, (v) => {
      const w = v.y > 0 ? 1 - 0.75 * v.y : 1 - 0.85 * -v.y
      v.x *= Math.max(0.08, w)
      v.z -= 0.6 * v.x * v.x
    }),
    { pos: [0, 1.385, -0.074], rot: [-0.28, 0, 0] }
  )
  const tp = trap.attributes.position
  for (let i = 0; i < tp.count; i++) tp.setZ(i, tp.getZ(i) + 1.5 * tp.getX(i) * tp.getX(i))
  trap.computeVertexNormals()
  api.part('trapezius', [{ geo: trap, color: MUSCLE_DARK, striated: true }])

  const pec = place(
    blob(0.068, 0.05, 0.013, (v) => {
      v.z -= 0.35 * v.x * v.x
      v.y *= 1 - 0.25 * v.x
    }),
    { pos: [0.07, 1.335, 0.074], rot: [0.05, 0.42, -0.22] }
  )
  api.part('pectoralis', both(pec))

  const delt = place(
    blob(0.036, 0.062, 0.05, (v) => {
      if (v.x < 0) v.x *= 0.45
      v.y *= 1 - 0.2 * Math.max(0, -v.y)
      if (v.y < 0) {
        v.x *= 1 + v.y * 0.6
        v.z *= 1 + v.y * 0.6
      }
    }),
    { pos: [0.192, 1.37, 0.0], rot: [0, 0, 0.32] }
  )
  api.part('deltoid', both(delt))

  api.part('biceps', both(fusiform([0.192, 1.33, 0.02], [0.236, 1.145, 0.018], 0.018, { min: 0.3 })))
  api.part('triceps', both(fusiform([0.186, 1.355, -0.024], [0.238, 1.14, -0.034], 0.021, { min: 0.3, bias: 0.4 })))

  const forearm = merge([
    fusiform([0.24, 1.105, 0.008], [0.276, 0.915, 0.022], 0.019, { bias: 0.3, min: 0.25 }),
    fusiform([0.252, 1.105, -0.022], [0.287, 0.915, -0.002], 0.016, { bias: 0.3, min: 0.25 })
  ])
  api.part('forearm_muscles', both(forearm))

  const abs = []
  const rows = [
    [1.19, 0.03],
    [1.135, 0.028],
    [1.08, 0.028],
    [1.005, 0.045]
  ]
  rows.forEach(([y, h], i) => {
    for (const s of [1, -1]) {
      abs.push(place(blob(0.026, h, 0.011, (v) => (v.z -= 0.3 * v.x * v.x)), { pos: [s * 0.029, y, 0.087 - (i === 3 ? 0.006 : 0)] }))
    }
  })
  for (const s of [1, -1]) {
    abs.push(place(blob(0.03, 0.085, 0.016), { pos: [s * 0.095, 1.07, 0.052], rot: [0, s * 0.85, s * 0.1] }))
  }
  api.part('abdominals', [{ geo: merge(abs), color: MUSCLE, striated: true }])

  const glute = place(blob(0.058, 0.068, 0.03, (v) => (v.z *= 1 - 0.2 * v.y)), { pos: [0.066, 0.892, -0.075], rot: [0.15, 0.1, -0.2] })
  api.part('gluteus', both(glute, MUSCLE_DARK))

  api.part('quadriceps', both(fusiform([0.088, 0.86, 0.035], [0.1, 0.545, 0.03], 0.034, { bias: 0.45, min: 0.28 })))
  api.part('hamstrings', both(fusiform([0.083, 0.86, -0.035], [0.1, 0.545, -0.028], 0.03, { bias: 0.5, min: 0.25 }), MUSCLE_DARK))
  api.part('calf', both(fusiform([0.1, 0.475, -0.024], [0.1, 0.165, -0.028], 0.033, { bias: 0.32, min: 0.18 })))
}
