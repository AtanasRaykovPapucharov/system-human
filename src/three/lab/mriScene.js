import * as THREE from 'three'
import { createStage } from '../stage'

/**
 * Net magnetisation M and an ensemble of isochromats precessing about B0 (+y).
 * Mz recovers with T1; transverse coherence decays because isochromats have a
 * Lorentzian spread of frequencies (exponential dephasing ~ T2). A 180° pulse
 * mirrors the phases and produces a spin echo.
 */
export function createMriScene(container, { onSample } = {}) {
  const st = createStage(container, { position: [2.6, 1.5, 3.0], target: [0, 0.05, 0], maxDistance: 7, minDistance: 1.2 })
  const { scene, onTick } = st

  // bore (decor)
  const bore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.35, 1.6, 64, 1, true),
    new THREE.MeshStandardMaterial({ color: '#dfe8ea', side: THREE.BackSide, transparent: true, opacity: 0.12, depthWrite: false })
  )
  bore.rotation.x = Math.PI / 2
  scene.add(bore)
  const coils = []
  for (const z of [-0.5, 0.5]) {
    const c = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.012, 10, 96), new THREE.MeshStandardMaterial({ color: '#46d4c0', emissive: '#46d4c0', emissiveIntensity: 0.2, transparent: true, opacity: 0.55 }))
    c.position.z = z
    scene.add(c)
    coils.push(c)
  }
  // RF coil rungs (birdcage)
  const rungs = new THREE.Group()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.0, 6), coils[0].material)
    r.rotation.x = Math.PI / 2
    r.position.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0)
    rungs.add(r)
  }
  scene.add(rungs)

  // axes
  const b0 = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -0.9, 0), 2.0, 0x5ec8ff, 0.12, 0.07)
  scene.add(b0)
  const plane = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), new THREE.MeshBasicMaterial({ color: '#46d4c0', transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }))
  plane.rotation.x = -Math.PI / 2
  scene.add(plane)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 0.85, 96), new THREE.MeshBasicMaterial({ color: '#46d4c0', transparent: true, opacity: 0.4, side: THREE.DoubleSide }))
  ring.rotation.x = -Math.PI / 2
  scene.add(ring)

  // isochromats
  const NS = 36
  const spins = []
  const spinGroup = new THREE.Group()
  scene.add(spinGroup)
  for (let i = 0; i < NS; i++) {
    const u = (i + 0.5) / NS
    const offset = Math.tan(Math.PI * (u - 0.5) * 0.96) // Cauchy-distributed, unit width
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 0.7, 0x9fe8dc, 0.08, 0.04)
    arrow.line.material.transparent = true
    arrow.line.material.opacity = 0.45
    arrow.cone.material.transparent = true
    arrow.cone.material.opacity = 0.45
    spinGroup.add(arrow)
    spins.push({ arrow, offset, phase: 0 })
  }
  const mArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 0.85, 0xffd166, 0.16, 0.09)
  scene.add(mArrow)
  // trail of the tip of M
  const TRAIL = 240
  const trailPos = new Float32Array(TRAIL * 3)
  const trailGeo = new THREE.BufferGeometry()
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
  const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.6 }))
  scene.add(trail)
  let trailN = 0

  const state = {
    t1: 650,
    t2: 75,
    b0: 1.5,
    rotating: false,
    msPerSec: 150, // tissue milliseconds per real second
    mz0: 1, // Mz right after the last pulse
    mt0: 0, // transverse amplitude right after the last pulse
    tSince: 1e6, // ms since last 90/180 pulse affecting Mz
    tRelax: 1e6, // ms since last pulse (for T1)
    lab: 0,
    rf: 0
  }

  /** RF pulse; efficiency < 1 when the RF frequency is off resonance. */
  function pulse(flipDeg, efficiency = 1) {
    state.rf = 1
    if (efficiency < 0.05) return
    const a = (flipDeg * efficiency * Math.PI) / 180
    const mz = currentMz()
    const mt = currentMt()
    if (flipDeg === 180 && efficiency > 0.9) {
      // refocusing pulse: invert Mz and mirror the dephasing phases → spin echo
      state.mz0 = -mz
      state.mt0 = mt
      for (const s of spins) s.phase = -s.phase
    } else {
      state.mz0 = mz * Math.cos(a)
      state.mt0 = Math.min(1, Math.abs(mz * Math.sin(a)) + mt * Math.abs(Math.cos(a)))
      for (const s of spins) s.phase = 0
      state.tSince = 0
    }
    state.tRelax = 0
    trailN = 0
  }
  function currentMz() {
    return 1 - (1 - state.mz0) * Math.exp(-state.tRelax / state.t1)
  }
  /** transverse amplitude of a single isochromat (re-aligns with B0 as Mz recovers) */
  function currentMt() {
    return state.mt0 * Math.exp(-state.tRelax / state.t1)
  }

  const v = new THREE.Vector3()
  const sum = new THREE.Vector3()
  let sampleAcc = 0
  onTick((dt) => {
    const ms = dt * state.msPerSec
    state.tRelax += ms
    state.tSince += ms
    const mz = currentMz()
    const mt = currentMt()
    // lab-frame precession (visual speed ∝ B0); rotating frame removes it
    if (!state.rotating) state.lab += dt * Math.PI * 2 * 0.3 * (state.b0 / 1.5)
    sum.set(0, 0, 0)
    for (const s of spins) {
      // dephasing rate so that coherence ≈ e^(−t/T2)
      s.phase += (s.offset / state.t2) * ms
      const ph = s.phase + state.lab
      v.set(Math.cos(ph) * mt, mz, Math.sin(ph) * mt)
      sum.add(v)
      const l = v.length()
      if (l > 1e-3) s.arrow.setDirection(v.clone().divideScalar(l))
      s.arrow.setLength(Math.max(0.06, l * 0.7), 0.08, 0.04)
    }
    sum.divideScalar(spins.length)
    const len = sum.length()
    if (len > 1e-3) mArrow.setDirection(sum.clone().normalize())
    mArrow.setLength(Math.max(0.05, len * 0.85), 0.16, 0.09)
    // trail
    if (trailN < TRAIL) {
      trailPos[trailN * 3] = sum.x * 0.85
      trailPos[trailN * 3 + 1] = sum.y * 0.85
      trailPos[trailN * 3 + 2] = sum.z * 0.85
      trailN++
    } else {
      trailPos.copyWithin(0, 3)
      trailPos.set([sum.x * 0.85, sum.y * 0.85, sum.z * 0.85], (TRAIL - 1) * 3)
    }
    trailGeo.setDrawRange(0, trailN)
    trailGeo.attributes.position.needsUpdate = true
    state.rf = Math.max(0, state.rf - dt * 2)
    coils.forEach((c) => (c.material.emissiveIntensity = 0.2 + state.rf * 2.5))
    sampleAcc += dt
    if (sampleAcc > 1 / 30) {
      sampleAcc = 0
      onSample?.({ t: state.tSince, mz: sum.y, mxy: Math.hypot(sum.x, sum.z) })
    }
  })

  return {
    ...st,
    pulse,
    setTissue(t1, t2) {
      state.t1 = t1
      state.t2 = t2
    },
    setB0(b) {
      state.b0 = b
    },
    setRotating(v2) {
      state.rotating = v2
    },
    reset() {
      state.mz0 = 1
      state.mt0 = 0
      state.tRelax = 1e6
      for (const s of spins) s.phase = 0
    }
  }
}
