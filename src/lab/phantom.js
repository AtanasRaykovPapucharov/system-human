// Water-phantom dosimetry model (teaching calibration, SSD = 100 cm):
//  • photon PDDs fitted to typical PDD(10) and PDD(20) for a 10×10 cm field,
//  • electron PDDs from R50 (E0 = 2.33·R50) with surface dose and bremsstrahlung tail,
//  • off-axis profiles with divergence, penumbra and horns,
//  • slab phantoms with heterogeneities (radiological depth),
//  • IAEA TRS-398 reference dosimetry: D_w,Q = M_Q·N_D,w,Q0·k_Q,Q0.
import { t } from 'src/data/helpers'
import { materialById } from 'src/data/dosimetry'

export const SSD = 100

export const PHOTONS = [
  { id: 'x6', kind: 'photon', name: '6 MV', dmax: 1.5, pdd10: 66.5, pdd20: 38.5, s0: 0.16 },
  { id: 'x10', kind: 'photon', name: '10 MV', dmax: 2.3, pdd10: 73.0, pdd20: 46.0, s0: 0.12 },
  { id: 'x18', kind: 'photon', name: '18 MV', dmax: 3.2, pdd10: 79.0, pdd20: 53.0, s0: 0.1 }
]
export const ELECTRONS = [
  { id: 'e6', kind: 'electron', name: '6 MeV', E: 6, s0: 0.76, tail: 0.008 },
  { id: 'e9', kind: 'electron', name: '9 MeV', E: 9, s0: 0.8, tail: 0.015 },
  { id: 'e12', kind: 'electron', name: '12 MeV', E: 12, s0: 0.85, tail: 0.025 },
  { id: 'e16', kind: 'electron', name: '16 MeV', E: 16, s0: 0.9, tail: 0.04 }
]
export const BEAMS = [...PHOTONS, ...ELECTRONS]
export const beamById = Object.fromEntries(BEAMS.map((b) => [b.id, b]))

// solve μ(d) = μ0 + μ1·d so that the PDD hits the target values at 10 and 20 cm
function fitPhoton(b) {
  const isq = (d) => ((SSD + b.dmax) / (SSD + d)) ** 2
  const a1 = Math.log(isq(10) / (b.pdd10 / 100))
  const a2 = Math.log(isq(20) / (b.pdd20 / 100))
  const c1 = [10 - b.dmax, (100 - b.dmax ** 2) / 2]
  const c2 = [20 - b.dmax, (400 - b.dmax ** 2) / 2]
  const det = c1[0] * c2[1] - c1[1] * c2[0]
  const mu0 = (a1 * c2[1] - c1[1] * a2) / det
  const mu1 = (c1[0] * a2 - a1 * c2[0]) / det
  return { mu0, mu1 }
}
PHOTONS.forEach((b) => Object.assign(b, fitPhoton(b)))

/** Electron beam parameters from the nominal energy (R50 from E0 = 2.33·R50). */
export function electronParams(b) {
  const E0 = b.E * 0.94 // mean energy at the surface is a little below nominal
  const R50 = E0 / 2.33
  const dmax = Math.min(0.55 * R50, 0.2 + 0.16 * b.E)
  const w = 0.1 + 0.022 * b.E // fall-off width
  return { E0, R50, dmax, w }
}

/** Central-axis percentage depth dose (normalised to 100 % at its maximum). */
export function pdd(beam, d, fs = 10) {
  return rawDepth(beam, d, fs) / rawMax(beam, fs)
}
const maxCache = new Map()
function rawMax(beam, fs) {
  const k = beam.id + fs
  if (!maxCache.has(k)) {
    let m = 0
    for (let d = 0; d <= 8; d += 0.02) m = Math.max(m, rawDepth(beam, d, fs))
    maxCache.set(k, m / 100)
  }
  return maxCache.get(k)
}
function rawDepth(beam, d, fs = 10) {
  if (d < 0) return 0
  if (beam.kind === 'photon') {
    // bigger fields → more scatter → slower fall-off and more surface dose
    const fsF = 1 - 0.07 * Math.log(fs / 10)
    const s0 = Math.min(0.5, beam.s0 + 0.008 * (fs - 10))
    const build = 1 - (1 - s0) * Math.exp((-3.2 * d) / beam.dmax)
    const dd = Math.max(0, d - beam.dmax)
    const att = Math.exp(-fsF * (beam.mu0 * dd + (beam.mu1 / 2) * (Math.max(d, beam.dmax) ** 2 - beam.dmax ** 2)))
    const isq = ((SSD + beam.dmax) / (SSD + d)) ** 2
    return build * att * isq
  }
  const { R50, dmax, w } = electronParams(beam)
  const tail = beam.tail
  if (d < dmax) return beam.s0 + (1 - beam.s0) * Math.pow(Math.sin(((Math.PI / 2) * d) / dmax), 0.8)
  // logistic fall-off that passes exactly 50 % at R50
  const c = R50 - w * Math.log((1 - tail) / (0.5 - tail) - 1)
  const fall = tail + (1 - tail) / (1 + Math.exp((d - c) / w))
  const plateau = tail + (1 - tail) / (1 + Math.exp((dmax - c) / w))
  return fall / plateau
}

/** Off-axis ratio at depth d for a square field fs (cm) at the surface. */
export function profile(beam, x, d, fs = 10) {
  const w = (fs / 2) * ((SSD + d) / SSD)
  const sigma = beam.kind === 'photon' ? 0.28 + 0.012 * d + (beam.id === 'x18' ? 0.06 : 0) : 0.35 + 0.12 * d
  const edge = 0.5 * (1 + erf((w - Math.abs(x)) / (Math.SQRT2 * sigma)))
  const horn = beam.kind === 'photon' ? Math.max(-0.02, 0.045 * (1 - d / 14)) : 0
  const inner = Math.min(1, Math.abs(x) / w)
  const tail = 0.025 * Math.exp(-Math.max(0, Math.abs(x) - w) / 4)
  return 100 * (edge * (1 + horn * inner * inner) + tail * (1 - edge))
}
function erf(x) {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const tt = 1 / (1 + 0.3275911 * a)
  return s * (1 - ((((1.061405429 * tt - 1.453152027) * tt + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) * tt * Math.exp(-a * a))
}

/** Analysis of a PDD: dmax, PDD10, PDD20, TPR20,10 (photons) or R50, Rp, E0, zref (electrons). */
export function analysePdd(beam, fs = 10) {
  let dm = 0
  let best = 0
  for (let d = 0; d <= 10; d += 0.01) {
    const v = pdd(beam, d, fs)
    if (v > best) {
      best = v
      dm = d
    }
  }
  if (beam.kind === 'photon') {
    const p10 = pdd(beam, 10, fs)
    const p20 = pdd(beam, 20, fs)
    return { dmax: dm, pdd10: p10, pdd20: p20, tpr: 1.2661 * (p20 / p10) - 0.0595 }
  }
  // R50 and practical range (tangent at the steepest point)
  let r50 = 0
  for (let d = dm; d < 15; d += 0.005)
    if (pdd(beam, d, fs) <= 50) {
      r50 = d
      break
    }
  let steep = 0
  let sd = dm
  for (let d = dm; d < 15; d += 0.01) {
    const g = pdd(beam, d, fs) - pdd(beam, d + 0.01, fs)
    if (g > steep) {
      steep = g
      sd = d
    }
  }
  const slope = steep / 0.01
  const tailV = beam.tail * 100
  const rp = sd + (pdd(beam, sd, fs) - tailV) / slope
  return { dmax: dm, r50, rp, e0: 2.33 * r50, zref: 0.6 * r50 - 0.1 }
}

/** Field width at 50 % and 80/20 penumbra of a profile. */
export function analyseProfile(beam, d, fs = 10) {
  const c = profile(beam, 0, d, fs)
  const find = (lvl) => {
    for (let x = 0; x < 30; x += 0.005) if (profile(beam, x, d, fs) <= (lvl * c) / 100) return x
    return 30
  }
  const x50 = find(50)
  const x80 = find(80)
  const x20 = find(20)
  // flatness within 80 % of the field
  let mn = Infinity
  let mx = 0
  for (let x = -0.8 * x50; x <= 0.8 * x50; x += 0.05) {
    const v = profile(beam, x, d, fs)
    mn = Math.min(mn, v)
    mx = Math.max(mx, v)
  }
  return { width: 2 * x50, penumbra: x20 - x80, flatness: (100 * (mx - mn)) / (mx + mn) }
}

// ── slab phantoms with heterogeneities ─────────────────────
/** layers: [{ material, thick }] from the surface; returns the dose at depth d (cm, geometric). */
export function slabDose(beam, layers, d, fs = 10) {
  let rad = 0
  let z = 0
  let mat = 'water'
  for (const l of layers) {
    const m = materialById[l.material]
    const take = Math.min(Math.max(0, d - z), l.thick)
    rad += take * m.rhoE
    if (d >= z && d < z + l.thick) mat = l.material
    z += l.thick
  }
  if (d >= z) rad += d - z
  let v = pdd(beam, rad, fs) * (((SSD + rad) / (SSD + d)) ** 2)
  // loss of electronic equilibrium inside low-density material at high energy / small fields
  if (mat === 'lung' && beam.kind === 'photon') {
    const e = beam.id === 'x18' ? 0.12 : beam.id === 'x10' ? 0.07 : 0.035
    v *= 1 - e * (10 / Math.max(fs, 4)) * 0.6
  }
  return v
}

// ── TRS-398 reference dosimetry ────────────────────────────
export const T0 = 20
export const P0 = 101.325
export const kTP = (T, P) => ((273.2 + T) / (273.2 + T0)) * (P0 / P)
/** Approximate k_Q for a Farmer-type chamber vs TPR20,10 (Co-60 = 1). */
export function kQ(tpr) {
  const tab = [
    [0.57, 1.0],
    [0.62, 0.997],
    [0.67, 0.992],
    [0.7, 0.988],
    [0.74, 0.983],
    [0.78, 0.974],
    [0.8, 0.968]
  ]
  if (tpr <= tab[0][0]) return 1
  for (let i = 1; i < tab.length; i++) {
    if (tpr <= tab[i][0]) {
      const [x0, y0] = tab[i - 1]
      const [x1, y1] = tab[i]
      return y0 + ((y1 - y0) * (tpr - x0)) / (x1 - x0)
    }
  }
  return tab[tab.length - 1][1]
}
/** D_w at z_ref (10 cm) in Gy for a corrected reading M (nC). */
export const doseToWater = ({ Mraw, T, P, ND, kq, kpol = 1, ks = 1 }) => Mraw * kTP(T, P) * kpol * ks * ND * kq

export const PHANTOM_NOTES = {
  tpr: t('TPR20,10 = 1,2661·PDD20,10 − 0,0595 (TRS-398) – показател за качеството на фотонния сноп, почти независим от замърсяването с електрони.', 'TPR20,10 = 1.2661·PDD20,10 − 0.0595 (TRS-398) – the photon beam-quality index, almost free of electron contamination.'),
  r50: t('За електрони качеството се дава с R50 (дълбочината на 50 % доза). Средната енергия на повърхността е E0 ≈ 2,33·R50, а референтната дълбочина z_ref = 0,6·R50 − 0,1 cm.', 'For electrons, quality is given by R50 (depth of 50 % dose); the mean surface energy is E0 ≈ 2.33·R50 and the reference depth z_ref = 0.6·R50 − 0.1 cm.')
}
