// Simplified 2D photon dose engine for the radiotherapy planning game.
// Axial slice through the isocentre, 0.5 cm grid. Each beam: percentage depth
// dose (build-up + exponential attenuation), inverse-square, and a soft-edged
// lateral profile set by the MLC aperture. No heterogeneity correction, no
// scatter kernel – it teaches the trade-offs, it is not a TPS.
import { t } from 'src/data/helpers'

export const SAD = 100 // cm
export const ENERGIES = {
  '6MV': { mu: 0.047, kb: 2.7, dmax: 1.5 },
  '15MV': { mu: 0.037, kb: 1.17, dmax: 3.0 }
}
export const GRID = 0.5

/**
 * Plans (levels). Coordinates in cm, x = patient left→right as seen from the feet,
 * y = posterior→anterior. Gantry 0° = beam from anterior (above the patient).
 */
export const PLANS = [
  {
    id: 'prostate',
    name: t('Простата', 'Prostate'),
    rx: { total: 78, fx: 39 },
    brief: t('Тумор в простатата. Ректумът е точно зад него, пикочният мехур – отпред, тазобедрените стави – отстрани.', 'A prostate tumour. The rectum lies right behind it, the bladder in front, the hip joints to the sides.'),
    body: { a: 18, b: 11.5 },
    ptv: { x: 0, y: -0.5, r: 2.6 },
    oars: [
      { id: 'rectum', name: t('Ректум', 'Rectum'), x: 0, y: -4.4, rx: 1.4, ry: 1.2, kind: 'mean', limit: 60, color: '#c58b5a' },
      { id: 'bladder', name: t('Пикочен мехур', 'Bladder'), x: 0, y: 4.0, rx: 3.2, ry: 2.0, kind: 'mean', limit: 60, color: '#e7d36a' },
      { id: 'femL', name: t('Тазобедрена става Л', 'Left femoral head'), x: -10.5, y: -0.5, rx: 2.3, ry: 2.3, kind: 'max', limit: 65, color: '#d8dee6' },
      { id: 'femR', name: t('Тазобедрена става Д', 'Right femoral head'), x: 10.5, y: -0.5, rx: 2.3, ry: 2.3, kind: 'max', limit: 65, color: '#d8dee6' }
    ],
    hint: t('Кутията (4 полета) дава твърде много доза на ректума. Махни задното поле (180°) и добави наклонени полета. Внимавай с чисто страничните полета – минават през ставите.', 'A four-field box gives the rectum too much dose. Drop the posterior beam (180°) and add oblique beams. Be careful with pure lateral beams – they pass through the hip joints.')
  },
  {
    id: 'lung',
    name: t('Бял дроб', 'Lung'),
    rx: { total: 60, fx: 30 },
    brief: t('Тумор в десния бял дроб. Гръбначният мозък е отзад, сърцето – в средата, а левият бял дроб трябва да се пази.', 'A tumour in the right lung. The spinal cord lies behind, the heart in the middle, and the left lung must be spared.'),
    body: { a: 16.5, b: 11 },
    ptv: { x: -7, y: 1.5, r: 2.4 },
    oars: [
      { id: 'cord', name: t('Гръбначен мозък', 'Spinal cord'), x: 0, y: -7.2, rx: 0.8, ry: 0.8, kind: 'max', limit: 70, color: '#ffd166' },
      { id: 'heart', name: t('Сърце', 'Heart'), x: 2.5, y: 1.5, rx: 3.6, ry: 3.4, kind: 'mean', limit: 25, color: '#ff6b7a' },
      { id: 'lungL', name: t('Ляв бял дроб', 'Left lung'), x: 8.5, y: 1.5, rx: 4.5, ry: 6, kind: 'mean', limit: 12, color: '#7fb3d9' }
    ],
    hint: t('Полетата от дясната страна (между 180° и 360°) щадят левия бял дроб. Внимавай с полето отзад – гръбначният мозък е там.', 'Beams from the right side (180°–360°) spare the left lung. Be careful with the posterior beam – the spinal cord is there.')
  },
  {
    id: 'brain',
    name: t('Мозък', 'Brain'),
    rx: { total: 60, fx: 30 },
    brief: t('Глиом в дясната половина на мозъка. Мозъчният ствол е в центъра, а очите – отпред. Те понасят малки дози.', 'A glioma in the right half of the brain. The brainstem is in the centre and the eyes are in front; they tolerate only small doses.'),
    body: { a: 8.5, b: 10 },
    ptv: { x: -3.2, y: 1.8, r: 1.8 },
    oars: [
      { id: 'stem', name: t('Мозъчен ствол', 'Brainstem'), x: 0, y: -1.5, rx: 1.3, ry: 1.3, kind: 'max', limit: 75, color: '#ffd166' },
      { id: 'eyeR', name: t('Дясно око', 'Right eye'), x: -3, y: 8.3, rx: 1.2, ry: 1.2, kind: 'max', limit: 25, color: '#5ec8ff' },
      { id: 'eyeL', name: t('Ляво око', 'Left eye'), x: 3, y: 8.3, rx: 1.2, ry: 1.2, kind: 'max', limit: 25, color: '#5ec8ff' }
    ],
    hint: t('Комбинирай странични и наклонени задни полета. Предно поле минава през очите.', 'Combine lateral and oblique posterior beams. An anterior beam passes through the eyes.')
  },
  {
    id: 'breast',
    name: t('Лява гърда', 'Left breast'),
    rx: { total: 26, fx: 5 },
    brief: t('Следоперативно облъчване на лявата гърда (26 Gy в 5 фракции). Сърцето е точно под гърдата, белият дроб – зад нея. Дясната гърда не трябва да се облъчва.', 'Post-operative irradiation of the left breast (26 Gy in 5 fractions). The heart lies right beneath the breast, the lung behind it, and the right breast must not be irradiated.'),
    body: { a: 16.5, b: 10, extra: [{ x: 8, y: 9, a: 5.5, b: 4.2 }, { x: -8, y: 9, a: 5.5, b: 4.2 }] },
    ptv: { x: 8.3, y: 9.6, r: 3 },
    oars: [
      { id: 'heart', name: t('Сърце', 'Heart'), x: 2.5, y: 1.5, rx: 3.6, ry: 3.4, kind: 'mean', limit: 8, color: '#ff6b7a' },
      { id: 'lungL', name: t('Ляв бял дроб', 'Left lung'), x: 8.5, y: 0.5, rx: 4.5, ry: 5, kind: 'mean', limit: 20, color: '#7fb3d9' },
      { id: 'breastR', name: t('Дясна гърда', 'Right breast'), x: -8, y: 9.4, rx: 4, ry: 3, kind: 'max', limit: 10, color: '#ffc6d3' },
      { id: 'cord', name: t('Гръбначен мозък', 'Spinal cord'), x: 0, y: -7.2, rx: 0.8, ry: 0.8, kind: 'max', limit: 40, color: '#ffd166' }
    ],
    hint: t('Класическото решение са две почти противоположни тангенциални полета (≈ 300° и ≈ 120°). Те „бръснат“ гръдната стена и щадят сърцето и белия дроб. Гърдата е по-тънка към зърното, затова дозата там е по-висока. Изравни я с клинове (30–60°) – пробвай двете посоки на клина.', 'The classic solution is two nearly opposed tangential beams (≈ 300° and ≈ 120°) that graze the chest wall, sparing heart and lung. The breast thins towards the nipple, so the dose there is higher – even it out with wedges (30–60°); try both wedge directions.')
  },
  {
    id: 'cervix',
    name: t('Маточна шийка', 'Cervix'),
    rx: { total: 45, fx: 25 },
    brief: t('Локално авансирал рак на маточната шийка. Външно облъчване на таза (45 Gy в 25 фракции), последвано от брахитерапия. Пикочният мехур е отпред, ректумът – отзад, а тънките черва – над тях.', 'Locally advanced cervical cancer: external pelvic radiotherapy (45 Gy in 25 fractions) followed by brachytherapy. The bladder lies in front, the rectum behind and the small bowel above.'),
    body: { a: 18, b: 12 },
    ptv: { x: 0, y: 0, r: 3.6 },
    oars: [
      { id: 'bladder', name: t('Пикочен мехур', 'Bladder'), x: 0, y: 5.6, rx: 3.4, ry: 1.9, kind: 'mean', limit: 70, color: '#e7d36a' },
      { id: 'rectum', name: t('Ректум', 'Rectum'), x: 0, y: -5.3, rx: 1.5, ry: 1.3, kind: 'mean', limit: 75, color: '#c58b5a' },
      { id: 'bowel', name: t('Тънки черва', 'Small bowel'), x: 0, y: 9, rx: 6.5, ry: 1.8, kind: 'mean', limit: 55, color: '#f2a65a' },
      { id: 'femL', name: t('Тазобедрена става Л', 'Left femoral head'), x: -11, y: 0, rx: 2.3, ry: 2.3, kind: 'max', limit: 75, color: '#d8dee6' },
      { id: 'femR', name: t('Тазобедрена става Д', 'Right femoral head'), x: 11, y: 0, rx: 2.3, ry: 2.3, kind: 'max', limit: 75, color: '#d8dee6' }
    ],
    hint: t('Стандартът е „кутия“ от 4 полета (0°, 90°, 180°, 270°) или дъга. Голямата доза в шийката после се дава с брахитерапия: HDR източник Ir-192 в апликатор, предписание в точка A (2 cm над и 2 cm встрани от канала).', 'The standard is a four-field box (0°, 90°, 180°, 270°) or an arc. The high dose to the cervix is then given by brachytherapy: an HDR Ir-192 source in an applicator, prescribed to point A (2 cm above and 2 cm lateral to the canal).')
  }
]

// Coverage goal: at least 90 % of the PTV gets ≥ 95 % of the prescription (no IMRT/wedges in this model)
export const LIMITS = { v95: 90, hot: 112 }

function inEllipse(px, py, e) {
  const dx = (px - e.x) / e.rx
  const dy = (py - e.y) / e.ry
  return dx * dx + dy * dy <= 1
}

/** Distance from (px,py) inside the body to the skin along direction (ux,uy). */
function depthToSkin(px, py, ux, uy, a, b) {
  const A = (ux * ux) / (a * a) + (uy * uy) / (b * b)
  const B = 2 * ((px * ux) / (a * a) + (py * uy) / (b * b))
  const C = (px * px) / (a * a) + (py * py) / (b * b) - 1
  const disc = B * B - 4 * A * C
  if (disc < 0) return 0
  return (-B + Math.sqrt(disc)) / (2 * A)
}

/** Beam's-eye-view half-width of the PTV for the MLC aperture (circle → constant). */
export function apertureWidth(plan, conform) {
  return conform ? 2 * plan.ptv.r + 2 * (plan.margin ?? 0.8) : 12
}

/** Builds the dose grid and plan metrics. beams: [{ angle, weight }] */
export function computeDose(plan, beams, { energy = '6MV', conform = true, scaleOverride = null } = {}) {
  const E = ENERGIES[energy]
  const { a, b } = plan.body
  const extra = plan.body.extra || []
  // grid must also cover extra body parts (e.g. breasts above the chest wall)
  const halfX = Math.max(a, ...extra.map((e) => Math.abs(e.x) + e.a))
  const halfY = Math.max(b, ...extra.map((e) => Math.abs(e.y) + e.b))
  const nx = Math.ceil((2 * halfX + 2) / GRID)
  const ny = Math.ceil((2 * halfY + 2) / GRID)
  const inside = (x, y) => (x * x) / (a * a) + (y * y) / (b * b) <= 1 || extra.some((e) => ((x - e.x) / e.a) ** 2 + ((y - e.y) / e.b) ** 2 <= 1)
  /** Tissue path length from (px,py) towards the source, skipping air gaps. */
  const tissueDepth = (px, py, sx, sy) => {
    if (!extra.length) return depthToSkin(px, py, sx, sy, a, b)
    let d = 0
    const step = 0.25
    for (let tt = step / 2; tt < 60; tt += step) {
      const x = px + sx * tt
      const y = py + sy * tt
      if (Math.abs(x) > halfX + 1 || Math.abs(y) > halfY + 1) break
      if (inside(x, y)) d += step
    }
    return d
  }
  const x0 = -nx * GRID * 0.5
  const y0 = -ny * GRID * 0.5
  const dose = new Float32Array(nx * ny)
  const body = new Uint8Array(nx * ny)
  const iso = plan.ptv
  const w = apertureWidth(plan, conform)
  const norm = 1 / ((1 - Math.exp(-E.kb * E.dmax)) * Math.exp(-E.mu * E.dmax))
  for (let j = 0; j < ny; j++) {
    const py = y0 + (j + 0.5) * GRID
    for (let i = 0; i < nx; i++) {
      const px = x0 + (i + 0.5) * GRID
      if (!inside(px, py)) continue
      const k = j * nx + i
      body[k] = 1
      let d = 0
      for (const bm of beams) {
        if (!bm.weight) continue
        const th = (bm.angle * Math.PI) / 180
        const sx = Math.sin(th)
        const sy = Math.cos(th) // unit vector from iso toward the source
        const rx = px - iso.x
        const ry = py - iso.y
        const along = -(rx * sx + ry * sy) // + downstream of iso
        const lat = Math.abs(rx * sy - ry * sx) * (SAD / (SAD + along))
        const depth = tissueDepth(px, py, sx, sy)
        const pdd = (1 - Math.exp(-E.kb * depth)) * Math.exp(-E.mu * depth) * norm
        const isq = (SAD / (SAD + along)) ** 2
        let prof = 1 / (1 + Math.exp((lat - w / 2) / 0.28)) + 0.012 * Math.exp(-lat / 6)
        if (bm.wedge) {
          // physical wedge: intensity falls off across the field towards the thick end
          const u = (rx * sy - ry * sx) * (SAD / (SAD + along))
          prof *= Math.exp(-0.05 * Math.tan((Math.abs(bm.wedge) * Math.PI) / 180) * Math.sign(bm.wedge) * u)
        }
        d += bm.weight * pdd * isq * prof
      }
      dose[k] = d
    }
  }
  // structures
  const ptvE = { x: plan.ptv.x, y: plan.ptv.y, rx: plan.ptv.r, ry: plan.ptv.r }
  const masks = { ptv: [] }
  plan.oars.forEach((o) => (masks[o.id] = []))
  for (let j = 0; j < ny; j++) {
    const py = y0 + (j + 0.5) * GRID
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i
      if (!body[k]) continue
      const px = x0 + (i + 0.5) * GRID
      if (inEllipse(px, py, ptvE)) masks.ptv.push(k)
      for (const o of plan.oars) if (inEllipse(px, py, o)) masks[o.id].push(k)
    }
  }
  // normalise: PTV mean = 100 %
  let ptvMean = 0
  masks.ptv.forEach((k) => (ptvMean += dose[k]))
  ptvMean /= masks.ptv.length || 1
  const scale = scaleOverride ?? (ptvMean > 0 ? 100 / ptvMean : 0)
  let hot = 0
  for (let k = 0; k < dose.length; k++) {
    dose[k] *= scale
    if (body[k] && dose[k] > hot) hot = dose[k]
  }
  const stat = (ids) => {
    let sum = 0
    let max = 0
    let min = Infinity
    for (const k of ids) {
      sum += dose[k]
      if (dose[k] > max) max = dose[k]
      if (dose[k] < min) min = dose[k]
    }
    return { mean: ids.length ? sum / ids.length : 0, max, min: ids.length ? min : 0 }
  }
  const ptvStat = stat(masks.ptv)
  const v95 = beams.some((b) => b.weight) ? (100 * masks.ptv.filter((k) => dose[k] >= 95).length) / masks.ptv.length : 0
  const oars = plan.oars.map((o) => {
    const s = stat(masks[o.id])
    const value = o.kind === 'max' ? s.max : s.mean
    return { id: o.id, kind: o.kind, limit: o.limit, value, ok: value <= o.limit }
  })
  const active = beams.filter((b) => b.weight > 0).length
  const metrics = {
    v95,
    hot,
    ptvMin: ptvStat.min,
    oars,
    ok: active > 0 && v95 >= LIMITS.v95 && hot <= LIMITS.hot && oars.every((o) => o.ok)
  }
  return { nx, ny, x0, y0, dose, body, masks, metrics, scale }
}

/** Cumulative DVH (% volume receiving ≥ dose) for each structure, 0–120 % in 2 % bins. */
export function dvh(result, ids) {
  const bins = 61
  const out = {}
  for (const id of ids) {
    const ks = result.masks[id]
    const h = new Float32Array(bins)
    for (const k of ks) {
      const bin = Math.min(bins - 1, Math.floor(result.dose[k] / 2))
      for (let b = 0; b <= bin; b++) h[b]++
    }
    for (let b = 0; b < bins; b++) h[b] = ks.length ? (100 * h[b]) / ks.length : 0
    out[id] = h
  }
  return out
}
