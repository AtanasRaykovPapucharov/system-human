// MRI contrast model: spin-echo signal S = PD·(1 − e^(−TR/T1))·e^(−TE/T2)
// on a simple axial brain phantom. Relaxation times ≈ 1.5 T (see data/physics TISSUES).
import { TISSUES, GAMMA_MHZ_T } from 'src/data/physics'

export const N = 128
const byId = Object.fromEntries(TISSUES.map((x) => [x.id, x]))

export const larmor = (b0) => GAMMA_MHZ_T * b0

export function signal(tissue, TR, TE) {
  const tis = typeof tissue === 'string' ? byId[tissue] : tissue
  return tis.pd * (1 - Math.exp(-TR / tis.t1)) * Math.exp(-TE / tis.t2)
}

/** Which weighting the current TR/TE produce, judged from tissue order. */
export function weighting(TR, TE) {
  const s = Object.fromEntries(TISSUES.map((x) => [x.id, signal(x, TR, TE)]))
  if (s.wm > s.gm && s.gm > s.csf && s.csf < 0.5 * s.wm) return 'T1'
  if (s.csf > s.gm && s.gm > s.wm && s.csf > 1.5 * s.gm) return 'T2'
  if (TR >= 2000 && TE <= 30) return 'PD'
  return 'mixed'
}

/** Label map of the brain phantom: 0 air, 1 fat (scalp), 2 bone, 3 csf, 4 gm, 5 wm. */
export const LABELS = [null, 'fat', null, 'csf', 'gm', 'wm']
export function brainPhantom() {
  const lab = new Uint8Array(N * N)
  const E = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N - 0.5
      const y = 0.5 - (j + 0.5) / N
      let v = 0
      if (E(x, y, 0, 0, 0.4, 0.47)) v = 1
      if (E(x, y, 0, 0, 0.375, 0.445)) v = 2
      if (E(x, y, 0, 0, 0.35, 0.42)) v = 3
      if (E(x, y, 0, 0, 0.335, 0.405)) v = 4
      // gyri: wavy inner boundary of the cortex
      const ang = Math.atan2(y, x)
      const wav = 1 + 0.06 * Math.sin(ang * 11) + 0.03 * Math.sin(ang * 23)
      if (E(x, y, 0, 0, 0.27 * wav, 0.34 * wav)) v = 5
      // deep grey matter (thalami / basal ganglia)
      if (E(x, y, -0.09, -0.02, 0.05, 0.08) || E(x, y, 0.09, -0.02, 0.05, 0.08)) v = 4
      // lateral ventricles + interhemispheric fissure
      if (E(x, y, -0.06, 0.06, 0.035, 0.13) || E(x, y, 0.06, 0.06, 0.035, 0.13)) v = 3
      if (Math.abs(x) < 0.008 && y > 0.22 && v >= 3) v = 3
      lab[j * N + i] = v
    }
  }
  return lab
}
