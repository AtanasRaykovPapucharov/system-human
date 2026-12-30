// Teaching models for radiation detectors: gas-filled detector regions,
// GM dead time, scintillation/semiconductor spectra, TLD glow curve, film, calorimetry.
import { t } from 'src/data/helpers'

/** Operating regions of a gas-filled detector (pulse height vs voltage). */
export const REGIONS = [
  { id: 'recomb', from: 0, to: 120, color: '#8a6f6f', name: t('Рекомбинация', 'Recombination'), text: t('Полето е слабо и част от йоните се рекомбинират, преди да стигнат електродите. Сигналът е по-малък от истинския.', 'The field is weak and some ions recombine before reaching the electrodes, so the signal is too small.') },
  { id: 'ion', from: 120, to: 400, color: '#46d4c0', name: t('Йонизационна камера', 'Ionisation chamber'), text: t('Насищане: събират се всички първични йони, без усилване. Сигналът не зависи от напрежението и е пропорционален на дозата – затова дозиметрите работят тук.', 'Saturation: every primary ion is collected with no gain; the signal does not depend on voltage and is proportional to dose – this is where dosimeters work.') },
  { id: 'prop', from: 400, to: 750, color: '#5ec8ff', name: t('Пропорционална област', 'Proportional region'), text: t('Близо до тънкия анод електроните ускоряват достатъчно, за да йонизират отново. Получава се лавина на Таунсенд. Импулсът е усилен, но остава пропорционален на първичната йонизация – α и β се различават.', 'Near the thin anode electrons gain enough energy to ionise again – a Townsend avalanche. The pulse is amplified but still proportional to the primary ionisation, so α and β can be told apart.') },
  { id: 'limited', from: 750, to: 950, color: '#b48cff', name: t('Ограничена пропорционалност', 'Limited proportionality'), text: t('Пространственият заряд от бавните положителни йони отслабва полето. Пропорционалността постепенно се губи.', 'Space charge from slow positive ions weakens the field and proportionality is gradually lost.') },
  { id: 'gm', from: 950, to: 1350, color: '#ffd166', name: t('Гайгер–Мюлер', 'Geiger–Müller'), text: t('Една йонна двойка стига: фотоните от лавината разпространяват разряда по целия анод. Всеки импулс е еднакъв и не носи информация за енергията. Гасящият газ спира разряда.', 'One ion pair is enough: photons from the avalanche spread the discharge along the whole anode. Every pulse is identical, with no energy information; a quench gas stops the discharge.') },
  { id: 'discharge', from: 1350, to: 1600, color: '#ff6b7a', name: t('Непрекъснат разряд', 'Continuous discharge'), text: t('Газът се пробива и тече ток дори без лъчение. Детекторът се поврежда – не се работи тук.', 'The gas breaks down and current flows even without radiation; the detector is damaged – never operate here.') }
]
export const regionAt = (v) => REGIONS.find((r) => v >= r.from && v < r.to) || REGIONS[REGIONS.length - 1]

/** Primary ion pairs: α (5 MeV, stops in gas) vs β (crosses the gas, ~100 pairs). */
export const PRIMARY = { alpha: 1.5e5, beta: 1e2 }

/** Collected charge (number of electrons) vs voltage for n0 primary pairs. */
export function collected(v, n0) {
  const GM = 1e10
  if (v < 120) return n0 * (1 - Math.exp(-v / 30))
  if (v < 400) return n0
  if (v < 750) return n0 * Math.exp((v - 400) * 0.0263) // gain up to ~10⁴
  if (v < 950) {
    const p = n0 * Math.exp(350 * 0.0263) * Math.exp((v - 750) * 0.0263)
    const f = (v - 750) / 200
    return Math.exp((1 - f) * Math.log(p) + f * Math.log(GM))
  }
  if (v < 1350) return GM * (1 + (v - 950) * 0.0004)
  return GM * 1.16 * Math.exp((v - 1350) * 0.02)
}

/** Non-paralysable dead time: measured m = n/(1 + nτ); true n = m/(1 − mτ). */
export const measuredRate = (n, tau) => n / (1 + n * tau)
export const trueRate = (m, tau) => m / (1 - m * tau)
export const GM_TAU = 100e-6

/**
 * Cs-137 (662 keV) pulse-height spectrum for a detector with relative FWHM resolution.
 * Returns counts in 512 channels over 0–800 keV.
 */
export function spectrum(res, { photopeak = 1, compton = 1 } = {}) {
  const N = 512
  const E = (i) => (i / N) * 800
  const out = new Float32Array(N)
  const E0 = 662
  const mc2 = 511
  const edge = E0 * (1 - 1 / (1 + (2 * E0) / mc2)) // ≈ 478 keV
  const back = E0 - edge // ≈ 184 keV backscatter peak
  const ch = 800 / N
  // resolution broadening combined with the channel width (keeps narrow peaks visible)
  const sigma = (e) => Math.sqrt(((Math.max(res, 0.001) * e) / 2.355) ** 2 + (ch / 2) ** 2)
  // photopeak area is conserved: a better resolution gives a taller, narrower peak
  const amp = (100 * ((0.07 * E0) / 2.355)) / sigma(E0)
  for (let i = 0; i < N; i++) {
    const e = E(i)
    let c = 0
    // photopeak
    c += photopeak * amp * Math.exp(-((e - E0) ** 2) / (2 * sigma(E0) ** 2))
    // Compton continuum (flat-ish, smeared edge)
    const s = sigma(edge)
    c += compton * 12 * (1 + 0.3 * (e / edge)) * 0.5 * (1 - erf((e - edge) / (Math.SQRT2 * s))) * (e > 15 ? 1 : 0)
    // backscatter peak
    c += compton * 6 * Math.exp(-((e - back) ** 2) / (2 * sigma(back) ** 2 + 60))
    // Ba-137m K X-rays (32 keV)
    c += photopeak * 20 * Math.exp(-((e - 32) ** 2) / (2 * sigma(32) ** 2 + 4))
    out[i] = c
  }
  return { counts: out, edge, back }
}
function erf(x) {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const tt = 1 / (1 + 0.3275911 * a)
  const y = 1 - ((((1.061405429 * tt - 1.453152027) * tt + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) * tt * Math.exp(-a * a)
  return s * y
}

/** TLD-100 glow curve: intensity vs temperature (°C); peak 5 (~210 °C) is the dosimetric peak. */
export function glowCurve(dose, T) {
  const peaks = [
    [80, 0.06, 18],
    [130, 0.12, 18],
    [170, 0.18, 16],
    [195, 0.35, 15],
    [215, 1.0, 16],
    [290, 0.05, 25]
  ]
  return peaks.reduce((s, [p, a, w]) => s + dose * a * Math.exp(-((T - p) ** 2) / (2 * w * w)), 0)
}

/** Radiochromic film: net optical density vs dose (Gy), saturating. */
export const netOD = (dose) => 0.6 * (1 - Math.exp(-dose / 6)) + 0.03 * dose * Math.exp(-dose / 20)

/** Water calorimetry: ΔT = D / c, c = 4186 J/(kg·K). */
export const deltaT = (doseGy) => doseGy / 4186

export const RESOLUTION = { nai: 0.07, plastic: 0.25, hpge: 0.002, diode: 0.02, diamond: 0.03, epd: 0.15 }
