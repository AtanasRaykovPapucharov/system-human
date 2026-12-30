import * as THREE from 'three'
import { createStage, mat } from '../stage'
import { regionAt } from 'src/lab/detectors'

/**
 * Detector models: gas-filled tube (ion chamber → proportional → GM), scintillator + PMT,
 * semiconductor, TLD reader, radiochromic film and a water calorimeter.
 */
export function createDetectorScene(container, { onPulse } = {}) {
  const st = createStage(container, { position: [0.2, 0.9, 2.5], target: [0, 0.05, 0], maxDistance: 6, minDistance: 0.8 })
  const { scene, onTick } = st
  const groups = {}
  const tmp = new THREE.Object3D()

  // ── gas-filled tube ───────────────────────────────────────
  const gas = new THREE.Group()
  groups.gas = gas
  const TUBE_R = 0.35
  const TUBE_L = 1.4
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(TUBE_R, TUBE_R, TUBE_L, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe9e4', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, metalness: 0.3, roughness: 0.2 }))
  tube.rotation.z = Math.PI / 2
  const rings = [-TUBE_L / 2, TUBE_L / 2].map((x) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(TUBE_R, 0.012, 8, 48), mat.dark('#8aa0a8'))
    r.rotation.y = Math.PI / 2
    r.position.x = x
    return r
  })
  const wireMat = new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ffb300', emissiveIntensity: 0.1 })
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, TUBE_L, 8), wireMat)
  wire.rotation.z = Math.PI / 2
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, TUBE_L, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
  glow.rotation.z = Math.PI / 2
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), mat.dark('#3a4a52'))
  cap.rotation.z = Math.PI / 2
  cap.position.x = TUBE_L / 2 + 0.1
  gas.add(tube, ...rings, wire, glow, cap)
  const NPAIR = 160
  const eMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: '#5ec8ff' }), NPAIR * 3)
  const iMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff7a7a' }), NPAIR)
  eMesh.frustumCulled = iMesh.frustumCulled = false
  gas.add(eMesh, iMesh)
  const trackMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
  const trackGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()])
  const track = new THREE.Line(trackGeo, trackMat)
  gas.add(track)
  let electrons = []
  let ions = []
  let voltage = 300
  let discharge = 0
  let gmTriggered = false

  function fireGas(type) {
    // particle track: α short and dense, β long and sparse
    const x0 = (Math.random() - 0.5) * 0.8
    let a
    let b
    let n
    if (type === 'alpha') {
      a = new THREE.Vector3(x0, TUBE_R, 0.05)
      b = new THREE.Vector3(x0 + 0.05, TUBE_R - 0.22, 0)
      n = 120
    } else {
      a = new THREE.Vector3(x0 - 0.3, TUBE_R, 0.12)
      b = new THREE.Vector3(x0 + 0.3, -TUBE_R, -0.12)
      n = 14
    }
    trackGeo.setFromPoints([a, b])
    trackMat.opacity = 1
    trackMat.color.set(type === 'alpha' ? '#ff6b6b' : '#9fe8ff')
    const recomb = voltage < 120 ? Math.exp(-voltage / 30) : 0
    gmTriggered = false
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, Math.random())
      p.y += (Math.random() - 0.5) * 0.02
      p.z += (Math.random() - 0.5) * 0.02
      const dies = Math.random() < recomb
      electrons.push({ p: p.clone(), dies, life: dies ? 0.3 + Math.random() * 0.4 : 9, gen: 0 })
      ions.push({ p: p.clone(), dies, life: dies ? 0.3 + Math.random() * 0.4 : 9 })
    }
  }
  const radial = new THREE.Vector3()
  function tickGas(dt) {
    const reg = regionAt(voltage).id
    const speed = 0.15 + voltage / 600
    const next = []
    for (const e of electrons) {
      e.life -= dt
      if (e.life <= 0) continue
      radial.set(0, e.p.y, e.p.z)
      const r = radial.length()
      if (r < 0.015) {
        // reached the anode
        if (reg === 'gm' || reg === 'discharge' || reg === 'limited') {
          if (!gmTriggered && reg !== 'limited') {
            gmTriggered = true
            discharge = 1
            onPulse?.()
          }
        } else if (e.gen === 0 && (reg === 'prop' || reg === 'limited')) {
          onPulse?.()
        }
        continue
      }
      radial.normalize()
      e.p.addScaledVector(radial, -speed * dt * (1 + 0.04 / Math.max(r, 0.03)))
      // avalanche near the wire in the proportional region
      if ((reg === 'prop' || reg === 'limited') && r < 0.08 && e.gen < 2 && Math.random() < dt * 25 && electrons.length + next.length < NPAIR * 3 - 2) {
        next.push({ p: e.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.03)), dies: false, life: 9, gen: e.gen + 1 })
      }
      next.push(e)
    }
    electrons = next.slice(0, NPAIR * 3)
    ions = ions.filter((i) => {
      i.life -= dt
      if (i.life <= 0) return false
      radial.set(0, i.p.y, i.p.z)
      if (radial.length() > TUBE_R - 0.01) return false
      radial.normalize()
      i.p.addScaledVector(radial, speed * 0.12 * dt)
      return true
    })
    let n = 0
    for (const e of electrons) {
      tmp.position.copy(e.p)
      tmp.scale.setScalar(1)
      tmp.updateMatrix()
      eMesh.setMatrixAt(n++, tmp.matrix)
    }
    eMesh.count = n
    eMesh.instanceMatrix.needsUpdate = true
    let m = 0
    for (const i of ions.slice(0, NPAIR)) {
      tmp.position.copy(i.p)
      tmp.updateMatrix()
      iMesh.setMatrixAt(m++, tmp.matrix)
    }
    iMesh.count = m
    iMesh.instanceMatrix.needsUpdate = true
    trackMat.opacity = Math.max(0, trackMat.opacity - dt * 1.2)
    if (reg === 'discharge') discharge = Math.max(discharge, 0.6 + Math.random() * 0.4)
    glow.material.opacity = discharge * 0.55
    wireMat.emissiveIntensity = 0.1 + discharge * 3
    discharge = Math.max(0, discharge - dt * 2.5)
  }

  // ── scintillator + PMT ────────────────────────────────────
  const scint = new THREE.Group()
  groups.scint = scint
  const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 40), new THREE.MeshStandardMaterial({ color: '#a8f0ff', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }))
  crystal.rotation.z = Math.PI / 2
  crystal.position.x = -0.65
  const pmt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.0, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#d9e2e6', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }))
  pmt.rotation.z = Math.PI / 2
  pmt.position.x = 0.07
  const cathode = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.01, 32), new THREE.MeshStandardMaterial({ color: '#c58b3a', metalness: 0.6, roughness: 0.3 }))
  cathode.rotation.z = Math.PI / 2
  cathode.position.x = -0.42
  scint.add(crystal, pmt, cathode)
  const dynodes = []
  const dynOff = mat.dark('#8aa0a8')
  const dynOn = new THREE.MeshStandardMaterial({ color: '#5ec8ff', emissive: '#5ec8ff', emissiveIntensity: 0.8 })
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.14), dynOff)
    d.position.set(-0.3 + i * 0.09, i % 2 ? -0.09 : 0.09, 0)
    d.rotation.z = i % 2 ? 0.5 : -0.5
    scint.add(d)
    dynodes.push(d)
  }
  const anode = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.16), mat.dark('#ffd166'))
  anode.position.x = 0.48
  scint.add(anode)
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#d6f6ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
  scint.add(flash)
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshBasicMaterial({ color: '#5ec8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
  scint.add(cloud)
  const gammaLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.65, 0.8, 0), new THREE.Vector3(-0.65, 0, 0)]), new THREE.LineBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0 }))
  scint.add(gammaLine)
  let scT = -1
  function fireScint() {
    scT = 0
    flash.position.set(-0.65 + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.15, 0)
    gammaLine.geometry.setFromPoints([new THREE.Vector3(flash.position.x, 0.8, 0), flash.position])
  }
  function tickScint(dt) {
    if (scT < 0) return
    scT += dt
    gammaLine.material.opacity = Math.max(0, 1 - scT * 3)
    flash.material.opacity = scT < 0.4 ? Math.max(0, 1 - scT * 2.5) : 0
    flash.scale.setScalar(1 + scT * 6)
    // electron cloud hopping through the dynodes, growing each stage
    const k = (scT - 0.25) / 0.12
    if (k >= 0 && k < dynodes.length + 1) {
      const i = Math.min(dynodes.length - 1, Math.floor(k))
      const target = k >= dynodes.length ? anode.position : dynodes[i].position
      cloud.position.lerp(target, 0.35)
      cloud.material.opacity = 0.9
      cloud.scale.setScalar(1 + i * 0.6)
      dynodes.forEach((d, j) => (d.material = j === i ? dynOn : dynOff))
    } else if (k >= dynodes.length + 1) {
      cloud.material.opacity = 0
      dynodes.forEach((d) => (d.material = dynOff))
      scT = -1
      onPulse?.()
    } else cloud.position.copy(cathode.position)
  }

  // ── semiconductor ─────────────────────────────────────────
  const semi = new THREE.Group()
  groups.semi = semi
  const pLayer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.6), new THREE.MeshStandardMaterial({ color: '#6b7fd6', transparent: true, opacity: 0.55 }))
  pLayer.position.y = -0.2
  const depl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: '#cfe9e4', transparent: true, opacity: 0.2, depthWrite: false }))
  const nLayer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.6), new THREE.MeshStandardMaterial({ color: '#d67f6b', transparent: true, opacity: 0.55 }))
  nLayer.position.y = 0.2
  semi.add(pLayer, depl, nLayer)
  const carriers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: false }), 120)
  carriers.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(120 * 3), 3)
  carriers.frustumCulled = false
  semi.add(carriers)
  let pairs = []
  function fireSemi() {
    const x = (Math.random() - 0.5) * 0.6
    for (let i = 0; i < 30; i++) {
      const p = new THREE.Vector3(x + (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.3)
      pairs.push({ p: p.clone(), dir: 1, life: 1 }, { p: p.clone(), dir: -1, life: 1 })
    }
    onPulse?.()
  }
  const cE = new THREE.Color('#5ec8ff')
  const cH = new THREE.Color('#ff7a7a')
  function tickSemi(dt) {
    pairs = pairs.filter((q) => (q.life -= dt) > 0)
    let n = 0
    for (const q of pairs.slice(0, 120)) {
      q.p.y += q.dir * dt * (q.dir > 0 ? 0.5 : 0.25)
      tmp.position.copy(q.p)
      tmp.updateMatrix()
      carriers.setMatrixAt(n, tmp.matrix)
      carriers.setColorAt(n, q.dir > 0 ? cE : cH)
      n++
    }
    carriers.count = n
    carriers.instanceMatrix.needsUpdate = true
    carriers.instanceColor.needsUpdate = true
  }

  // ── TLD reader ────────────────────────────────────────────
  const tld = new THREE.Group()
  groups.tld = tld
  const heater = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), new THREE.MeshStandardMaterial({ color: '#3a4a52', emissive: '#ff4d2e', emissiveIntensity: 0 }))
  heater.position.y = -0.2
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), new THREE.MeshStandardMaterial({ color: '#f4f1ea', emissive: '#9fd3ff', emissiveIntensity: 0 }))
  chip.position.y = -0.16
  const tldPmt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 32), mat.shell('#dfe5e8'))
  tldPmt.position.y = 0.4
  const tldLight = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#9fd3ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))
  tldLight.position.y = 0.05
  tld.add(heater, chip, tldPmt, tldLight)
  let tldLevel = 0
  let heat = 0

  // ── film ──────────────────────────────────────────────────
  const film = new THREE.Group()
  groups.film = film
  const slabMat = new THREE.MeshStandardMaterial({ color: '#e8dcc0', transparent: true, opacity: 0.55 })
  const slabA = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.8), slabMat)
  slabA.position.y = 0.08
  const slabB = slabA.clone()
  slabB.position.y = -0.08
  const filmMat = new THREE.MeshStandardMaterial({ color: '#f2e7a8', roughness: 0.5 })
  const filmSheet = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.006, 0.55), filmMat)
  film.add(slabA, slabB, filmSheet)
  const filmCanvas = document.createElement('canvas')
  filmCanvas.width = filmCanvas.height = 128
  const filmTex = new THREE.CanvasTexture(filmCanvas)
  filmMat.map = filmTex

  // ── calorimeter ───────────────────────────────────────────
  const calo = new THREE.Group()
  groups.calo = calo
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: '#dfe5e8', transparent: true, opacity: 0.18, depthWrite: false }))
  const waterCube = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.45), new THREE.MeshStandardMaterial({ color: '#2f86c9', transparent: true, opacity: 0.4, depthWrite: false }))
  const probeGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 12), mat.glass('#ffffff', 0.5))
  probeGlass.position.y = 0.1
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshStandardMaterial({ color: '#ff6b6b', emissive: '#ff3d3d', emissiveIntensity: 0.2 }))
  bead.position.y = -0.15
  calo.add(box, waterCube, probeGlass, bead)

  Object.values(groups).forEach((g) => scene.add(g))
  let current = 'gas'
  function show(model) {
    current = model
    Object.entries(groups).forEach(([k, g]) => (g.visible = k === model))
  }
  show('gas')

  onTick((dt) => {
    if (current === 'gas') tickGas(dt)
    else if (current === 'scint') tickScint(dt)
    else if (current === 'semi') tickSemi(dt)
    else if (current === 'tld') {
      heat = Math.max(0, heat - dt * 0.25)
      heater.material.emissiveIntensity = heat * 1.5
      const glowI = heat > 0 ? Math.sin(Math.min(1, 1 - heat) * Math.PI) * tldLevel : 0
      chip.material.emissiveIntensity = glowI * 2
      tldLight.material.opacity = glowI * 0.5
    } else if (current === 'calo') {
      bead.material.emissiveIntensity = Math.max(0.2, bead.material.emissiveIntensity - dt)
    }
  })

  return {
    ...st,
    show,
    setVoltage(v) {
      voltage = v
    },
    fire(kind) {
      if (current === 'gas') fireGas(kind)
      else if (current === 'scint') fireScint()
      else if (current === 'semi') fireSemi()
      else if (current === 'tld') heat = 1
      else if (current === 'calo') bead.material.emissiveIntensity = 2.5
    },
    setTldDose(v) {
      tldLevel = Math.min(1, v)
    },
    /** paints a film with the dose of a square field (darkness from net OD) */
    setFilm(od) {
      const g = filmCanvas.getContext('2d')
      g.fillStyle = '#f2e7a8'
      g.fillRect(0, 0, 128, 128)
      const grad = g.createRadialGradient(64, 64, 10, 64, 64, 58)
      const shade = Math.max(0, Math.min(1, od / 0.7))
      const c = `rgba(${Math.round(30 + 20 * (1 - shade))},${Math.round(60 + 60 * (1 - shade))},${Math.round(80 + 40 * (1 - shade))},${shade})`
      grad.addColorStop(0, c)
      grad.addColorStop(0.75, c)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = grad
      g.fillRect(16, 16, 96, 96)
      filmTex.needsUpdate = true
    }
  }
}
