import * as THREE from 'three'
import { createStage, mat } from '../stage'

// Penetration model: probability that a particle of each type passes each barrier.
// Teaching values: alpha stops in paper, beta in a few mm Al, gamma is attenuated
// exponentially (lead best), neutrons are moderated by hydrogen-rich water/concrete.
export const PASS = {
  alpha: { paper: 0, aluminium: 0, lead: 0, water: 0 },
  beta: { paper: 0.85, aluminium: 0, lead: 0, water: 0 },
  gamma: { paper: 1, aluminium: 0.93, lead: 0.06, water: 0.55 },
  neutron: { paper: 1, aluminium: 0.97, lead: 0.88, water: 0.04 }
}
const COLORS = { alpha: '#ff6b6b', beta: '#5ec8ff', gamma: '#ffd166', neutron: '#86e07b' }
const SPEED = { alpha: 1.1, beta: 2.1, gamma: 3.2, neutron: 1.5 }
const BARRIER_X = { paper: -0.85, aluminium: -0.25, lead: 0.35, water: 0.95 }
const BARRIER_W = { paper: 0.012, aluminium: 0.04, lead: 0.12, water: 0.26 }
const BARRIER_C = { paper: '#f4f1ea', aluminium: '#b8c4cf', lead: '#56606c', water: '#3a8fd6' }
const SRC_X = -1.55
const DET_X = 1.55
const ALPHA_AIR_RANGE = 0.55 // alpha particles stop after a few cm of air (scaled)

function label(text, color = '#cfe9e4') {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const g = c.getContext('2d')
  g.font = '600 34px Onest Variable, Onest, sans-serif'
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 128, 34)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  s.scale.set(0.5, 0.125, 1)
  return s
}

export function createRadiationScene(container, { onDetect, onHitWorker } = {}) {
  const st = createStage(container, { position: [0.5, 1.9, 4.7], target: [0.1, 0.3, 0], maxDistance: 8 })
  const { scene, onTick } = st

  // floor
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: '#16313a', roughness: 0.9, transparent: true, opacity: 0.55 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.2
  scene.add(floor)
  const grid = new THREE.GridHelper(6, 24, '#2c5a5f', '#1d3d44')
  grid.position.y = -0.199
  grid.material.transparent = true
  grid.material.opacity = 0.5
  scene.add(grid)

  // ── penetration set-up ──────────────────────────────────────
  const pen = new THREE.Group()
  scene.add(pen)
  // source capsule in a holder
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.34, 32), mat.dark('#39474d'))
  holder.rotation.z = Math.PI / 2
  holder.position.set(SRC_X - 0.12, 0.4, 0)
  const srcGlow = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
  srcGlow.position.set(SRC_X + 0.04, 0.4, 0)
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mat.glow('#ffd166'))
  halo.position.copy(srcGlow.position)
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.6, 16), mat.dark())
  stand.position.set(SRC_X - 0.12, 0.1, 0)
  pen.add(holder, srcGlow, halo, stand)

  const barriers = {}
  for (const id of Object.keys(BARRIER_X)) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(BARRIER_W[id], 0.9, 0.9),
      new THREE.MeshStandardMaterial({ color: BARRIER_C[id], roughness: id === 'aluminium' ? 0.25 : 0.6, metalness: id === 'aluminium' || id === 'lead' ? 0.6 : 0, transparent: true, opacity: id === 'water' ? 0.55 : 0.92 })
    )
    m.position.set(BARRIER_X[id], 0.4, 0)
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#7fe6d6', transparent: true, opacity: 0.35 }))
    m.add(edge)
    pen.add(m)
    barriers[id] = { mesh: m, on: true }
  }

  // Geiger–Müller detector
  const det = new THREE.Group()
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 24), mat.shell('#d9e2e6'))
  tube.rotation.z = Math.PI / 2
  tube.position.x = 0.1
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.22), mat.shell('#f0b429'))
  body.position.set(0.38, -0.02, 0)
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshBasicMaterial({ color: '#2a3a40' }))
  led.position.set(0.38, 0.12, 0.115)
  det.add(tube, body, led)
  det.position.set(DET_X, 0.4, 0)
  pen.add(det)

  // particles
  const POOL = 140
  const tmp = new THREE.Object3D()
  const geo = {
    alpha: new THREE.SphereGeometry(0.034, 12, 8),
    beta: new THREE.SphereGeometry(0.016, 8, 6),
    gamma: new THREE.CapsuleGeometry(0.008, 0.11, 2, 6).rotateZ(Math.PI / 2),
    neutron: new THREE.SphereGeometry(0.026, 10, 8)
  }
  const meshes = {}
  for (const k of Object.keys(geo)) {
    const im = new THREE.InstancedMesh(geo[k], new THREE.MeshBasicMaterial({ color: COLORS[k] }), POOL)
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    im.count = 0
    im.frustumCulled = false
    pen.add(im)
    meshes[k] = im
  }
  const parts = Array.from({ length: POOL }, () => ({ alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, next: 0 }))
  // impact flashes
  const FLASH = 40
  const flashes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }), FLASH)
  flashes.frustumCulled = false
  flashes.count = 0
  pen.add(flashes)
  const flashList = []

  let type = 'alpha'
  let rate = 22 // particles per second
  let acc = 0
  let firing = false
  let detLight = 0
  let barrierOrder = Object.keys(BARRIER_X)

  function spawn() {
    const p = parts.find((q) => !q.alive)
    if (!p) return
    p.alive = true
    p.x = SRC_X + 0.08
    p.y = 0.4 + (Math.random() - 0.5) * 0.05
    p.z = (Math.random() - 0.5) * 0.05
    const sp = SPEED[type] * (0.9 + Math.random() * 0.2)
    p.vx = sp
    p.vy = (Math.random() - 0.5) * 0.25
    p.vz = (Math.random() - 0.5) * 0.25
    p.type = type
    p.next = 0
  }
  function addFlash(x, y, z, color) {
    if (flashList.length >= FLASH) flashList.shift()
    flashList.push({ x, y, z, life: 0.35, color })
  }

  onTick((dt) => {
    halo.scale.setScalar(1 + Math.sin(performance.now() / 300) * 0.08)
    if (!pen.visible) return
    if (firing) {
      acc += dt * rate
      while (acc >= 1) {
        spawn()
        acc--
      }
    }
    for (const p of parts) {
      if (!p.alive) continue
      const prevX = p.x
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      // alpha air range
      if (p.type === 'alpha' && p.x - SRC_X > ALPHA_AIR_RANGE + 0.6 && !barriers.paper.on) {
        p.alive = false
        addFlash(p.x, p.y, p.z, COLORS.alpha)
        continue
      }
      // barrier crossings
      for (let i = p.next; i < barrierOrder.length; i++) {
        const id = barrierOrder[i]
        const front = BARRIER_X[id] - BARRIER_W[id] / 2
        if (prevX < front && p.x >= front) {
          p.next = i + 1
          if (barriers[id].on && Math.random() > PASS[p.type][id]) {
            p.alive = false
            addFlash(front, p.y, p.z, COLORS[p.type])
          }
          break
        }
      }
      if (p.alive && p.x >= DET_X - 0.1) {
        p.alive = false
        detLight = 1
        onDetect?.(p.type)
      }
      if (p.alive && (Math.abs(p.y - 0.4) > 0.8 || Math.abs(p.z) > 0.8)) p.alive = false
    }
    // write instances
    const counts = { alpha: 0, beta: 0, gamma: 0, neutron: 0 }
    for (const p of parts) {
      if (!p.alive) continue
      const im = meshes[p.type]
      tmp.position.set(p.x, p.y, p.z)
      tmp.rotation.set(0, 0, 0)
      tmp.scale.setScalar(1)
      if (p.type === 'gamma') tmp.position.y += Math.sin(p.x * 40) * 0.012
      tmp.updateMatrix()
      im.setMatrixAt(counts[p.type]++, tmp.matrix)
    }
    for (const k in meshes) {
      meshes[k].count = counts[k]
      meshes[k].instanceMatrix.needsUpdate = true
    }
    let n = 0
    for (let i = flashList.length - 1; i >= 0; i--) {
      const f = flashList[i]
      f.life -= dt
      if (f.life <= 0) {
        flashList.splice(i, 1)
        continue
      }
      tmp.position.set(f.x, f.y, f.z)
      tmp.scale.setScalar(0.4 + (0.35 - f.life) * 3)
      tmp.updateMatrix()
      flashes.setMatrixAt(n++, tmp.matrix)
    }
    flashes.count = n
    flashes.instanceMatrix.needsUpdate = true
    detLight = Math.max(0, detLight - dt * 6)
    led.material.color.set(detLight > 0.05 ? '#ff4d4d' : '#2a3a40')
  })

  // ── dosimetry set-up ────────────────────────────────────────
  const dos = new THREE.Group()
  dos.visible = false
  scene.add(dos)
  const D_SRC_X = -1.5
  const M = 0.6 // scene units per metre
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.26, 32, 1, true), mat.dark('#4a545c'))
  pot.position.set(D_SRC_X, 0.33, 0)
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), mat.shell('#cfd8dc'))
  table.position.set(D_SRC_X, 0.18, 0)
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 12), mat.dark())
  leg.position.set(D_SRC_X, -0.01, 0)
  const dSrc = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
  dSrc.position.set(D_SRC_X, 0.4, 0)
  const dHalo = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), mat.glow('#ffd166'))
  dHalo.position.copy(dSrc.position)
  dos.add(pot, table, leg, dSrc, dHalo)

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 1.0), new THREE.MeshStandardMaterial({ color: '#5d6672', metalness: 0.6, roughness: 0.45 }))
  wall.position.set(D_SRC_X + 0.32, 0.35, 0)
  dos.add(wall)

  // worker
  const worker = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: '#46d4c0', roughness: 0.5, emissive: '#000000' })
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 16), skin)
  torso.position.y = 0.5
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), skin)
  head.position.y = 0.95
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 4, 12), skin)
  legs.position.y = 0.06
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: '#ffd166' }))
  badge.position.set(-0.145, 0.62, 0.05)
  worker.add(torso, head, legs, badge)
  worker.position.y = -0.2
  dos.add(worker)

  // distance marks
  const marks = []
  for (let m = 1; m <= 5; m++) {
    const s = label(`${m} m`)
    s.position.set(D_SRC_X + m * M, -0.12, 0.62)
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.005, 0.5), new THREE.MeshBasicMaterial({ color: '#46d4c0' }))
    tick.position.set(D_SRC_X + m * M, -0.195, 0.3)
    dos.add(s, tick)
    marks.push(s)
  }

  const PH = 220
  const photons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffd166' }), PH)
  photons.frustumCulled = false
  dos.add(photons)
  const ph = Array.from({ length: PH }, () => ({ alive: false }))
  let dos_r = 1
  let dos_x = 0
  let dos_hvl = 0.65
  let phRate = 120
  let phAcc = 0
  let workerHit = 0

  function setGeometry() {
    const wx = D_SRC_X + Math.min(0.32, dos_r * M * 0.45)
    const w = Math.max(0.001, (dos_x / 6) * 0.22)
    wall.visible = dos_x > 0
    wall.scale.x = w
    wall.position.x = wx + w / 2
    worker.position.x = D_SRC_X + dos_r * M + 0.14
  }

  onTick((dt) => {
    dHalo.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.1)
    if (!dos.visible) return
    phAcc += dt * phRate
    while (phAcc >= 1) {
      phAcc--
      const p = ph.find((q) => !q.alive)
      if (!p) break
      // isotropic emission, biased slightly toward +x so the worker side is visible
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      const dir = new THREE.Vector3(Math.abs(s * Math.cos(a)) * (Math.random() < 0.8 ? 1 : -1), u, s * Math.sin(a))
      p.alive = true
      p.pos = dSrc.position.clone()
      p.v = dir.multiplyScalar(1.6)
      p.checked = false
    }
    const wallFront = wall.position.x - wall.scale.x / 2
    let n = 0
    for (const p of ph) {
      if (!p.alive) continue
      const prev = p.pos.x
      p.pos.addScaledVector(p.v, dt)
      if (!p.checked && wall.visible && prev < wallFront && p.pos.x >= wallFront && Math.abs(p.pos.y - 0.35) < 0.55 && Math.abs(p.pos.z) < 0.5) {
        p.checked = true
        if (Math.random() > Math.pow(2, -dos_x / dos_hvl)) {
          p.alive = false
          continue
        }
      }
      const wp = worker.position
      if (p.pos.x > wp.x - 0.14 && p.pos.x < wp.x + 0.14 && p.pos.y > -0.2 && p.pos.y < 0.9 && Math.abs(p.pos.z) < 0.16) {
        p.alive = false
        workerHit = 1
        onHitWorker?.()
        continue
      }
      if (p.pos.distanceTo(dSrc.position) > 4.2 || p.pos.y < -0.2) {
        p.alive = false
        continue
      }
      tmp.position.copy(p.pos)
      tmp.scale.setScalar(1)
      tmp.updateMatrix()
      photons.setMatrixAt(n++, tmp.matrix)
    }
    photons.count = n
    photons.instanceMatrix.needsUpdate = true
    workerHit = Math.max(0, workerHit - dt * 5)
    skin.emissive.setRGB(workerHit * 0.5, workerHit * 0.35, 0)
  })

  setGeometry()

  return {
    ...st,
    setMode(mode) {
      pen.visible = mode === 'penetration'
      dos.visible = mode === 'dosimetry'
      if (mode === 'penetration') {
        st.controls.target.set(0, 0.35, 0)
      } else {
        st.controls.target.set(0, 0.35, 0)
      }
    },
    setType(t) {
      type = t
      halo.material.color.set(COLORS[t])
    },
    setFiring(v) {
      firing = v
    },
    burst(n = 24) {
      for (let i = 0; i < n; i++) setTimeout(spawn, i * 45)
    },
    setBarrier(id, on) {
      barriers[id].on = on
      barriers[id].mesh.visible = on
    },
    setDosimetry({ r, x, hvl, level }) {
      dos_r = r
      dos_x = x
      dos_hvl = hvl
      // level 0..1 → photon emission rate (activity)
      phRate = 60 + level * 160
      setGeometry()
    },
    setWorkerColor(color) {
      skin.color.set(color)
    },
    setRate(r) {
      rate = r
    }
  }
}
