// Kerma vs absorbed dose in water for a broad photon beam (teaching model).
// Collision kerma falls exponentially with depth: Kcol(z) = K0·e^(−μz).
// Each interaction sets an electron in motion that deposits its energy uniformly
// over a forward range R, so the dose lags behind the kerma:
//   z < R:  D(z) = K0·(1 − e^(−μz)) / (μR)                (build-up, D < K)
//   z ≥ R:  D(z) = K0·e^(−μz)·(e^(μR) − 1) / (μR) = β·Kcol (transient CPE, β > 1)
// The dose maximum (dmax) is at z = R, where charged-particle equilibrium is first reached.
import { t } from 'src/data/helpers'

export const BEAMS = [
  { id: 'co60', name: 'Co-60 (1,25 MeV)', mu: 0.063, R: 0.5, note: t('dmax ≈ 0,5 cm', 'dmax ≈ 0.5 cm') },
  { id: 'mv6', name: '6 MV', mu: 0.049, R: 1.5, note: t('dmax ≈ 1,5 cm', 'dmax ≈ 1.5 cm') },
  { id: 'mv18', name: '18 MV', mu: 0.033, R: 3.3, note: t('dmax ≈ 3,3 cm', 'dmax ≈ 3.3 cm') }
]
export const MAX_DEPTH = 10 // cm shown

export const kerma = (beam, z) => 100 * Math.exp(-beam.mu * z)
export function dose(beam, z) {
  const { mu, R } = beam
  if (z <= 0) return 0
  if (z < R) return (100 * (1 - Math.exp(-mu * z))) / (mu * R)
  return (100 * Math.exp(-mu * z) * (Math.exp(mu * R) - 1)) / (mu * R)
}
/** β = D/Kcol beyond dmax (transient charged-particle equilibrium). */
export const beta = (beam) => (Math.exp(beam.mu * beam.R) - 1) / (beam.mu * beam.R)
export const dmax = (beam) => beam.R

/**
 * Monte Carlo of N photons: returns kerma and dose histograms (bins over 0..MAX_DEPTH)
 * plus a few sample tracks for drawing.
 */
export function simulate(beam, n, bins = 40, rnd = Math.random) {
  const K = new Float64Array(bins)
  const D = new Float64Array(bins)
  const w = MAX_DEPTH / bins
  const tracks = []
  for (let i = 0; i < n; i++) {
    const z = -Math.log(Math.max(1e-12, rnd())) / beam.mu
    if (z >= MAX_DEPTH) continue
    K[Math.floor(z / w)] += 1
    // deposit uniformly over [z, z + R] (in small steps)
    const steps = 12
    for (let s = 0; s < steps; s++) {
      const zz = z + ((s + 0.5) / steps) * beam.R
      if (zz < MAX_DEPTH) D[Math.floor(zz / w)] += 1 / steps
    }
    if (tracks.length < 30) tracks.push(z)
  }
  return { K, D, w, tracks }
}
