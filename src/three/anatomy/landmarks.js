import * as THREE from 'three'
import { V } from '../geometry'

// Shared anatomical reference geometry (metres, y up, faces +z, anatomical left = +x).

/** Centre line of the vertebral bodies, C1 → L5. */
export const SPINE_PTS = [
  [0, 1.565, -0.03],
  [0, 1.5, -0.028],
  [0, 1.44, -0.04],
  [0, 1.36, -0.058],
  [0, 1.26, -0.066],
  [0, 1.16, -0.061],
  [0, 1.08, -0.05],
  [0, 1.0, -0.043],
  [0, 0.958, -0.052]
]
export const spineCurve = new THREE.CatmullRomCurve3(SPINE_PTS.map((p) => V(...p)))

/** Point on the spine at height y (approximate). */
export function spineAt(y) {
  let best = 0
  let bestD = Infinity
  for (let i = 0; i <= 200; i++) {
    const p = spineCurve.getPointAt(i / 200)
    const d = Math.abs(p.y - y)
    if (d < bestD) {
      bestD = d
      best = i / 200
    }
  }
  return spineCurve.getPointAt(best)
}

/** Rib i (0..11), side s (+1 left / -1 right) → list of points from spine to front end. */
export function ribPoints(i, s) {
  const widths = [0.062, 0.088, 0.108, 0.122, 0.132, 0.138, 0.14, 0.138, 0.133, 0.126, 0.112, 0.098]
  const depths = [0.058, 0.07, 0.077, 0.08, 0.082, 0.083, 0.083, 0.082, 0.08, 0.078, 0.07, 0.062]
  const ends = [2.75, 2.75, 2.72, 2.7, 2.65, 2.6, 2.55, 2.35, 2.2, 2.05, 1.65, 1.35]
  const yb = 1.43 - i * 0.0205
  const sp = spineAt(yb)
  const a = widths[i]
  const b = depths[i]
  const zc = sp.z + b - 0.004
  const drop = 0.045 + i * 0.004
  const pts = []
  const n = 14
  for (let k = 0; k <= n; k++) {
    const th = 0.22 + (ends[i] - 0.22) * (k / n)
    pts.push(V(s * a * Math.sin(th), yb + 0.008 - drop * Math.pow(th / Math.PI, 1.3), zc - b * Math.cos(th)))
  }
  return pts
}

export const SHOULDER = [0.178, 1.385, 0]
export const ELBOW = [0.24, 1.122, -0.012]
export const WRIST = [0.285, 0.888, 0.012]
export const HIP = [0.083, 0.915, 0.0]
export const KNEE = [0.1, 0.505, 0.003]
export const ANKLE = [0.1, 0.075, -0.012]

/** Multiply x by side. */
export const sx = (p, s) => [p[0] * s, p[1], p[2]]
export const sides = [1, -1]
