// Parallel-beam CT simulator: analytic abdominal phantom (HU), projections with
// quantum noise, simple back projection and filtered back projection
// (Shepp–Logan filter). 128×128 image over a 40 cm field of view.
import { t } from 'src/data/helpers'

export const N = 128
export const FOV = 40 // cm
export const PX = FOV / N // cm per pixel
export const MU_WATER = 0.19 // 1/cm at ~70 keV effective energy
export const NDET = N

export const TISSUES = {
  air: { name: t('Въздух / газ', 'Air / gas'), hu: -1000 },
  fat: { name: t('Мастна тъкан', 'Fat'), hu: -100 },
  soft: { name: t('Мускул', 'Muscle'), hu: 40 },
  liver: { name: t('Черен дроб', 'Liver'), hu: 60 },
  spleen: { name: t('Далак', 'Spleen'), hu: 50 },
  kidney: { name: t('Бъбрек', 'Kidney'), hu: 32 },
  blood: { name: t('Аорта (кръв)', 'Aorta (blood)'), hu: 45 },
  bone: { name: t('Кост (прешлен)', 'Bone (vertebra)'), hu: 700 },
  csf: { name: t('Гръбначен канал', 'Spinal canal'), hu: 10 },
  lesion: { name: t('Лезия (киста)', 'Lesion (cyst)'), hu: 22 }
}

/** Ellipses painted in order: [tissue, cx, cy, a, b] (cm, y = anterior). */
const SHAPES = [
  ['fat', 0, 0, 17, 12.5],
  ['soft', 0, 0, 15.6, 11.2],
  ['liver', -6.5, 1.5, 7.2, 6.4],
  ['spleen', 9, -0.5, 3.2, 4.2],
  ['kidney', -5.5, -5.6, 2.1, 2.7],
  ['kidney', 5.6, -5.6, 2.1, 2.7],
  ['fat', 0, 4.8, 4.2, 2.4],
  ['air', 2.6, 5.2, 1.3, 1.1],
  ['air', -1.2, 6.8, 0.9, 0.8],
  ['blood', 1.6, -3.6, 1.2, 1.2],
  ['bone', 0, -7.4, 2.2, 2.0],
  ['csf', 0, -9.2, 0.8, 0.8],
  ['bone', 0, -10.4, 0.9, 0.7]
]

/** Possible lesion centres inside the liver (cm). */
export const LESION_SPOTS = [
  [-8.5, 3.5],
  [-5, -1.5],
  [-9.5, -0.5],
  [-4, 4.2],
  [-7, 0.8]
]
export const LESION_R = 1.1

export function makePhantom(lesion = null) {
  const hu = new Float32Array(N * N).fill(-1000)
  const label = new Array(N * N).fill('air')
  const shapes = lesion ? [...SHAPES, ['lesion', lesion[0], lesion[1], LESION_R, LESION_R]] : SHAPES
  for (let j = 0; j < N; j++) {
    const y = (N / 2 - j - 0.5) * PX
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5 - N / 2) * PX
      for (const [tis, cx, cy, a, b] of shapes) {
        const dx = (x - cx) / a
        const dy = (y - cy) / b
        if (dx * dx + dy * dy <= 1) {
          hu[j * N + i] = TISSUES[tis].hu
          label[j * N + i] = tis
        }
      }
    }
  }
  const mu = new Float32Array(N * N)
  for (let k = 0; k < mu.length; k++) mu[k] = MU_WATER * (1 + hu[k] / 1000)
  return { hu, mu, label }
}

function sample(mu, x, y) {
  // x, y in pixel coordinates (continuous)
  const i = Math.floor(x)
  const j = Math.floor(y)
  if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 0
  const fx = x - i
  const fy = y - j
  const k = j * N + i
  return mu[k] * (1 - fx) * (1 - fy) + mu[k + 1] * fx * (1 - fy) + mu[k + N] * (1 - fx) * fy + mu[k + N + 1] * fx * fy
}

/** Gaussian random (Box–Muller). */
function gauss(rnd) {
  const u = Math.max(1e-9, rnd())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd())
}

/**
 * One projection at angle th (rad): line integrals of μ (dimensionless), with noise.
 * Ray direction (−sinθ, cosθ); detector coordinate s along (cosθ, sinθ).
 */
export function project(mu, th, { mAs = 200, rnd = Math.random } = {}) {
  const p = new Float32Array(NDET)
  const c = Math.cos(th)
  const s = Math.sin(th)
  const I0 = mAs * 2.2e3 // photons per detector element (teaching scale)
  for (let d = 0; d < NDET; d++) {
    const tt = d + 0.5 - NDET / 2 // in pixels
    let sum = 0
    for (let u = -N / 2; u < N / 2; u++) {
      const x = tt * c - u * s + N / 2 - 0.5
      const y = -(tt * s + u * c) + N / 2 - 0.5
      sum += sample(mu, x, y)
    }
    const line = sum * PX
    // quantum noise in the log domain: σ ≈ 1/√(I0·e^(−line))
    const counts = I0 * Math.exp(-line)
    p[d] = line + (counts > 0 ? gauss(rnd) / Math.sqrt(Math.max(1, counts)) : 0)
  }
  return p
}

/** Shepp–Logan filter kernel (spatial domain, length 2·NDET−1): ramp with mild smoothing. */
const KERNEL = (() => {
  const L = NDET
  const h = new Float32Array(2 * L - 1)
  for (let n = -(L - 1); n <= L - 1; n++) h[n + L - 1] = -2 / (Math.PI * Math.PI * PX * PX * (4 * n * n - 1))
  return h
})()

export function filter(p) {
  const L = NDET
  const q = new Float32Array(L)
  for (let n = 0; n < L; n++) {
    let acc = 0
    for (let m = 0; m < L; m++) acc += p[m] * KERNEL[n - m + L - 1]
    q[n] = acc * PX
  }
  return q
}

/** Adds one (filtered or plain) projection into an accumulator image. */
export function backproject(acc, q, th) {
  const c = Math.cos(th)
  const s = Math.sin(th)
  for (let j = 0; j < N; j++) {
    const y = N / 2 - j - 0.5
    for (let i = 0; i < N; i++) {
      const x = i + 0.5 - N / 2
      const tt = x * c + y * s + NDET / 2 - 0.5
      const d = Math.floor(tt)
      if (d < 0 || d >= NDET - 1) continue
      const f = tt - d
      acc[j * N + i] += q[d] * (1 - f) + q[d + 1] * f
    }
  }
}

/** Finished reconstruction in HU from an FBP accumulator after K projections over 180°. */
export function toHU(acc, K) {
  const out = new Float32Array(N * N)
  const k = Math.PI / K
  for (let i = 0; i < out.length; i++) out[i] = (1000 * (acc[i] * k - MU_WATER)) / MU_WATER
  return out
}

/** CTDIvol (mGy) and effective dose (mSv) estimate for an abdominal scan, 120 kVp, 40 cm. */
export function ctDose(mAs) {
  const ctdi = 0.06 * mAs
  return { ctdi, dlp: ctdi * 40, e: ctdi * 40 * 0.015 }
}

export const WINDOWS = [
  { id: 'soft', name: t('Меки тъкани', 'Soft tissue'), w: 400, l: 40 },
  { id: 'liver', name: t('Черен дроб', 'Liver'), w: 150, l: 60 },
  { id: 'lung', name: t('Бял дроб', 'Lung'), w: 1500, l: -600 },
  { id: 'bone', name: t('Кост', 'Bone'), w: 2000, l: 500 }
]
