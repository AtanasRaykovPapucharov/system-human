import * as THREE from 'three'
import { createStage, mat } from '../stage'
import { NDET_RING, RING_R } from 'src/lab/pet'

const C = new THREE.Vector3(0, 1.05, 0)
const S = 0.0105 // scene metres per cm (ring of 40 cm → 0.42 m)

/** PET ring with flashing crystals, lines of response and annihilation sparks. */
export function createPetScene(container) {
  const st = createStage(container, { position: [0.9, 1.55, 2.5], target: [0, 1.0, 0], maxDistance: 6, minDistance: 0.7, fov: 42 })
  const { scene, onTick } = st

  const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.MeshStandardMaterial({ color: '#1a333b', roughness: 0.95, transparent: true, opacity: 0.6 }))
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#eef2f4', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))
  housing.rotation.x = Math.PI / 2
  housing.position.copy(C)
  const front = new THREE.Mesh(new THREE.RingGeometry(0.47, 0.72, 96), new THREE.MeshStandardMaterial({ color: '#eef2f4', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }))
  front.position.set(C.x, C.y, 0.25)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 10, 96), new THREE.MeshStandardMaterial({ color: '#3fd9b8', emissive: '#3fd9b8', emissiveIntensity: 0.6 }))
  lip.position.set(C.x, C.y, 0.25)
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, C.y - 0.68, 0.5), mat.shell('#e8edf0'))
  base.position.set(0, (C.y - 0.68) / 2, 0)
  scene.add(housing, front, lip, base)

  // detector blocks (LSO crystals)
  const blockGeo = new THREE.BoxGeometry(0.035, 0.06, 0.22)
  const blockMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.2 })
  const blocks = new THREE.InstancedMesh(blockGeo, blockMat, NDET_RING)
  const tmp = new THREE.Object3D()
  const R = RING_R * S + 0.03
  const base3 = new THREE.Color('#2e4a52')
  const flash = new Float32Array(NDET_RING)
  for (let i = 0; i < NDET_RING; i++) {
    const a = (i / NDET_RING) * Math.PI * 2
    tmp.position.set(C.x + Math.cos(a) * R, C.y + Math.sin(a) * R, 0)
    tmp.rotation.set(0, 0, a)
    tmp.updateMatrix()
    blocks.setMatrixAt(i, tmp.matrix)
    blocks.setColorAt(i, base3)
  }
  scene.add(blocks)

  // couch + patient
  const couch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.035, 1.5), mat.dark('#2b3b42'))
  couch.position.set(0, C.y - 12 * S - 0.03, 0.3)
  scene.add(couch)
  const bodyShape = new THREE.Shape()
  bodyShape.absellipse(0, 0, 17 * S, 12 * S, 0, Math.PI * 2)
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 1.2, bevelEnabled: false, curveSegments: 48 })
  bodyGeo.translate(0, 0, -0.45)
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#9fdcd3', transparent: true, opacity: 0.13, depthWrite: false }))
  body.position.copy(C)
  scene.add(body)

  // image plane (reconstruction) in the ring
  const imgCanvas = document.createElement('canvas')
  imgCanvas.width = imgCanvas.height = 128
  const imgTex = new THREE.CanvasTexture(imgCanvas)
  imgTex.colorSpace = THREE.SRGBColorSpace
  const imgPlane = new THREE.Mesh(new THREE.PlaneGeometry(40 * S, 40 * S), new THREE.MeshBasicMaterial({ map: imgTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))
  imgPlane.position.set(C.x, C.y, 0.003)
  scene.add(imgPlane)

  // LOR lines
  const MAXL = 60
  const lPos = new Float32Array(MAXL * 6)
  const lCol = new Float32Array(MAXL * 6)
  const lGeo = new THREE.BufferGeometry()
  lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3))
  lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3))
  const lines = new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  scene.add(lines)
  const lorList = []
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAXL)
  sparks.frustumCulled = false
  sparks.count = 0
  scene.add(sparks)

  const col = new THREE.Color()
  const hl = new THREE.Color('#3fd9b8')
  onTick((dt) => {
    // fade LORs
    for (let i = lorList.length - 1; i >= 0; i--) {
      lorList[i].life -= dt * 1.6
      if (lorList[i].life <= 0) lorList.splice(i, 1)
    }
    let n = 0
    lorList.forEach((l, i) => {
      const k = Math.max(0, l.life)
      const c = l.random ? [1, 0.35, 0.4] : [0.35, 1, 0.85]
      lPos.set([l.ax, l.ay, 0, l.bx, l.by, 0], i * 6)
      lCol.set([c[0] * k, c[1] * k, c[2] * k, c[0] * k, c[1] * k, c[2] * k], i * 6)
      if (!l.random) {
        tmp.position.set(l.px, l.py, 0)
        tmp.scale.setScalar(0.6 + k)
        tmp.rotation.set(0, 0, 0)
        tmp.updateMatrix()
        sparks.setMatrixAt(n++, tmp.matrix)
      }
    })
    lGeo.setDrawRange(0, lorList.length * 2)
    lGeo.attributes.position.needsUpdate = true
    lGeo.attributes.color.needsUpdate = true
    sparks.count = n
    sparks.instanceMatrix.needsUpdate = true
    for (let i = 0; i < NDET_RING; i++) {
      flash[i] = Math.max(0, flash[i] - dt * 3)
      col.copy(base3).lerp(hl, flash[i])
      blocks.setColorAt(i, col)
    }
    blocks.instanceColor.needsUpdate = true
  })

  const idx = (a) => ((Math.round((a / (Math.PI * 2)) * NDET_RING) % NDET_RING) + NDET_RING) % NDET_RING

  return {
    ...st,
    /** Shows one detected coincidence (angles on the ring, emission point in cm). */
    showLor(lor) {
      if (lorList.length >= MAXL) lorList.shift()
      const r = RING_R * S
      lorList.push({
        ax: C.x + Math.cos(lor.a1) * r,
        ay: C.y + Math.sin(lor.a1) * r,
        bx: C.x + Math.cos(lor.a2) * r,
        by: C.y + Math.sin(lor.a2) * r,
        px: C.x + (lor.x || 0) * S,
        py: C.y + (lor.y || 0) * S,
        random: lor.random,
        life: 1
      })
      flash[idx(lor.a1)] = 1
      flash[idx(lor.a2)] = 1
    },
    setImage(srcCanvas) {
      const g = imgCanvas.getContext('2d')
      g.clearRect(0, 0, 128, 128)
      g.drawImage(srcCanvas, 0, 0, 128, 128)
      imgTex.needsUpdate = true
    }
  }
}
