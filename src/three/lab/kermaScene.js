import * as THREE from 'three'
import { createStage, mat } from '../stage'
import { MAX_DEPTH } from 'src/lab/kerma'

const S = 0.18 // scene units per cm of water
const L = MAX_DEPTH * S

function label(text, color = '#cfe9e4', scale = 0.32) {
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
  s.scale.set(scale, scale / 4, 1)
  return s
}

/**
 * Photons enter a block of water from the left. Each interaction (a kerma event,
 * yellow flash) launches an electron (cyan track) that carries the energy deeper
 * before depositing it – the reason the dose builds up behind the kerma.
 */
export function createKermaScene(container) {
  const st = createStage(container, { position: [0.55, 0.95, 2.9], target: [0.55, -0.42, 0], maxDistance: 6, minDistance: 0.8 })
  const { scene, onTick } = st

  const water = new THREE.Mesh(new THREE.BoxGeometry(L, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: '#2f86c9', transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false }))
  water.position.set(L / 2, 0, 0)
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(water.geometry), new THREE.LineBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.5 }))
  edges.position.copy(water.position)
  scene.add(water, edges)
  // surface
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))
  surf.rotation.y = Math.PI / 2
  scene.add(surf)
  // depth ruler
  for (let cm = 0; cm <= MAX_DEPTH; cm++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.004, cm % 2 ? 0.03 : 0.06, 0.004), new THREE.MeshBasicMaterial({ color: '#7fe6d6' }))
    tick.position.set(cm * S, -0.47, 0.46)
    scene.add(tick)
    if (cm % 2 === 0) {
      const l = label(`${cm} cm`)
      l.position.set(cm * S, -0.56, 0.46)
      scene.add(l)
    }
  }
  // source collimator on the left
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 32), mat.dark('#3a4a52'))
  head.rotation.z = Math.PI / 2
  head.position.set(-1.05, 0, 0)
  scene.add(head)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.9, 32, 1, true), mat.glow('#ffd166'))
  beam.rotation.z = Math.PI / 2
  beam.position.set(-0.45, 0, 0)
  beam.material.opacity = 0.06
  scene.add(beam)

  // probe slice
  const probe = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.92, 0.92), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.25, depthWrite: false }))
  scene.add(probe)
  const probeLabel = label('z', '#ffd166', 0.3)
  probeLabel.position.y = 0.55
  probe.add(probeLabel)

  // particles
  const tmp = new THREE.Object3D()
  const NP = 90
  const photonMesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.006, 0.07, 2, 6).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd166' }), NP)
  photonMesh.frustumCulled = false
  scene.add(photonMesh)
  const photons = Array.from({ length: NP }, () => ({ alive: false }))
  const NE = 70
  const SEG = 10
  const electrons = []
  for (let i = 0; i < NE; i++) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3))
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#5ef0ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    line.frustumCulled = false
    scene.add(line)
    electrons.push({ line, alive: false })
  }
  const FL = 50
  const flashMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe9a6', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), FL)
  flashMesh.frustumCulled = false
  scene.add(flashMesh)
  const flashes = []

  let beamDef = { mu: 0.049, R: 1.5 }
  let rate = 14
  let acc = 0
  let on = true

  function spawnPhoton() {
    const p = photons.find((q) => !q.alive)
    if (!p) return
    const r = Math.sqrt(Math.random()) * 0.3
    const a = Math.random() * Math.PI * 2
    p.alive = true
    p.x = -0.9
    p.y = Math.cos(a) * r
    p.z = Math.sin(a) * r
    // where it interacts (visual μ exaggerated ×4 so most photons interact within 10 cm)
    p.hit = (-Math.log(Math.max(1e-9, Math.random())) / (beamDef.mu * 4)) * S
    p.v = 2.4
  }
  function launchElectron(x, y, z) {
    const e = electrons.find((q) => !q.alive)
    if (!e) return
    const pos = e.line.geometry.attributes.position
    const len = beamDef.R * S
    let cx = x
    let cy = y
    let cz = z
    for (let s = 0; s <= SEG; s++) {
      pos.setXYZ(s, cx, cy, cz)
      cx += len / SEG
      cy += (Math.random() - 0.5) * len * 0.35
      cz += (Math.random() - 0.5) * len * 0.35
    }
    pos.needsUpdate = true
    e.alive = true
    e.t = 0
    e.line.geometry.setDrawRange(0, 1)
  }

  onTick((dt) => {
    if (on) {
      acc += dt * rate
      while (acc >= 1) {
        acc--
        spawnPhoton()
      }
    }
    let n = 0
    for (const p of photons) {
      if (!p.alive) continue
      p.x += p.v * dt
      if (p.x >= p.hit && p.x >= 0) {
        p.alive = false
        if (p.x <= L) {
          if (flashes.length >= FL) flashes.shift()
          flashes.push({ x: p.x, y: p.y, z: p.z, life: 0.4 })
          launchElectron(p.x, p.y, p.z)
        }
        continue
      }
      if (p.x > L + 0.4) {
        p.alive = false
        continue
      }
      tmp.position.set(p.x, p.y, p.z)
      tmp.scale.setScalar(1)
      tmp.updateMatrix()
      photonMesh.setMatrixAt(n++, tmp.matrix)
    }
    photonMesh.count = n
    photonMesh.instanceMatrix.needsUpdate = true
    for (const e of electrons) {
      if (!e.alive) continue
      e.t += dt
      const grow = Math.min(1, e.t / 0.45)
      e.line.geometry.setDrawRange(0, Math.max(2, Math.ceil(grow * (SEG + 1))))
      e.line.material.opacity = e.t < 0.45 ? 0.95 : Math.max(0, 0.95 - (e.t - 0.45) * 0.9)
      if (e.t > 1.5) {
        e.alive = false
        e.line.material.opacity = 0
      }
    }
    let f = 0
    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life -= dt
      if (flashes[i].life <= 0) flashes.splice(i, 1)
    }
    for (const fl of flashes) {
      tmp.position.set(fl.x, fl.y, fl.z)
      tmp.scale.setScalar(0.5 + fl.life * 2)
      tmp.updateMatrix()
      flashMesh.setMatrixAt(f++, tmp.matrix)
    }
    flashMesh.count = f
    flashMesh.instanceMatrix.needsUpdate = true
  })

  return {
    ...st,
    setBeam(b) {
      beamDef = b
    },
    setProbe(zcm) {
      probe.position.set(zcm * S, 0, 0)
    },
    setRunning(v) {
      on = v
    }
  }
}
