import * as THREE from 'three'
import { createStage, mat } from '../stage'
import { materialById } from 'src/data/dosimetry'

const CM = 0.01 // scene metres per cm
const SSD = 100

/**
 * Linac head above a scanning water phantom (or a slab phantom). The ionisation
 * chamber rides on the scanner arm; a vertical dose map is shown in the beam plane.
 */
export function createPhantomScene(container) {
  const st = createStage(container, { position: [0.95, 0.42, 1.2], target: [0, -0.06, 0], maxDistance: 4, minDistance: 0.4, fov: 42 })
  const { scene, onTick } = st

  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), new THREE.MeshStandardMaterial({ color: '#1a333b', roughness: 0.95, transparent: true, opacity: 0.6 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.95
  scene.add(floor)

  // linac head (source at SSD = 100 cm above the water surface)
  const head = new THREE.Group()
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.5), mat.shell('#f3f6f7'))
  housing.position.y = 0.72
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.1, 32), mat.dark('#30414a'))
  collar.position.y = 0.5
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.025, 0.51), new THREE.MeshStandardMaterial({ color: '#46d4c0', emissive: '#11a08f', emissiveIntensity: 0.6 }))
  accent.position.y = 0.55
  head.add(housing, collar, accent)
  // electron applicator (cone) – only for electron beams
  const applicator = new THREE.Group()
  const appMat = mat.dark('#5d6672')
  for (const [x, z, w, d] of [
    [0, 0.07, 0.15, 0.01],
    [0, -0.07, 0.15, 0.01],
    [0.07, 0, 0.01, 0.15],
    [-0.07, 0, 0.01, 0.15]
  ]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, d), appMat)
    plate.position.set(x, 0.05, z)
    applicator.add(plate)
  }
  const rods = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.4, 0.012), appMat)
  rods.position.set(0.075, 0.25, 0.075)
  applicator.add(rods, rods.clone().translateX(-0.15), rods.clone().translateZ(-0.15))
  head.add(applicator)
  scene.add(head)

  // beam frustum from the source (y = 1.0) through the field at the surface
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  let beam = null
  function setBeamShape(fs, kind) {
    if (beam) {
      scene.remove(beam)
      beam.geometry.dispose()
    }
    const top = kind === 'electron' ? 0.05 : 0.5
    const depth = 0.45
    const half = (fs / 2) * CM
    const kTop = (SSD - top / CM) / SSD
    const kBot = (SSD + depth / CM) / SSD
    const g = new THREE.BufferGeometry()
    const ht = half * kTop
    const hb = half * kBot
    const v = [
      [-ht, top, -ht], [ht, top, -ht], [ht, top, ht], [-ht, top, ht],
      [-hb, -depth, -hb], [hb, -depth, -hb], [hb, -depth, hb], [-hb, -depth, hb]
    ]
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3))
    g.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7])
    beam = new THREE.Mesh(g, beamMat)
    beamMat.color.set(kind === 'electron' ? '#5ec8ff' : '#ffd166')
    scene.add(beam)
    applicator.visible = kind === 'electron'
  }

  // water tank
  const tank = new THREE.Group()
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.52), new THREE.MeshStandardMaterial({ color: '#dff6f2', transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false }))
  glass.position.y = -0.22
  const glassEdges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: '#bfeee6', transparent: true, opacity: 0.6 }))
  glassEdges.position.copy(glass.position)
  const water = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: '#2f86c9', transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }))
  water.position.y = -0.225
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), new THREE.MeshStandardMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }))
  surface.rotation.x = -Math.PI / 2
  const lift = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.42), mat.shell('#dfe5e8'))
  lift.position.y = -0.7
  // scanner: rails, bridge, arm and chamber
  const railGeo = new THREE.BoxGeometry(0.62, 0.015, 0.02)
  const railA = new THREE.Mesh(railGeo, mat.dark('#8aa0a8'))
  railA.position.set(0, 0.04, 0.26)
  const railB = railA.clone()
  railB.position.z = -0.26
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.54), mat.dark('#3a4a52'))
  bridge.position.y = 0.055
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1, 0.008), mat.dark('#5d6672'))
  const chamber = new THREE.Group()
  const thimble = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.018, 4, 12), new THREE.MeshStandardMaterial({ color: '#1f2a30', roughness: 0.4 }))
  thimble.rotation.x = Math.PI / 2
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.04, 8), mat.dark('#8aa0a8'))
  stem.rotation.x = Math.PI / 2
  stem.position.z = 0.028
  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.85 }))
  chamber.add(thimble, stem, marker)
  tank.add(glass, glassEdges, water, surface, lift, railA, railB, bridge, arm, chamber)
  scene.add(tank)

  // vertical dose map in the beam plane (x–depth)
  const mapCanvas = document.createElement('canvas')
  mapCanvas.width = 120
  mapCanvas.height = 120
  const mapTex = new THREE.CanvasTexture(mapCanvas)
  mapTex.colorSpace = THREE.SRGBColorSpace
  const mapPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: mapTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  mapPlane.position.set(0, -0.2, 0)
  mapPlane.renderOrder = 2
  tank.add(mapPlane)

  // slab phantom
  const slabs = new THREE.Group()
  scene.add(slabs)

  let target = new THREE.Vector3(0, -0.1, 0)
  const cur = new THREE.Vector3(0, -0.1, 0)
  function placeChamber(p) {
    chamber.position.copy(p)
    bridge.position.x = p.x
    arm.position.set(p.x, (0.055 + p.y) / 2, 0)
    arm.scale.y = Math.max(0.01, 0.055 - p.y)
  }
  onTick((dt) => {
    cur.lerp(target, Math.min(1, dt * 10))
    placeChamber(cur)
    marker.material.opacity = 0.5 + 0.4 * Math.sin(performance.now() / 180)
  })

  return {
    ...st,
    setBeam(fs, kind) {
      setBeamShape(fs, kind)
    },
    /** chamber position: x off-axis and depth d in cm */
    setChamber(xcm, dcm, immediate = false) {
      target = new THREE.Vector3(xcm * CM, -dcm * CM, 0)
      if (immediate) cur.copy(target)
    },
    setMode(m) {
      const tankMode = m !== 'slab'
      water.visible = surface.visible = glass.visible = glassEdges.visible = mapPlane.visible = tankMode
      railA.visible = railB.visible = bridge.visible = arm.visible = tankMode
      slabs.visible = !tankMode
    },
    setSlabs(layers) {
      slabs.clear()
      let z = 0
      const all = [...layers, { material: 'water', thick: Math.max(4, 30 - layers.reduce((s, l) => s + l.thick, 0)) }]
      for (const l of all) {
        const m = materialById[l.material]
        const h = l.thick * CM
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, h - 0.002, 0.3), new THREE.MeshStandardMaterial({ color: m.color, transparent: true, opacity: 0.55, roughness: 0.4, depthWrite: false }))
        box.position.y = -z - h / 2
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }))
        e.position.copy(box.position)
        slabs.add(box, e)
        z += h
      }
    },
    /** dose map image: canvas covering x −20..20 cm, depth 0..40 cm */
    setDoseMap(src) {
      const g = mapCanvas.getContext('2d')
      g.clearRect(0, 0, 120, 120)
      g.drawImage(src, 0, 0, 120, 120)
      mapTex.needsUpdate = true
    }
  }
}
