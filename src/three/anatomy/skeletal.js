import * as THREE from 'three'
import { V, blob, ellipsoid, tube, longBone, merge, place, mirrorX } from '../geometry'
import { spineCurve, ribPoints, SHOULDER, ELBOW, WRIST, HIP, KNEE, ANKLE } from './landmarks'
import { fbm } from '../noise'

const BONE = '#e9dcc0'
const CARTILAGE = '#cfe0e6'

function pair(geo) {
  return [geo, mirrorX(geo)]
}

export function buildSkeletal(api) {
  // ── Skull ───────────────────────────────────────────────
  const cranium = place(
    blob(0.07, 0.084, 0.086, (v) => {
      v.multiplyScalar(1 + 0.012 * fbm(v.x * 3, v.y * 3, v.z * 3))
      if (v.y < -0.35 && v.z > 0.2) v.y = -0.35 + (v.y + 0.35) * 0.5
    }),
    { pos: [0, 1.638, -0.006] }
  )
  const maxilla = place(blob(0.043, 0.03, 0.034, (v) => (v.z > 0 ? (v.x *= 1 - 0.3 * v.z) : 0)), { pos: [0, 1.585, 0.052] })
  const cheeks = merge(pair(place(ellipsoid(0.017, 0.012, 0.026), { pos: [0.046, 1.6, 0.048], rot: [0, 0.4, 0] })))
  const mandiblePts = [
    [-0.047, 1.592, -0.004],
    [-0.046, 1.548, 0.008],
    [-0.036, 1.525, 0.04],
    [-0.018, 1.513, 0.068],
    [0, 1.509, 0.076],
    [0.018, 1.513, 0.068],
    [0.036, 1.525, 0.04],
    [0.046, 1.548, 0.008],
    [0.047, 1.592, -0.004]
  ]
  const mandible = tube(mandiblePts, (t) => 0.0075 + 0.003 * Math.sin(Math.PI * t), { radial: 10 })
  const orbitDark = merge(pair(place(ellipsoid(0.014, 0.012, 0.006), { pos: [0.031, 1.632, 0.078] })))
  api.part('skull', [
    { geo: merge([cranium, maxilla, cheeks, mandible]), color: BONE },
    { geo: orbitDark, color: '#3a3530', roughness: 0.9 }
  ])

  // ── Spine ───────────────────────────────────────────────
  const verts = []
  const count = 24
  const up = V(0, 1, 0)
  for (let i = 0; i < count; i++) {
    const t = 0.02 + (i / (count - 1)) * 0.96
    const p = spineCurve.getPointAt(t)
    const tan = spineCurve.getTangentAt(t).negate()
    const q = new THREE.Quaternion().setFromUnitVectors(up, tan)
    const k = i / (count - 1)
    const r = 0.009 + 0.012 * Math.pow(k, 1.2)
    const body = new THREE.CylinderGeometry(r, r * 1.04, 0.012 + 0.008 * k, 12)
    const spinous = new THREE.BoxGeometry(0.006, 0.006 + 0.006 * k, 0.012 + 0.004 * k).translate(0, -0.002, -r - 0.007)
    const trans = new THREE.BoxGeometry(0.03 + 0.03 * (1 - Math.abs(k - 0.4)), 0.005, 0.006).translate(0, 0, -r - 0.004)
    const disc = new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.004, 12).translate(0, -0.009 - 0.004 * k, 0)
    ;[body, spinous, trans].forEach((g) => {
      g.applyQuaternion(q)
      g.translate(p.x, p.y, p.z)
      verts.push(g)
    })
    if (i < count - 1) {
      disc.applyQuaternion(q)
      disc.translate(p.x, p.y, p.z)
      verts.push(disc)
    }
  }
  api.part('spine', [{ geo: merge(verts), color: BONE }])

  // ── Rib cage ────────────────────────────────────────────
  const ribs = []
  const cart = []
  for (let i = 0; i < 12; i++) {
    for (const s of [1, -1]) {
      const pts = ribPoints(i, s)
      ribs.push(tube(pts, (t) => 0.0045 + 0.0022 * Math.sin(Math.PI * t), { radial: 7 }))
      if (i < 10) {
        // costal cartilage towards the sternum (7 true ribs) or the rib above (8–10)
        const end = pts[pts.length - 1]
        const target = i < 7 ? V(s * 0.012, 1.405 - i * 0.03, 0.093) : V(s * (0.045 + (i - 7) * 0.012), 1.205 + (9 - i) * 0.01, 0.083)
        const mid = end.clone().lerp(target, 0.5).add(V(0, 0.006, 0.006))
        cart.push(tube([end, mid, target], 0.0038, { radial: 6 }))
      }
    }
  }
  const sternum = merge([
    place(ellipsoid(0.024, 0.022, 0.007), { pos: [0, 1.405, 0.092] }),
    place(ellipsoid(0.016, 0.085, 0.006), { pos: [0, 1.305, 0.097] }),
    place(ellipsoid(0.007, 0.014, 0.004), { pos: [0, 1.21, 0.094] })
  ])
  api.part('ribcage', [
    { geo: merge([...ribs, sternum]), color: BONE },
    { geo: merge(cart), color: CARTILAGE }
  ])

  // ── Shoulder girdle ─────────────────────────────────────
  const clav = tube(
    [
      [0.018, 1.428, 0.086],
      [0.07, 1.437, 0.078],
      [0.12, 1.443, 0.045],
      [0.168, 1.432, 0.012]
    ],
    0.0058,
    { radial: 8 }
  )
  const scap = place(
    blob(0.048, 0.068, 0.008, (v) => {
      // triangular blade, wider at top
      v.x *= 0.55 + 0.45 * (v.y + 1) * 0.5
    }),
    { pos: [0.098, 1.33, -0.073], rot: [0.12, -0.42, 0.08] }
  )
  const acromion = tube(
    [
      [0.11, 1.395, -0.074],
      [0.155, 1.425, -0.05],
      [0.172, 1.43, -0.01]
    ],
    0.006,
    { radial: 8 }
  )
  const glenoid = place(ellipsoid(0.012, 0.018, 0.014), { pos: [0.163, 1.385, -0.012] })
  const girdle = merge([clav, scap, acromion, glenoid])
  api.part('shoulder_girdle', pair(girdle).map((geo) => ({ geo, color: BONE })))

  // ── Arm bones ───────────────────────────────────────────
  const humerus = longBone(SHOULDER, ELBOW, 0.0095, { headA: 2.4, headB: 1.9 })
  const radius = longBone([ELBOW[0] + 0.006, ELBOW[1] - 0.012, ELBOW[2] + 0.009], [WRIST[0] + 0.004, WRIST[1], WRIST[2] + 0.011], 0.0055, { headA: 1.4, headB: 2.0 })
  const ulna = longBone([ELBOW[0] - 0.004, ELBOW[1] - 0.006, ELBOW[2] - 0.012], [WRIST[0] - 0.006, WRIST[1] + 0.004, WRIST[2] - 0.008], 0.0055, { headA: 2.0, headB: 1.3 })
  const arm = merge([humerus, radius, ulna])
  api.part('arm_bones', pair(arm).map((geo) => ({ geo, color: BONE })))

  // ── Hand bones ──────────────────────────────────────────
  const hand = []
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    hand.push(place(ellipsoid(0.0058, 0.005, 0.0058, 1), { pos: [WRIST[0] + 0.003 + 0.004 * Math.cos(a), WRIST[1] - 0.016 - 0.004 * (k % 2), WRIST[2] + 0.008 * Math.sin(a) + 0.002] }))
  }
  const fingers = [-0.018, -0.006, 0.006, 0.018]
  fingers.forEach((z, j) => {
    const base = V(WRIST[0] + 0.006, WRIST[1] - 0.026, WRIST[2] + z * 0.6)
    const knuckle = V(WRIST[0] + 0.012, WRIST[1] - 0.075, WRIST[2] + z * 1.05)
    const tip = V(WRIST[0] + 0.012, WRIST[1] - 0.13 + Math.abs(j - 1.5) * 0.008, WRIST[2] + z * 1.15 + 0.006)
    hand.push(longBone(base, knuckle, 0.0028, { headA: 1.3, headB: 1.5 }))
    hand.push(longBone(knuckle.clone().add(V(0, -0.004, 0)), tip, 0.0024, { headA: 1.4, headB: 1.2 }))
  })
  hand.push(longBone([WRIST[0] + 0.004, WRIST[1] - 0.022, WRIST[2] + 0.024], [WRIST[0] + 0.01, WRIST[1] - 0.06, WRIST[2] + 0.05], 0.003))
  hand.push(longBone([WRIST[0] + 0.01, WRIST[1] - 0.064, WRIST[2] + 0.052], [WRIST[0] + 0.012, WRIST[1] - 0.09, WRIST[2] + 0.058], 0.0026))
  const handG = merge(hand)
  api.part('hand_bones', pair(handG).map((geo) => ({ geo, color: BONE })))

  // ── Pelvis (hip bones + sacrum + coccyx) ────────────────
  const ilium = place(
    blob(0.064, 0.05, 0.014, (v) => {
      v.x *= 0.7 + 0.3 * (v.y + 1) * 0.5
      v.z += 0.25 * v.x * v.x
    }),
    { pos: [0.083, 0.99, -0.012], rot: [0.15, 0.55, -0.12] }
  )
  const ring = tube(
    [
      [0.1, 0.955, 0.02],
      [0.088, 0.91, 0.025],
      [0.06, 0.885, 0.05],
      [0.03, 0.878, 0.064],
      [0.004, 0.88, 0.068]
    ],
    0.0075,
    { radial: 8 }
  )
  const isch = tube(
    [
      [0.075, 0.925, -0.03],
      [0.068, 0.88, -0.03],
      [0.05, 0.862, -0.005],
      [0.035, 0.868, 0.04],
      [0.025, 0.876, 0.06]
    ],
    0.0075,
    { radial: 8 }
  )
  const acet = place(ellipsoid(0.019, 0.019, 0.017), { pos: [0.083, 0.915, 0.002] })
  const hip = merge([ilium, ring, isch, acet])
  const sacrum = place(
    blob(0.038, 0.05, 0.016, (v) => {
      v.x *= 0.45 + 0.55 * (v.y + 1) * 0.5
    }),
    { pos: [0, 0.915, -0.072], rot: [0.55, 0, 0] }
  )
  const coccyx = tube(
    [
      [0, 0.873, -0.09],
      [0, 0.858, -0.083],
      [0, 0.85, -0.072]
    ],
    0.0045,
    { radial: 6 }
  )
  api.part('pelvis', [
    { geo: merge([hip, mirrorX(hip)]), color: BONE },
    { geo: merge([sacrum, coccyx]), color: BONE }
  ])

  // ── Leg bones ───────────────────────────────────────────
  const femur = merge([
    tube(
      [
        [HIP[0] + 0.004, HIP[1] + 0.002, HIP[2]],
        [HIP[0] + 0.022, HIP[1] - 0.008, HIP[2] - 0.002],
        [0.112, 0.885, -0.002],
        [0.108, 0.7, 0.012],
        [KNEE[0] + 0.002, KNEE[1] + 0.02, KNEE[2]]
      ],
      (t) => (t < 0.15 ? 0.009 : 0.011 + 0.004 * Math.pow(Math.abs(t - 0.55) * 2, 3)),
      { radial: 10 }
    ),
    place(new THREE.SphereGeometry(0.02, 14, 12), { pos: [HIP[0] + 0.004, HIP[1] + 0.002, HIP[2]] }),
    place(ellipsoid(0.012, 0.018, 0.014), { pos: [0.122, 0.895, -0.006] }),
    place(ellipsoid(0.02, 0.014, 0.02), { pos: [KNEE[0] - 0.009, KNEE[1] + 0.012, KNEE[2] - 0.004] }),
    place(ellipsoid(0.02, 0.014, 0.02), { pos: [KNEE[0] + 0.011, KNEE[1] + 0.012, KNEE[2] - 0.004] })
  ])
  const patella = place(ellipsoid(0.017, 0.021, 0.007), { pos: [KNEE[0], KNEE[1] + 0.006, KNEE[2] + 0.034] })
  const tibia = longBone([KNEE[0] - 0.003, KNEE[1] - 0.012, KNEE[2]], [ANKLE[0] - 0.004, ANKLE[1] + 0.01, ANKLE[2] + 0.004], 0.0105, { headA: 2.2, headB: 1.6 })
  const fibula = longBone([KNEE[0] + 0.024, KNEE[1] - 0.03, KNEE[2] - 0.012], [ANKLE[0] + 0.02, ANKLE[1] + 0.006, ANKLE[2] - 0.006], 0.0045, { headA: 2.0, headB: 2.0 })
  const leg = merge([femur, patella, tibia, fibula])
  api.part('leg_bones', pair(leg).map((geo) => ({ geo, color: BONE })))

  // ── Foot bones ──────────────────────────────────────────
  const foot = [
    place(ellipsoid(0.017, 0.017, 0.022), { pos: [0.1, 0.05, -0.012] }),
    place(ellipsoid(0.017, 0.018, 0.03), { pos: [0.1, 0.025, -0.04] }),
    place(ellipsoid(0.02, 0.012, 0.016), { pos: [0.104, 0.038, 0.018] })
  ]
  for (let k = 0; k < 5; k++) {
    const x = 0.088 + k * 0.0085
    const len = 0.052 - Math.abs(k - 1) * 0.004
    const a = V(x, 0.035, 0.03)
    const b = V(x + 0.003 * (k - 1), 0.02, 0.03 + len)
    const c = V(x + 0.004 * (k - 1), 0.014, 0.03 + len + 0.03 - k * 0.003)
    foot.push(longBone(a, b, k === 0 ? 0.0042 : 0.0028, { headA: 1.4, headB: 1.5 }))
    foot.push(longBone(b.clone().add(V(0, -0.002, 0.004)), c, k === 0 ? 0.0036 : 0.0022, { headA: 1.3, headB: 1.2 }))
  }
  const footG = merge(foot)
  api.part('foot_bones', pair(footG).map((geo) => ({ geo, color: BONE })))
}
