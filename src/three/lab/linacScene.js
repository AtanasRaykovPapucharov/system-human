import * as THREE from 'three'
import { createStage, mat } from '../stage'
import { jet } from 'src/composables/useLab'

const CM = 0.01 // scene units are metres
const ISO = new THREE.Vector3(0, 1.2, 0)
const SAD = 1.0

/** Frustum from the source point to a plane beyond the isocentre. */
function beamGeometry(widthAtIso, lengthZ) {
  const g = new THREE.BufferGeometry()
  const far = SAD + 0.45 // distance from source to far plane
  const k = far / SAD
  const hw = (widthAtIso / 2) * k
  const hz = (lengthZ / 2) * k
  const src = [0, 0, 0]
  const v = [src, [-hw, -far, -hz], [hw, -far, -hz], [hw, -far, hz], [-hw, -far, hz]]
  const idx = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]
  g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function createLinacScene(container) {
  const st = createStage(container, { position: [2.9, 2.3, 3.4], target: [0, 1.0, -0.3], maxDistance: 8, fov: 40 })
  const { scene, onTick } = st

  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), new THREE.MeshStandardMaterial({ color: '#1a333b', roughness: 0.95, transparent: true, opacity: 0.6 }))
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const grid = new THREE.GridHelper(6, 30, '#2c5a5f', '#1d3d44')
  grid.position.y = 0.001
  grid.material.transparent = true
  grid.material.opacity = 0.4
  scene.add(grid)

  // stand with rotating drum
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.5), mat.shell('#e8edf0'))
  stand.position.set(0, 1.05, -1.42)
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 16, 64), mat.dark('#46d4c0'))
  drumRing.position.set(0, ISO.y, -1.14)
  scene.add(stand, drumRing)

  // gantry (rotates about z through the isocentre)
  const gantry = new THREE.Group()
  gantry.position.copy(ISO)
  scene.add(gantry)
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.12, 48), mat.shell('#f3f6f7'))
  drum.rotation.x = Math.PI / 2
  drum.position.z = -1.1
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 1.05), mat.shell('#f3f6f7'))
  arm.position.set(0, 0.86, -0.6)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.5), mat.shell('#f3f6f7'))
  head.position.set(0, 0.78, -0.02)
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.03, 0.51), new THREE.MeshStandardMaterial({ color: '#46d4c0', emissive: '#11a08f', emissiveIntensity: 0.6 }))
  accent.position.set(0, 0.62, -0.02)
  const coll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 32), mat.dark('#30414a'))
  coll.position.set(0, 0.55, 0)
  // portal imager (EPID) on the opposite side
  const epidArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.0), mat.shell('#dfe5e8'))
  epidArm.position.set(0, -0.62, -0.6)
  const epid = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), mat.dark('#25343a'))
  epid.position.set(0, -0.6, 0)
  gantry.add(drum, arm, head, accent, coll, epidArm, epid)

  // MLC leaves
  const LEAVES = 12
  const leafGeo = new THREE.BoxGeometry(0.14, 0.02, 0.016)
  const leafMat = mat.dark('#8aa0a8')
  const leaves = []
  for (let i = 0; i < LEAVES; i++) {
    for (const side of [-1, 1]) {
      const l = new THREE.Mesh(leafGeo, leafMat)
      l.position.set(side * 0.1, 0.48, (i - (LEAVES - 1) / 2) * 0.018)
      l.userData.side = side
      gantry.add(l)
      leaves.push(l)
    }
  }
  const beamMat = new THREE.MeshBasicMaterial({ color: '#7fe6d6', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  let mainBeam = new THREE.Mesh(beamGeometry(0.06, 0.06), beamMat)
  mainBeam.position.set(0, SAD, 0)
  gantry.add(mainBeam)

  // couch
  const couch = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 2.1), mat.dark('#2b3b42'))
  couch.position.set(0, ISO.y - 0.15, 0.75)
  const couchBase = new THREE.Mesh(new THREE.BoxGeometry(0.4, ISO.y - 0.2, 0.6), mat.shell('#e8edf0'))
  couchBase.position.set(0, (ISO.y - 0.2) / 2, 1.3)
  scene.add(couch, couchBase)

  // patient phantom + structures
  const patient = new THREE.Group()
  patient.position.copy(ISO)
  scene.add(patient)

  // static beams of the plan (thin outlines)
  const planBeams = new THREE.Group()
  planBeams.position.copy(ISO)
  scene.add(planBeams)

  // dose plane
  const doseCanvas = document.createElement('canvas')
  const doseTex = new THREE.CanvasTexture(doseCanvas)
  doseTex.colorSpace = THREE.SRGBColorSpace
  doseTex.magFilter = THREE.LinearFilter
  const dosePlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: doseTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  dosePlane.renderOrder = 3
  patient.add(dosePlane)

  let plan = null
  let currentAngle = 0
  let targetAngle = 0
  let beamOn = 0

  function setPlan(p) {
    plan = p
    patient.clear()
    patient.add(dosePlane)
    const { a, b } = p.body
    const shape = new THREE.Shape()
    shape.absellipse(0, 0, a * CM, b * CM, 0, Math.PI * 2)
    const len = p.id === 'brain' ? 0.22 : 0.7
    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false, curveSegments: 48 })
    bodyGeo.translate(0, 0, -len / 2)
    const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#9fdcd3', transparent: true, opacity: 0.13, roughness: 0.3, depthWrite: false }))
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo, 30), new THREE.LineBasicMaterial({ color: '#7fe6d6', transparent: true, opacity: 0.4 }))
    patient.add(body, outline)
    // extra body parts in the slice (e.g. breasts above the chest wall)
    for (const e of p.body.extra || []) {
      const es = new THREE.Shape()
      es.absellipse(e.x * CM, e.y * CM, e.a * CM, e.b * CM, 0, Math.PI * 2)
      const eg = new THREE.ExtrudeGeometry(es, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 4, curveSegments: 32 })
      eg.translate(0, 0, -0.08)
      patient.add(new THREE.Mesh(eg, body.material))
    }
    const sph = new THREE.SphereGeometry(1, 28, 18)
    const ptv = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: '#ff4d6d', emissive: '#801020', transparent: true, opacity: 0.55, depthWrite: false }))
    ptv.scale.setScalar(p.ptv.r * CM)
    ptv.position.set(p.ptv.x * CM, p.ptv.y * CM, 0)
    patient.add(ptv)
    for (const o of p.oars) {
      const m = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: o.color, transparent: true, opacity: 0.5, depthWrite: false }))
      m.scale.set(o.rx * CM, o.ry * CM, Math.max(o.rx, o.ry) * CM * 1.6)
      m.position.set(o.x * CM, o.y * CM, 0)
      patient.add(m)
    }
    // isocentre at PTV centre → shift patient so that PTV sits at ISO
    patient.position.set(ISO.x - p.ptv.x * CM, ISO.y - p.ptv.y * CM, 0)
    couch.position.y = ISO.y - p.ptv.y * CM - p.body.b * CM - 0.03
  }

  function setAperture(widthCm) {
    const w = widthCm * CM
    const zlen = (plan ? plan.ptv.r * 2 + 1.2 : 6) * CM
    gantry.remove(mainBeam)
    mainBeam.geometry.dispose()
    mainBeam = new THREE.Mesh(beamGeometry(w, zlen), beamMat)
    mainBeam.position.set(0, SAD, 0)
    gantry.add(mainBeam)
    // leaves at 0.48 m from iso → (SAD-0.48)/SAD of the iso field size
    const k = (SAD - 0.48) / SAD
    const inField = (z) => Math.abs(z) <= (zlen / 2) * k
    for (const l of leaves) {
      const open = inField(l.position.z) ? (w / 2) * k : 0.004
      l.position.x = l.userData.side * (open + 0.07)
    }
  }

  function setPlanBeams(beams, widthCm, selected = -1) {
    planBeams.clear()
    const zlen = (plan ? plan.ptv.r * 2 + 1.2 : 6) * CM
    beams.forEach((bm, i) => {
      const g = new THREE.EdgesGeometry(beamGeometry(widthCm * CM, zlen))
      const line = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: i === selected ? '#ffd166' : '#46d4c0', transparent: true, opacity: 0.25 + 0.5 * Math.min(1, bm.weight) }))
      const th = (bm.angle * Math.PI) / 180
      line.position.set(Math.sin(th) * SAD, Math.cos(th) * SAD, 0)
      line.rotation.z = -th
      planBeams.add(line)
    })
  }

  /** Paints the dose grid (0–120 %) onto the axial plane. */
  function setDose(result) {
    const { nx, ny, dose, body } = result
    doseCanvas.width = nx
    doseCanvas.height = ny
    const g = doseCanvas.getContext('2d')
    const img = g.createImageData(nx, ny)
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i
        const o = ((ny - 1 - j) * nx + i) * 4 // flip y for canvas
        if (!body[k] || dose[k] < 8) continue
        const [r, gg, bb] = jet(dose[k] / 110)
        img.data[o] = r
        img.data[o + 1] = gg
        img.data[o + 2] = bb
        img.data[o + 3] = Math.min(230, 60 + dose[k] * 1.6)
      }
    }
    g.putImageData(img, 0, 0)
    doseTex.needsUpdate = true
    dosePlane.scale.set(nx * 0.5 * CM, ny * 0.5 * CM, 1)
    // grid centre in cm = (x0 + nx·0.25, y0 + ny·0.25)
    dosePlane.position.set((result.x0 + nx * 0.25) * CM, (result.y0 + ny * 0.25) * CM, 0.001)
  }

  onTick((dt) => {
    // rotate gantry toward the target angle along the shortest way
    let d = ((targetAngle - currentAngle + 540) % 360) - 180
    const step = Math.sign(d) * Math.min(Math.abs(d), dt * 80)
    currentAngle = (currentAngle + step + 360) % 360
    gantry.rotation.z = (-currentAngle * Math.PI) / 180
    beamOn = Math.max(0, beamOn - dt * 0.8)
    beamMat.opacity = 0.06 + beamOn * 0.35
    accent.material.emissiveIntensity = 0.5 + beamOn * 2
  })

  return {
    ...st,
    setPlan,
    setAperture,
    setPlanBeams,
    setDose,
    setAngle(a, immediate = false) {
      targetAngle = a
      if (immediate) currentAngle = a
    },
    get angle() {
      return currentAngle
    },
    pulse() {
      beamOn = 1
    }
  }
}
