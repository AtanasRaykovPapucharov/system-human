// 2D PET simulator: ¹⁸F-FDG activity phantom, annihilation into two 511 keV photons,
// coincidence detection on a ring, attenuation in the body (μ = 0.096 /cm in water),
// random coincidences, sinogram binning and FBP (shared with the CT lab).
import { N, PX, filter, backproject } from './ct'

export const RING_R = 40 // cm (detector ring radius)
export const NDET_RING = 64 // detector blocks shown in 3D
export const K = 90 // sinogram angles over 180°
export const MU_511 = 0.096 // 1/cm, water at 511 keV
export const HALF_LIFE_F18 = 109.8 // min
const BODY = { a: 17, b: 12 }

/** Activity regions [cx, cy, a, b, uptake] (relative concentration). */
const REGIONS = [
  [0, 0, 17, 12, 1], // body background
  [-6.5, 1.5, 7, 6.2, 2.2], // liver
  [5, 3.5, 3.2, 3, 4.5], // myocardium (ring approximated below)
  [5, 3.5, 2, 1.8, 1.2], // blood pool inside the heart
  [-5.5, -5.6, 2, 2.6, 3], // kidneys
  [5.6, -5.6, 2, 2.6, 3],
  [0, -7.4, 2.2, 2, 0.6] // vertebra
]
export const LESION_SITES = [
  [-8, 3, 'liver'],
  [9.5, 1, 'lung'],
  [-3, -2, 'node'],
  [11, -4, 'lung'],
  [-11, -2, 'liver']
]
export const LESION_UPTAKE = 9
export const LESION_R = 1.1

export function activityAt(x, y, lesion) {
  let v = 0
  for (const [cx, cy, a, b, u] of REGIONS) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) v = u
  if (lesion && (x - lesion[0]) ** 2 + (y - lesion[1]) ** 2 <= LESION_R ** 2) v = LESION_UPTAKE
  return v
}

/** Length of the chord of a line (point p, unit dir u) through the body ellipse. */
export function chordInBody(px, py, ux, uy) {
  const { a, b } = BODY
  const A = (ux * ux) / (a * a) + (uy * uy) / (b * b)
  const B = 2 * ((px * ux) / (a * a) + (py * uy) / (b * b))
  const C = (px * px) / (a * a) + (py * py) / (b * b) - 1
  const disc = B * B - 4 * A * C
  return disc > 0 ? Math.sqrt(disc) / A : 0
}

/** Intersections of a line with the detector ring → two angles. */
function ringHits(px, py, ux, uy) {
  const B = 2 * (px * ux + py * uy)
  const C = px * px + py * py - RING_R * RING_R
  const s = Math.sqrt(B * B - 4 * C)
  const t1 = (-B + s) / 2
  const t2 = (-B - s) / 2
  return [Math.atan2(py + t1 * uy, px + t1 * ux), Math.atan2(py + t2 * uy, px + t2 * ux)]
}

export function createPet(lesion, rnd = Math.random) {
  const sino = new Float32Array(K * N)
  const counts = { trues: 0, randoms: 0, attenuated: 0 }
  // cumulative distribution of activity over a fine grid → fast sampling
  const G = 160
  const cell = (2 * BODY.a) / G
  const cdf = new Float64Array(G * G)
  let total = 0
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      total += activityAt(-BODY.a + (i + 0.5) * cell, -BODY.a + (j + 0.5) * cell, lesion)
      cdf[j * G + i] = total
    }
  }

  /** Simulates one emitted pair; returns a detected LOR or null. */
  function emit(randomFraction = 0.03) {
    let x
    let y
    if (rnd() < randomFraction) {
      // random coincidence: two unrelated singles anywhere on the ring
      const a1 = rnd() * Math.PI * 2
      const a2 = rnd() * Math.PI * 2
      counts.randoms++
      const lor = { a1, a2, random: true }
      bin(lor)
      return lor
    }
    const r = rnd() * total
    let lo = 0
    let hi = cdf.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cdf[mid] < r) lo = mid + 1
      else hi = mid
    }
    x = -BODY.a + ((lo % G) + rnd()) * cell
    y = -BODY.a + (Math.floor(lo / G) + rnd()) * cell
    const th = rnd() * Math.PI
    const ux = Math.cos(th)
    const uy = Math.sin(th)
    // both photons must escape the body: P = e^(−μ·L), L = full chord through the body
    const L = chordInBody(x, y, ux, uy)
    if (rnd() > Math.exp(-MU_511 * L)) {
      counts.attenuated++
      return null
    }
    const [a1, a2] = ringHits(x, y, ux, uy)
    counts.trues++
    const lor = { a1, a2, x, y, random: false }
    bin(lor)
    return lor
  }

  function bin({ a1, a2 }) {
    const Ax = RING_R * Math.cos(a1)
    const Ay = RING_R * Math.sin(a1)
    const Bx = RING_R * Math.cos(a2)
    const By = RING_R * Math.sin(a2)
    let ux = Bx - Ax
    let uy = By - Ay
    const l = Math.hypot(ux, uy) || 1
    ux /= l
    uy /= l
    // CT convention: rays along (−sinθ, cosθ); detector axis (cosθ, sinθ)
    let th = Math.atan2(-ux, uy)
    if (th < 0) th += Math.PI
    if (th >= Math.PI) th -= Math.PI
    const s = Ax * Math.cos(th) + Ay * Math.sin(th)
    const k = Math.min(K - 1, Math.floor((th / Math.PI) * K))
    const d = Math.floor(s / PX + N / 2)
    if (d >= 0 && d < N) sino[k * N + d]++
  }

  /** FBP of the sinogram; ac = divide by the attenuation factor of each bin. */
  function reconstruct(ac = true) {
    const acc = new Float32Array(N * N)
    for (let k = 0; k < K; k++) {
      const th = (k + 0.5) * (Math.PI / K)
      const p = new Float32Array(N)
      for (let d = 0; d < N; d++) {
        let v = sino[k * N + d]
        if (ac) {
          const s = (d + 0.5 - N / 2) * PX
          const L = chordInBody(s * Math.cos(th), s * Math.sin(th), -Math.sin(th), Math.cos(th))
          v *= Math.exp(MU_511 * L)
        }
        p[d] = v
      }
      // Gaussian smoothing along the detector (σ ≈ 1.2 bins) – the usual PET post-filter
      const q = new Float32Array(N)
      const w = [0.054, 0.244, 0.403, 0.244, 0.054]
      for (let d = 0; d < N; d++) {
        let a = 0
        for (let o = -2; o <= 2; o++) a += (p[Math.min(N - 1, Math.max(0, d + o))] || 0) * w[o + 2]
        q[d] = a
      }
      backproject(acc, filter(q), th)
    }
    return acc
  }

  return { emit, reconstruct, sino, counts }
}

/** Remaining activity after t minutes. */
export const decay = (a0, minutes, half = HALF_LIFE_F18) => a0 * Math.pow(0.5, minutes / half)

/** SUV = tissue concentration (kBq/mL) / (injected activity (kBq) / body weight (g)). */
export const suv = (cKbqMl, injectedMBq, weightKg) => cKbqMl / ((injectedMBq * 1000) / (weightKg * 1000))
