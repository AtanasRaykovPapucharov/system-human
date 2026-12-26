import * as THREE from 'three'
import { createStage, mat } from '../stage'

const PIVOT = new THREE.Vector3(0, 1.1, 0) // C-arm rotation axis (through the breast support)

/** Mammography unit: column, rotating C-arm with tube, compression paddle, detector and breast. */
export function createMammoScene(container) {
  const st = createStage(container, { position: [1.7, 1.55, 2.1], target: [0, 1.2, -0.15], maxDistance: 5, minDistance: 0.6, fov: 40 })
  const { scene, onTick } = st

  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshStandardMaterial({ color: '#1a333b', roughness: 0.95, transparent: true, opacity: 0.6 }))
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const column = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.0, 0.3), mat.shell('#eef2f4'))
  column.position.set(0, 1.0, -0.42)
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.6), mat.shell('#dfe5e8'))
  foot.position.set(0, 0.025, -0.35)
  scene.add(column, foot)

  const arm = new THREE.Group()
  arm.position.copy(PIVOT)
  scene.add(arm)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.12), mat.shell('#f5f7f8'))
  spine.position.set(0, 0.2, -0.24)
  const tube = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.34), mat.shell('#f5f7f8'))
  tube.position.set(0, 0.62, -0.08)
  const tubeAccent = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.02, 0.35), new THREE.MeshStandardMaterial({ color: '#ff9eb5', emissive: '#ff6b8a', emissiveIntensity: 0.4 }))
  tubeAccent.position.set(0, 0.54, -0.08)
  const detector = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.26), mat.dark('#2b3b42'))
  detector.position.set(0, -0.03, -0.06)
  const detTop = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), new THREE.MeshBasicMaterial({ color: '#0d1a1f' }))
  detTop.rotation.x = -Math.PI / 2
  detTop.position.set(0, 0.0005, -0.06)
  arm.add(spine, tube, tubeAccent, detector, detTop)

  // compression paddle (moves) + breast (squashed half-ellipsoid on the detector)
  const paddle = new THREE.Group()
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.24), mat.glass('#cfeee9', 0.35))
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.008), mat.glass('#cfeee9', 0.5))
  lip.position.set(0, 0.022, -0.18 + 0.06)
  plate.position.z = -0.06
  paddle.add(plate, lip)
  arm.add(paddle)
  const breastGeo = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2)
  breastGeo.rotateX(Math.PI / 2) // dome pointing towards +z (nipple)
  const breast = new THREE.Mesh(breastGeo, new THREE.MeshStandardMaterial({ color: '#f2c6b4', roughness: 0.55, transparent: true, opacity: 0.9 }))
  arm.add(breast)
  // chest wall / face shield of the patient side
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), mat.glass('#9fdcd3', 0.12))
  shield.position.set(0, 0.22, -0.19)
  arm.add(shield)

  // x-ray cone from the focal spot to the detector
  const coneGeo = new THREE.ConeGeometry(0.15, 0.6, 4, 1, true)
  coneGeo.rotateY(Math.PI / 4)
  const coneMat = new THREE.MeshBasicMaterial({ color: '#ffd8e2', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  const cone = new THREE.Mesh(coneGeo, coneMat)
  cone.position.set(0, 0.3, -0.08)
  arm.add(cone)

  // the detector shows the latest image
  const imgCanvas = document.createElement('canvas')
  imgCanvas.width = 180
  imgCanvas.height = 220
  const imgTex = new THREE.CanvasTexture(imgCanvas)
  imgTex.colorSpace = THREE.SRGBColorSpace
  detTop.material.map = imgTex
  detTop.material.color.set('#ffffff')
  detTop.material.needsUpdate = true

  let thickness = 0.07
  let targetT = 0.07
  let angle = 0
  let targetAngle = 0
  let beam = 0
  function placeBreast() {
    const t = thickness
    paddle.position.y = t + 0.004
    // volume-preserving squash: thinner → wider footprint
    const spread = Math.sqrt(0.07 / t)
    breast.scale.set(0.085 * spread, t / 2, 0.075 * spread)
    breast.position.set(0, t / 2, -0.17)
  }
  placeBreast()

  onTick((dt) => {
    thickness += (targetT - thickness) * Math.min(1, dt * 4)
    angle += (targetAngle - angle) * Math.min(1, dt * 3)
    arm.rotation.z = angle
    placeBreast()
    beam = Math.max(0, beam - dt * 1.5)
    coneMat.opacity = beam * 0.35
    tubeAccent.material.emissiveIntensity = 0.4 + beam * 2
  })

  return {
    ...st,
    setThickness(cm) {
      targetT = cm / 100
    },
    setView(view) {
      targetAngle = view === 'MLO' ? (-45 * Math.PI) / 180 : 0
    },
    flash() {
      beam = 1
    },
    setImage(src) {
      imgCanvas.getContext('2d').drawImage(src, 0, 0, 180, 220)
      imgTex.needsUpdate = true
    }
  }
}
