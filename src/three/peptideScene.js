import * as THREE from 'three'
import { createStage } from './stage'
import { AA, AA_CLASSES } from 'src/data/peptides'

const STEP = 0.38 // distance between residues in extended chains
const R = 0.13 // residue sphere radius

/** Schematic 3D coordinates for one chain (not a solved structure). */
function layoutChain(chain, ssIntra) {
  const n = chain.seq.length
  const pts = []
  if (chain.fold === 'helix') {
    // α-helix: 3.6 residues per turn, 1.5 Å rise (scaled), axis along x
    const r = 0.3
    const rise = 0.17
    for (let i = 0; i < n; i++) {
      const a = (i * 100 * Math.PI) / 180
      pts.push(new THREE.Vector3(i * rise, r * Math.cos(a), r * Math.sin(a)))
    }
    return pts
  }
  // extended chain with an optional disulfide-closed ring
  const ring = ssIntra.length ? ssIntra[0] : null // [a, b] 0-based
  if (!ring) {
    for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(i * STEP, (i % 2 ? 0.09 : -0.09), Math.sin(i * 0.7) * 0.08))
    return pts
  }
  const [a, b] = ring
  const m = b - a + 1
  const rad = (m * STEP) / (2 * Math.PI) + 0.06
  // ring centre sits right of residue a; residue a at angle π, then clockwise
  const cx = a * STEP + rad
  for (let k = 0; k < m; k++) {
    const ang = Math.PI - (k / m) * 2 * Math.PI
    pts[a + k] = new THREE.Vector3(cx + rad * Math.cos(ang), rad * Math.sin(ang), Math.sin(k * 0.9) * 0.05)
  }
  for (let i = a - 1; i >= 0; i--) pts[i] = new THREE.Vector3(pts[a].x - (a - i) * STEP, (i % 2 ? 0.09 : -0.09), 0)
  // the tail steps out of the ring from residue b, then runs towards +x
  if (b + 1 < n) {
    const out = pts[b].clone().sub(new THREE.Vector3(cx, 0, 0)).setZ(0).normalize()
    pts[b + 1] = pts[b].clone().addScaledVector(out, STEP)
    for (let i = b + 2; i < n; i++) pts[i] = new THREE.Vector3(pts[b + 1].x + (i - b - 1) * STEP, pts[b + 1].y + (i % 2 ? 0.07 : -0.07), 0)
  }
  return pts
}

function letterTexture(ch, color) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.font = '700 40px Onest Variable, Onest, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(ch, 32, 35)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function textSprite(text, color = '#cfe9e4', h = 0.24) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const g = c.getContext('2d')
  g.font = '700 36px Onest Variable, Onest, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(text, 128, 34)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  s.scale.set(h * 4, h, 1)
  return s
}

/**
 * Peptide chain viewer: residues as spheres coloured by side-chain property,
 * a backbone tube, disulfide bridges in yellow. Click a residue to select it.
 */
export function createPeptideScene(container, { onSelect } = {}) {
  const st = createStage(container, { position: [0, 0.4, 5], target: [0, 0, 0], minDistance: 1.2, maxDistance: 16, fov: 40 })
  const { scene, camera, controls, renderer } = st
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  controls.autoRotate = !reduced
  controls.autoRotateSpeed = 0.8
  controls.addEventListener('start', () => (controls.autoRotate = false))

  const sphereGeo = new THREE.SphereGeometry(R, 24, 16)
  const mats = Object.fromEntries(Object.entries(AA_CLASSES).map(([k, v]) => [k, new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.35, metalness: 0.05 })]))
  const letterMats = {}
  const letterMat = (ch) => (letterMats[ch] ||= new THREE.SpriteMaterial({ map: letterTexture(ch, '#06141a'), transparent: true, depthTest: false }))
  const ssMat = new THREE.MeshStandardMaterial({ color: '#ffe14d', emissive: '#6b5a00', roughness: 0.3 })
  const backboneMat = new THREE.MeshStandardMaterial({ color: '#9fb8bd', roughness: 0.6 })
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.55, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false }))
  halo.visible = false
  scene.add(halo)

  let group = null
  let residues = [] // { mesh, chain, pos }
  const ownGeos = []
  const ownMats = []

  function clear() {
    if (!group) return
    scene.remove(group)
    ownGeos.forEach((g) => g.dispose())
    ownMats.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
    ownGeos.length = ownMats.length = 0
    group = null
    residues = []
    halo.visible = false
  }

  function show(pep) {
    clear()
    group = new THREE.Group()
    const ss = pep.ss || []
    const chainsPts = pep.chains.map((ch, ci) => {
      const intra = ss.filter(([p, q]) => p[0] === ci && q[0] === ci && ch.fold !== 'helix').map(([p, q]) => [p[1] - 1, q[1] - 1])
      return layoutChain(ch, intra)
    })
    // centre each chain on x; stack chains vertically (insulin A above B)
    chainsPts.forEach((pts, ci) => {
      const box = new THREE.Box3().setFromPoints(pts)
      const cx = (box.min.x + box.max.x) / 2
      const dy = pep.chains.length > 1 ? (ci === 0 ? 0.75 : -0.75) : 0
      pts.forEach((p) => {
        p.x -= cx
        p.y += dy
      })
    })

    chainsPts.forEach((pts, ci) => {
      const chain = pep.chains[ci]
      if (pts.length > 1) {
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
        const geo = new THREE.TubeGeometry(curve, pts.length * 8, 0.035, 8, false)
        ownGeos.push(geo)
        group.add(new THREE.Mesh(geo, backboneMat))
      }
      pts.forEach((p, i) => {
        const ch = chain.seq[i]
        const cls = AA[ch]?.[2] || 'special'
        const mesh = new THREE.Mesh(sphereGeo, mats[cls])
        mesh.position.copy(p)
        mesh.userData = { chain: ci, pos: i + 1 }
        const letter = new THREE.Sprite(letterMat(ch))
        letter.scale.setScalar(0.2)
        letter.renderOrder = 2
        mesh.add(letter)
        group.add(mesh)
        residues.push({ mesh, chain: ci, pos: i + 1 })
      })
      // termini labels
      // termini labels sit just outside the chain, away from its centre
      const centre = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3())
      const outside = (p, fallbackX) => {
        const d = p.clone().sub(centre).setZ(0)
        if (d.length() < 0.05) d.set(fallbackX, 0, 0)
        return p.clone().addScaledVector(d.normalize(), 0.42)
      }
      const nLab = textSprite(pep.nterm && ci === 0 ? pep.nterm : 'N', '#8fe3d4')
      nLab.position.copy(outside(pts[0], -1))
      const cText = pep.cterm && ci === pep.chains.length - 1 ? `C–${pep.cterm}` : 'C'
      const cLab = textSprite(cText, '#8fe3d4')
      cLab.position.copy(outside(pts[pts.length - 1], 1)).add(new THREE.Vector3(cText.length > 1 ? 0.2 : 0, 0, 0))
      ;[nLab, cLab].forEach((s) => {
        ownMats.push(s.material)
        group.add(s)
      })
      if (chain.label) {
        const lab = textSprite(chain.label, '#ffffff', 0.32)
        lab.position.copy(pts[0]).add(new THREE.Vector3(-0.95, 0.0, 0))
        ownMats.push(lab.material)
        group.add(lab)
      }
    })

    // disulfide bridges
    ss.forEach(([p, q]) => {
      const a = chainsPts[p[0]][p[1] - 1]
      const b = chainsPts[q[0]][q[1] - 1]
      if (!a || !b) return
      const len = a.distanceTo(b)
      const geo = new THREE.CylinderGeometry(0.045, 0.045, len, 10)
      ownGeos.push(geo)
      const cyl = new THREE.Mesh(geo, ssMat)
      cyl.position.copy(a).add(b).multiplyScalar(0.5)
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
      group.add(cyl)
    })

    scene.add(group)
    // frame the molecule
    const box = new THREE.Box3().setFromObject(group)
    const size = box.getSize(new THREE.Vector3())
    const centre = box.getCenter(new THREE.Vector3())
    const fit = Math.max(size.x / camera.aspect, size.y, 1.2)
    const dist = Math.min(15, (fit / 2 / Math.tan((camera.fov * Math.PI) / 360)) * 1.25 + 0.6)
    controls.target.copy(centre)
    camera.position.set(centre.x, centre.y + dist * 0.12, centre.z + dist)
    controls.update()
    controls.autoRotate = !reduced
  }

  function highlight(chain, pos) {
    const r = residues.find((x) => x.chain === chain && x.pos === pos)
    halo.visible = !!r
    if (r) halo.position.copy(r.mesh.getWorldPosition(new THREE.Vector3()))
  }

  // picking
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  let down = null
  const el = renderer.domElement
  const onDown = (e) => (down = [e.clientX, e.clientY])
  const onUp = (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
    const rect = el.getBoundingClientRect()
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(residues.map((r) => r.mesh), false)[0]
    if (hit) {
      const { chain, pos } = hit.object.userData
      highlight(chain, pos)
      onSelect?.(chain, pos)
    }
  }
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointerup', onUp)

  return {
    show,
    highlight,
    setPaused: st.setPaused,
    dispose() {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
      clear()
      sphereGeo.dispose()
      Object.values(mats).forEach((m) => m.dispose())
      Object.values(letterMats).forEach((m) => {
        m.map.dispose()
        m.dispose()
      })
      st.dispose()
    }
  }
}
