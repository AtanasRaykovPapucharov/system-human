// Simplified mammography physics for the lab: effective beam energy, attenuation
// of breast tissue (photoelectric-dominated, ∝ E^-2.8), mean glandular dose
// MGD = K·DgN, quantum noise and contrast-to-noise ratio of a 1 cm mass.
// Typical values: 24–32 kV, MGD ≈ 1–2.5 mGy per view (teaching calibration).
import { t } from 'src/data/helpers'

export const TARGETS = [
  { id: 'MoMo', name: 'Mo/Mo', k: 0.33, off: 8, out: 1 },
  { id: 'MoRh', name: 'Mo/Rh', k: 0.33, off: 9, out: 0.85 },
  { id: 'WRh', name: 'W/Rh', k: 0.35, off: 10, out: 0.6 }
]
export const DENSITY = [
  { id: 'fatty', g: 0.15, name: t('Мастна (ACR a)', 'Fatty (ACR a)') },
  { id: 'mixed', g: 0.5, name: t('Смесена (ACR b–c)', 'Mixed (ACR b–c)') },
  { id: 'dense', g: 0.85, name: t('Плътна (ACR d)', 'Dense (ACR d)') }
]
export const NATURAL_THICKNESS = 7 // cm, uncompressed
export const MGD_LIMIT = 2.5 // mGy – acceptable level for a standard breast (EU guidelines order of magnitude)
export const ROSE = 5

export const effEnergy = (kVp, target) => target.k * kVp + target.off
export const muTissue = (E, g) => (0.62 + 0.36 * g) * Math.pow(17.5 / E, 2.8)
export const muMass = (E) => 0.08 * Math.pow(17.5 / E, 3) // extra attenuation of a carcinoma vs gland
export const muCalc = (E) => 25 * Math.pow(17.5 / E, 3.2) // calcium – strong photoelectric absorption

/** Full exposure model. */
export function expose({ kVp, mAs, thickness, target, g }) {
  const E = effEnergy(kVp, target)
  const mu = muTissue(E, g)
  const T = Math.exp(-mu * thickness)
  const K = 0.11 * mAs * (kVp / 28) ** 2 * target.out // entrance air kerma, mGy
  const DgN = 0.18 * Math.pow(E / 17.5, 1.3) * Math.pow(4.5 / thickness, 0.8) * (1.1 - 0.3 * g)
  const mgd = K * DgN
  const N = 4000 * K * T // detected quanta (arbitrary units)
  const spr = 0.06 * thickness // scatter-to-primary ratio behind the grid
  const cMass = (1 - Math.exp(-muMass(E))) / (1 + spr)
  const cCalc = (1 - Math.exp(-muCalc(E) * 0.005)) / (1 + spr)
  // dense tissue adds "anatomical noise" that masks lesions
  const masking = 1 + 1.2 * g * g
  const cnr = (cMass * Math.sqrt(N) * 3) / masking
  return { E, mu, T, K, DgN, mgd, N, spr, cMass, cCalc, cnr, masking }
}

/** Compression force estimate (N) for display. */
export const force = (thickness) => Math.max(0, Math.min(200, (NATURAL_THICKNESS - thickness) * 55))

export const BIRADS = [
  { q: t('Спикулирана маса с неправилни граници и плеоморфни микрокалцификати.', 'A spiculated mass with irregular margins and pleomorphic microcalcifications.'), a: 5 },
  { q: t('Гладко очертана овална маса, непроменена от 3 години (типичен фиброаденом).', 'A smooth oval mass, unchanged for 3 years (typical fibroadenoma).'), a: 2 },
  { q: t('Мамографията е без находка.', 'The mammogram shows nothing abnormal.'), a: 1 },
  { q: t('Ново гладко очертано образувание, вероятно доброкачествено. Контрол след 6 месеца.', 'A new well-circumscribed lesion, probably benign – follow-up in 6 months.'), a: 3 },
  { q: t('Находка, която не може да се оцени без допълнителни проекции или сравнение със стари снимки.', 'A finding that cannot be assessed without extra views or comparison with old films.'), a: 0 },
  { q: t('Група фини аморфни калцификати – подозрителни, препоръчва се биопсия.', 'A group of fine amorphous calcifications – suspicious, biopsy recommended.'), a: 4 },
  { q: t('Карцином, вече доказан с биопсия, преди започване на лечението.', 'A carcinoma already proven by biopsy, before treatment starts.'), a: 6 }
]
export const BIRADS_LABEL = [
  t('0 – непълна оценка', '0 – incomplete'),
  t('1 – негативна', '1 – negative'),
  t('2 – доброкачествена', '2 – benign'),
  t('3 – вероятно доброкачествена', '3 – probably benign'),
  t('4 – подозрителна', '4 – suspicious'),
  t('5 – силно подозрителна за малигненост', '5 – highly suggestive of malignancy'),
  t('6 – доказан карцином', '6 – proven malignancy')
]

// ── Synthetic craniocaudal (CC) image ────────────────────────
export const IMG_W = 180
export const IMG_H = 220

/** Smooth value noise on a lattice (multi-octave), seeded. */
function valueNoise(rnd, W, H, cell) {
  const gw = Math.ceil(W / cell) + 2
  const gh = Math.ceil(H / cell) + 2
  const lat = Float32Array.from({ length: gw * gh }, () => rnd())
  const out = new Float32Array(W * H)
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = i / cell
      const y = j / cell
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const fx = x - x0
      const fy = y - y0
      const sx = fx * fx * (3 - 2 * fx)
      const sy = fy * fy * (3 - 2 * fy)
      const a = lat[y0 * gw + x0]
      const b = lat[y0 * gw + x0 + 1]
      const c = lat[(y0 + 1) * gw + x0]
      const d = lat[(y0 + 1) * gw + x0 + 1]
      out[j * W + i] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
    }
  }
  return out
}

/** Random breast anatomy: glandular pattern, a spiculated mass and a microcalcification cluster. */
export function makeBreast(rnd = Math.random) {
  const W = IMG_W
  const H = IMG_H
  const a = 150
  const b = 100
  const mask = new Uint8Array(W * H)
  const r2 = new Float32Array(W * H)
  const gland = new Float32Array(W * H)
  const blobs = Array.from({ length: 46 }, () => {
    // glandular tissue concentrates behind the nipple and towards the upper-outer quadrant
    const x = 15 + Math.pow(rnd(), 0.8) * 110
    const y = H / 2 + (rnd() - 0.5) * 150 * (1 - x / 190)
    return { x, y, s: 6 + rnd() * 16, w: 0.4 + rnd() * 0.8 }
  })
  const strands = Array.from({ length: 22 }, () => ({ ang: (rnd() - 0.5) * 2.4, off: (rnd() - 0.5) * 60, w: 0.3 + rnd() * 0.4 }))
  // parenchymal texture: ridged multi-octave noise gives strand-like fibroglandular tissue
  const n1 = valueNoise(rnd, W, H, 22)
  const n2 = valueNoise(rnd, W, H, 9)
  const n3 = valueNoise(rnd, W, H, 4)
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i
      const rr = (i / a) ** 2 + ((j - H / 2) / b) ** 2
      r2[k] = rr
      if (rr > 1) continue
      mask[k] = 1
      let v = 0
      for (const bl of blobs) v += bl.w * Math.exp(-((i - bl.x) ** 2 + (j - bl.y) ** 2) / (2 * bl.s * bl.s))
      // Cooper's ligaments / ducts converging on the nipple
      for (const st of strands) {
        const dx = 150 - i
        const dy = H / 2 + st.off * (dx / 150) - j
        const along = Math.atan2(dy, dx) - st.ang * 0.3
        v += st.w * 0.35 * Math.exp(-(along * along) * 900) * (i / 150)
      }
      const ridge = 1 - Math.abs(2 * (0.55 * n1[k] + 0.3 * n2[k] + 0.15 * n3[k]) - 1)
      v = 0.45 * v + 0.9 * Math.pow(ridge, 2.2) * (0.4 + 0.6 * Math.min(1, v))
      // subcutaneous fat near the skin line
      v *= Math.min(1, (1 - rr) * 5)
      gland[k] = v
    }
  }
  let max = 0
  for (const v of gland) if (v > max) max = v
  for (let k = 0; k < gland.length; k++) gland[k] /= max || 1
  const pick = () => {
    for (;;) {
      const x = 35 + rnd() * 90
      const y = H / 2 + (rnd() - 0.5) * 110
      if ((x / a) ** 2 + ((y - H / 2) / b) ** 2 < 0.55) return { x, y }
    }
  }
  const mass = { ...pick(), r: 6 + rnd() * 2, spikes: Array.from({ length: 11 }, () => ({ a: rnd() * Math.PI * 2, l: 9 + rnd() * 9 })) }
  let calc
  do calc = pick()
  while (Math.hypot(calc.x - mass.x, calc.y - mass.y) < 40)
  const dots = Array.from({ length: 9 }, () => ({ x: Math.round(calc.x + (rnd() - 0.5) * 11), y: Math.round(calc.y + (rnd() - 0.5) * 11) }))
  return { mask, r2, gland, mass, calc, dots }
}

function gauss(rnd) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd())
}

/** Renders the detected image (attenuation, scatter, quantum noise) → 0..255 grey levels. */
export function renderImage(breast, params, rnd = Math.random) {
  const W = IMG_W
  const H = IMG_H
  const ex = expose(params)
  const out = new Uint8ClampedArray(W * H)
  const logv = new Float32Array(W * H)
  const E = ex.E
  const mM = muMass(E)
  const mC = muCalc(E) * 0.005
  const t = params.thickness
  const nPix = Math.max(4, ex.N * 0.25)
  const { mass, dots } = breast
  // each calcification covers 2×2 pixels
  const calcSet = new Set(dots.flatMap((d) => [d.y * W + d.x, d.y * W + d.x + 1, (d.y + 1) * W + d.x, (d.y + 1) * W + d.x + 1]))
  // fat is the baseline: the image is "thickness-equalised" like processed digital mammograms
  const muFat = muTissue(E, 0)
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i
      if (!breast.mask[k]) {
        logv[k] = -1
        continue
      }
      const gl = Math.max(0, Math.min(1, params.g + (breast.gland[k] - 0.45) * 1.1))
      const tl = t * Math.min(1, 1.7 * Math.sqrt(Math.max(0, 1 - breast.r2[k])))
      let L = (muTissue(E, gl) - muFat) * tl
      const dm = Math.hypot(i - mass.x, j - mass.y)
      if (dm < mass.r) L += 6 * mM * Math.sqrt(1 - (dm / mass.r) ** 2)
      else if (dm < mass.r + 18) {
        const ang = Math.atan2(j - mass.y, i - mass.x)
        for (const sp of mass.spikes) {
          let da = Math.abs(ang - sp.a)
          if (da > Math.PI) da = 2 * Math.PI - da
          if (dm < mass.r + sp.l && da * dm < 0.9) L += mM * 1.6
        }
      }
      if (calcSet.has(k)) L += mC * 6
      const prim = nPix * Math.exp(-L)
      const total = prim + nPix * ex.spr
      const noisy = Math.max(1, total + gauss(rnd) * Math.sqrt(total))
      logv[k] = -Math.log(noisy / (nPix * (1 + ex.spr)))
    }
  }
  // window: stretch the breast values (dense = white)
  const vals = []
  for (let k = 0; k < logv.length; k += 3) if (logv[k] !== -1) vals.push(logv[k])
  vals.sort((x, y) => x - y)
  const lo = vals[Math.floor(vals.length * 0.01)] ?? 0
  const hi = vals[Math.floor(vals.length * 0.998)] ?? 1
  for (let k = 0; k < out.length; k++) out[k] = logv[k] === -1 ? 6 : Math.max(0, Math.min(255, 30 + ((logv[k] - lo) / (hi - lo || 1)) * 215))
  return { pixels: out, exposure: ex }
}
