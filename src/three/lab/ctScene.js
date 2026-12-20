import * as THREE from 'three'
import { createStage, mat } from '../stage'

const C = new THREE.Vector3(0, 1.05, 0) // bore centre

/** CT gantry with rotating tube/detector, fan beam, couch and the live slice image. */
export function createCtScene(container) {
  const st = createStage(container, { position: [2.1, 1.75, 3.1], target: [0, 1.0, 0.1], maxDistance: 7, fov: 40 })
  const { scene, onTick } = st

  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: '#1a333b', roughness: 0.95, transparent: true, opacity: 0.6 }))
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)

  // housing: a thick ring with a front cover cut-out
  const housing = new THREE.Group()
  housing.position.copy(C)
  scene.add(housing)
  const outerShape = new THREE.Shape()
  outerShape.moveTo(-1.0, -1.05)
  outerShape.lineTo(1.0, -1.05)
  outerShape.lineTo(1.0, 0.75)
  outerShape.quadraticCurveTo(1.0, 1.0, 0.75, 1.0)
  outerShape.lineTo(-0.75, 1.0)
  outerShape.quadraticCurveTo(-1.0, 1.0, -1.0, 0.75)
  outerShape.closePath()
  const hole = new THREE.Path()
  hole.absarc(0, 0, 0.4, 0, Math.PI * 2, true)
  outerShape.holes.push(hole)
  const shellGeo = new THREE.ExtrudeGeometry(outerShape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 64 })
  shellGeo.translate(0, 0, -0.25)
  const shell = new THREE.Mesh(shellGeo, new THREE.MeshStandardMaterial({ color: '#eef2f4', roughness: 0.35, transparent: true, opacity: 0.2, depthWrite: false }))
  housing.add(shell)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.018, 12, 96), new THREE.MeshStandardMaterial({ color: '#46d4c0', emissive: '#11a08f', emissiveIntensity: 0.8 }))
  lip.position.z = 0.28
  housing.add(lip)

  // rotating assembly
  const rotor = new THREE.Group()
  housing.add(rotor)
  const tube = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.24), mat.dark('#5a6b72'))
  tube.position.y = 0.72
  const anode = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 20), mat.dark('#c9a24a'))
  anode.rotation.x = Math.PI / 2
  anode.position.y = 0.72
  rotor.add(tube, anode)
  const DET = 40
  const detGeo = new THREE.BoxGeometry(0.035, 0.05, 0.2)
  const detMat = new THREE.MeshStandardMaterial({ color: '#3b4a52', emissive: '#46d4c0', emissiveIntensity: 0 })
  const dets = new THREE.InstancedMesh(detGeo, detMat, DET)
  const tmp = new THREE.Object3D()
  const span = 0.95 // radians of the detector arc (centred on the tube focus)
  for (let i = 0; i < DET; i++) {
    const a = -span / 2 + (i / (DET - 1)) * span
    // arc of radius 1.4 around the focus at y = 0.72
    tmp.position.set(Math.sin(a) * 1.4, 0.72 - Math.cos(a) * 1.4, 0)
    tmp.rotation.set(0, 0, a)
    tmp.updateMatrix()
    dets.setMatrixAt(i, tmp.matrix)
  }
  rotor.add(dets)
  // fan beam
  const fanGeo = new THREE.BufferGeometry()
  const fanPts = [0, 0.72, 0]
  for (let i = 0; i <= 24; i++) {
    const a = -span / 2 + (i / 24) * span
    fanPts.push(Math.sin(a) * 1.38, 0.72 - Math.cos(a) * 1.38, 0)
  }
  const fanIdx = []
  for (let i = 1; i <= 24; i++) fanIdx.push(0, i, i + 1)
  fanGeo.setAttribute('position', new THREE.Float32BufferAttribute(fanPts, 3))
  fanGeo.setIndex(fanIdx)
  const fanMat = new THREE.MeshBasicMaterial({ color: '#5ec8ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  const fan = new THREE.Mesh(fanGeo, fanMat)
  rotor.add(fan)

  // couch + patient
  const couch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 2.4), mat.dark('#2b3b42'))
  couch.position.set(0, C.y - 0.15, 0.7)
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.4, C.y - 0.2, 0.9), mat.shell('#e8edf0'))
  base.position.set(0, (C.y - 0.2) / 2, 1.35)
  scene.add(couch, base)
  const bodyShape = new THREE.Shape()
  bodyShape.absellipse(0, 0, 0.17, 0.125, 0, Math.PI * 2)
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 1.5, bevelEnabled: false, curveSegments: 48 })
  bodyGeo.translate(0, 0, -0.6)
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#9fdcd3', transparent: true, opacity: 0.16, depthWrite: false }))
  body.position.set(0, C.y - 0.005, 0)
  scene.add(body)

  // live slice (reconstruction) in the scan plane
  const sliceCanvas = document.createElement('canvas')
  sliceCanvas.width = sliceCanvas.height = 128
  const sliceTex = new THREE.CanvasTexture(sliceCanvas)
  sliceTex.colorSpace = THREE.SRGBColorSpace
  const slice = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: sliceTex, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }))
  slice.position.copy(C)
  slice.position.z = 0.002
  slice.renderOrder = 4
  scene.add(slice)

  let angle = 0
  let spinning = false
  let speed = 0
  onTick((dt) => {
    speed += ((spinning ? 1 : 0) - speed) * Math.min(1, dt * 3)
    angle += dt * speed * 2.2
    rotor.rotation.z = angle
    fanMat.opacity = spinning ? 0.16 : speed * 0.12
    detMat.emissiveIntensity = spinning ? 0.6 + Math.sin(angle * 20) * 0.2 : 0
  })

  return {
    ...st,
    setSpinning(v) {
      spinning = v
    },
    /** Shows an image (canvas) in the scan plane. */
    setSlice(srcCanvas) {
      const g = sliceCanvas.getContext('2d')
      g.clearRect(0, 0, 128, 128)
      g.drawImage(srcCanvas, 0, 0, 128, 128)
      sliceTex.needsUpdate = true
    }
  }
}
