import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { BUILDERS } from './anatomy'
import { buildBodyShell } from './body/shell'
import { hologramMaterial, haloMaterial, organMaterial } from './materials'
import { partsById, systemsById } from 'src/data'

const OVERVIEW_HIDDEN = new Set(['muscular', 'integumentary'])
const ENDOCRINE_GLANDS = ['hypothalamus', 'pituitary', 'pineal', 'thyroid', 'adrenals', 'pancreas', 'thymus', 'ovaries', 'testes']
const GREY = new THREE.Color('#9aa7b8')
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()))

/** Double-bump "lub-dub" pulse, 0..1, at the given bpm. */
function heartbeat(t, bpm = 66) {
  const ph = (t * bpm) / 60
  const f = ph - Math.floor(ph)
  return Math.exp(-Math.pow((f - 0.08) * 22, 2)) + 0.55 * Math.exp(-Math.pow((f - 0.3) * 22, 2))
}

export class AnatomyScene {
  constructor(container, { quality = 'balanced', dark = true, onPick, onHover, onReady, onContextLost, labelsLayer } = {}) {
    this.container = container
    this.labelsLayer = labelsLayer
    this.quality = quality
    this.dark = dark
    this.onPick = onPick
    this.onHover = onHover
    this.onReady = onReady
    this.onContextLost = onContextLost
    this.parts = new Map()
    this.flows = {}
    this.flowMeshes = {}
    this.view = {}
    this.t0 = performance.now()
    this.lastT = 0
    this.tween = null
    this.labels = []
    this.labelEls = new Map()
    this.disposed = false
    this.ready = false
    this.pickables = []
    this.autoRotate = false
    this.insets = { top: 0, bottom: 0 }
  }

  /** Screen-space insets (px) covered by UI; the model is centred in the remaining area. */
  setInsets(insets) {
    this.insets = { top: 0, bottom: 0, ...insets }
    if (this.ready) {
      this.applyViewOffset()
      if (!this.userMoved) this.frameView(true)
    }
  }

  applyViewOffset() {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    const shift = (this.insets.bottom - this.insets.top) / 2
    if (Math.abs(shift) < 1) this.camera.clearViewOffset()
    else this.camera.setViewOffset(w, h, 0, shift, w, h)
    this.camera.updateProjectionMatrix()
  }

  async init() {
    const { container } = this
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality === 'high' ? 2 : 1.5))
    this.renderer.setSize(w, h)
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = this.dark ? 1.05 : 0.82
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.domElement.classList.add('anatomy-canvas')
    this._onLost = (e) => {
      e.preventDefault()
      this._lost = true
      this.renderer.setAnimationLoop(null)
      this.onContextLost?.()
    }
    this.renderer.domElement.addEventListener('webglcontextlost', this._onLost)
    container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.01, 30)
    this.camera.position.set(0.45, 1.05, 3.2)

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environment = this.envTex
    pmrem.dispose()

    this.hemi = new THREE.HemisphereLight('#e6f1ff', '#1b2436', 0.9)
    this.key = new THREE.DirectionalLight('#ffffff', 2.0)
    this.key.position.set(1.2, 2.6, 2.2)
    this.rim = new THREE.DirectionalLight('#9fd0ff', 1.4)
    this.rim.position.set(-1.5, 1.6, -2.2)
    this.scene.add(this.hemi, this.key, this.rim)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minDistance = 0.18
    this.controls.maxDistance = 5.5
    this.controls.target.set(0, 0.92, 0)
    this.controls.rotateSpeed = 0.75
    this.controls.zoomSpeed = 0.9
    this.controls.panSpeed = 0.7
    this.controls.screenSpacePanning = true
    this.controls.addEventListener('start', () => {
      this.tween = null
      this.userInteracting = true
      this.userMoved = true
    })
    this.controls.addEventListener('end', () => (this.userInteracting = false))

    this.root = new THREE.Group()
    this.scene.add(this.root)

    await this.buildModel()
    if (this.disposed) return

    this.bindEvents()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.ready = true
    this.applyViewOffset()
    this.applyView(this.view, true)
    this.frameView(false)
    // render only while the tab is visible and the canvas is on screen
    this._running = false
    this._offscreen = false
    this._syncLoop = () => {
      const on = !this.disposed && !this._lost && !this._offscreen && document.visibilityState !== 'hidden'
      if (on === this._running) return
      this._running = on
      this.renderer.setAnimationLoop(on ? () => this.tick() : null)
    }
    document.addEventListener('visibilitychange', this._syncLoop)
    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver((e) => {
        this._offscreen = !e[e.length - 1].isIntersecting
        this._syncLoop()
      })
      this._io.observe(container)
    }
    this._syncLoop()
    this.onReady?.()
  }

  // ───────────────────────────── model ─────────────────────────────
  async buildModel() {
    const api = {
      part: (id, layers) => this.addPart(id, layers),
      flow: (systemId, curve, opts) => {
        ;(this.flows[systemId] ||= []).push({ curve, ...opts })
      }
    }
    for (const build of BUILDERS) {
      build(api)
      await nextFrame()
      if (this.disposed) return
    }

    // skin shell
    const shellGeo = buildBodyShell(this.quality === 'high' ? 144 : 112)
    this.holoMat = hologramMaterial(this.dark ? '#7fe6d6' : '#1e7f74')
    const holo = new THREE.Mesh(shellGeo, this.holoMat)
    holo.renderOrder = 10
    const solidMat = organMaterial({ color: '#e7b49a', roughness: 0.62 })
    solidMat.transparent = true
    const solid = new THREE.Mesh(shellGeo, solidMat)
    const skinGroup = new THREE.Group()
    skinGroup.add(holo, solid)
    holo.userData = { partId: 'skin', holo: true }
    solid.userData = { partId: 'skin', baseColor: solidMat.color.clone(), layer: {} }
    this.root.add(skinGroup)
    this.registerPart('skin', skinGroup, [solid], { holo, solid })

    this.buildEndocrineEmitters()
    this.buildFlowMeshes()
  }

  addPart(id, layers) {
    const group = new THREE.Group()
    group.userData.partId = id
    const meshes = []
    for (const layer of layers) {
      const geo = layer.geo
      geo.computeBoundingBox()
      const c = geo.boundingBox.getCenter(new THREE.Vector3())
      geo.translate(-c.x, -c.y, -c.z)
      geo.computeBoundingSphere()
      const mat = organMaterial({ color: layer.color, roughness: layer.roughness, doubleSide: layer.doubleSide })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.copy(c)
      mesh.userData = { partId: id, sex: layer.sex, baseColor: mat.color.clone(), layer, rest: c.clone() }
      group.add(mesh)
      meshes.push(mesh)
    }
    this.root.add(group)
    this.registerPart(id, group, meshes)
  }

  registerPart(id, group, meshes, extra = {}) {
    group.updateMatrixWorld(true)
    const box = new THREE.Box3()
    meshes.forEach((m) => box.expandByObject(m))
    const center = box.getCenter(new THREE.Vector3())
    // anchor: a surface vertex close to the box centre (works for bilateral parts too)
    let anchor = center.clone()
    let best = Infinity
    const v = new THREE.Vector3()
    for (const m of meshes) {
      const p = m.geometry.attributes.position
      const step = Math.max(1, Math.floor(p.count / 600))
      for (let i = 0; i < p.count; i += step) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)
        const d = v.distanceToSquared(center)
        if (d < best) {
          best = d
          anchor = v.clone()
        }
      }
    }
    const info = partsById[id]
    this.parts.set(id, {
      id,
      group,
      meshes,
      halos: [],
      box,
      center,
      anchor,
      radius: box.getSize(new THREE.Vector3()).length() / 2,
      systems: info?.systems || [],
      translucent: meshes.some((m) => m.userData.layer?.translucent),
      sex: info?.sex,
      state: 'normal',
      ...extra
    })
  }

  buildEndocrineEmitters() {
    let seed = 3
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (const id of ENDOCRINE_GLANDS) {
      const p = this.parts.get(id)
      if (!p) continue
      for (let k = 0; k < 3; k++) {
        const dir = new THREE.Vector3(rnd() - 0.5, rnd() - 0.3, rnd() - 0.5).normalize()
        const a = p.anchor.clone()
        const b = a.clone().addScaledVector(dir, 0.05 + rnd() * 0.05)
        const c = b.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.08, -0.04 - rnd() * 0.08, (rnd() - 0.5) * 0.06))
        ;(this.flows.endocrine ||= []).push({ curve: new THREE.CatmullRomCurve3([a, b, c]), color: '#d9c2ff', count: 2, speed: 0.22, size: 0.0035, fade: true, sex: p.sex })
      }
    }
  }

  buildFlowMeshes() {
    const sphere = new THREE.SphereGeometry(1, 10, 8)
    for (const [sys, flows] of Object.entries(this.flows)) {
      const total = flows.reduce((s, f) => s + (f.count || 6), 0)
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, blending: this.dark ? THREE.AdditiveBlending : THREE.NormalBlending })
      const mesh = new THREE.InstancedMesh(sphere, mat, total)
      mesh.renderOrder = 20
      mesh.frustumCulled = false
      mesh.visible = false
      const color = new THREE.Color()
      let i = 0
      flows.forEach((f) => {
        f.phases = []
        for (let k = 0; k < (f.count || 6); k++) {
          f.phases.push(k / (f.count || 6) + Math.random() * 0.05)
          mesh.setColorAt(i++, color.set(f.color))
        }
      })
      this.root.add(mesh)
      this.flowMeshes[sys] = mesh
    }
  }

  // ───────────────────────────── view state ─────────────────────────────
  /**
   * view: { systemId, mode, selected, hovered, focus: string[], focusKind: 'process'|'disease'|'quiz',
   *         flash: { id, ok }, xray, context, isolate, sex, animate, autoRotate }
   */
  setView(view) {
    const prev = this.view
    this.view = { ...view }
    if (!this.ready) return
    this.applyView(prev)
    if (!view.fixedFrame && (prev.systemId !== view.systemId || prev.sex !== view.sex)) this.frameView(true)
  }

  isActive(part, systemId) {
    if (part.id === 'skin') return systemId === 'integumentary'
    if (systemId === 'overview' || !systemId) return part.systems.some((s) => !OVERVIEW_HIDDEN.has(s))
    return part.systems.includes(systemId)
  }

  applyView() {
    const v = this.view
    const sys = v.systemId || 'overview'
    const sysColor = new THREE.Color(systemsById[sys]?.color || '#46d4c0')
    const focus = new Set(v.focus || [])
    const pickables = []

    for (const part of this.parts.values()) {
      const sexOk = !part.sex || part.sex === v.sex
      const active = this.isActive(part, sys)
      let state = 'hidden'
      if (sexOk) {
        if (active || focus.has(part.id) || v.selected === part.id) {
          state = 'normal'
          if (focus.size) state = focus.has(part.id) ? 'focus' : 'dim'
          if (v.isolate && v.selected && part.id !== v.selected) state = 'dim'
          if (v.selected === part.id) state = 'selected'
          else if (v.hovered === part.id && state !== 'focus') state = state === 'dim' ? 'dimhover' : 'hover'
          if (v.flash?.id === part.id) state = v.flash.ok ? 'correct' : 'wrong'
          if (v.flash && !v.flash.ok && v.flash.target === part.id) state = 'correct'
        } else if (part.id !== 'skin') {
          const muscle = part.systems.includes('muscular') && !part.systems.includes('respiratory')
          state = v.context && !muscle ? 'ghost' : 'hidden'
        }
      }
      if (part.id === 'skin') this.applySkin(part, state, v)
      else this.applyState(part, state, v.focusKind === 'disease' && state === 'focus' ? new THREE.Color('#ff3b4e') : sysColor, v, part.translucent && sys === 'respiratory' ? (part.id === 'diaphragm' ? 0.55 : 0.72) : 1)
      part.state = state
      if (['normal', 'focus', 'dim', 'selected', 'hover', 'dimhover', 'correct', 'wrong'].includes(state)) {
        part.meshes.forEach((m) => m.visible && pickables.push(m))
      }
    }
    this.pickables = pickables

    // flows: only the active system's
    for (const [s, mesh] of Object.entries(this.flowMeshes)) {
      mesh.visible = !!v.animate && s === sys
    }
    this.controls.autoRotate = !!v.autoRotate
    this.controls.autoRotateSpeed = 0.8
  }

  applySkin(part, state, v) {
    const { holo, solid } = part
    const integ = v.systemId === 'integumentary'
    holo.visible = !integ && v.xray > 0.01
    this.holoMat.uniforms.uOpacity.value = v.xray ?? 0.2
    this.holoMat.uniforms.uColor.value.set(this.dark ? '#7fe6d6' : '#1e7f74')
    this.holoMat.uniforms.uScan.value = v.animate ? 1 : 0
    solid.visible = integ && state !== 'hidden'
    if (solid.visible) this.applyState({ ...part, meshes: [solid] }, state === 'hidden' ? 'normal' : state, new THREE.Color('#f4b89c'), v, 0.94)
  }

  applyState(part, state, glow, v, baseOpacity = 1) {
    for (const m of part.meshes) {
      const mat = m.material
      const sexOk = !m.userData.sex || m.userData.sex === v.sex
      m.visible = state !== 'hidden' && sexOk
      // a layer may be see-through by design (e.g. breast fat around the glands)
      const lo = m.userData.layer?.opacity ?? 1
      const wantTransparent = baseOpacity < 1 || lo < 1 || ['ghost', 'dim', 'dimhover'].includes(state)
      if (mat.transparent !== wantTransparent) {
        mat.transparent = wantTransparent
        mat.needsUpdate = true
      }
      mat.depthWrite = lo >= 1 && !['ghost', 'dim', 'dimhover'].includes(state)
      mat.color.copy(m.userData.baseColor)
      mat.emissive.setRGB(0, 0, 0)
      mat.emissiveIntensity = 1
      mat.opacity = baseOpacity * lo
      if (state === 'ghost') {
        mat.color.lerp(GREY, 0.55)
        mat.opacity = (this.dark ? 0.07 : 0.12) * lo
      } else if (state === 'dim') {
        mat.opacity = 0.22 * lo
      } else if (state === 'dimhover') {
        mat.opacity = 0.5 * lo
      }
      m.userData.glow = null
      if (['focus', 'selected', 'hover', 'dimhover', 'correct', 'wrong'].includes(state)) {
        const c = state === 'correct' ? new THREE.Color('#3ddc84') : state === 'wrong' ? new THREE.Color('#ff3b4e') : glow
        m.userData.glow = { color: c, strength: state === 'hover' || state === 'dimhover' ? 0.35 : 1, pulse: state !== 'hover' && state !== 'dimhover' }
      }
      this.setHalo(part, m, m.userData.glow && m.visible ? m.userData.glow : null)
    }
  }

  setHalo(part, mesh, glow) {
    let halo = mesh.userData.halo
    if (!glow) {
      if (halo) halo.visible = false
      return
    }
    if (!halo) {
      halo = new THREE.Mesh(mesh.geometry, haloMaterial())
      halo.renderOrder = 15
      mesh.add(halo)
      mesh.userData.halo = halo
      halo.raycast = () => {}
    }
    halo.visible = true
    halo.material.uniforms.uColor.value.copy(glow.color)
  }

  // ───────────────────────────── camera ─────────────────────────────
  activeBox() {
    const sys = this.view.systemId || 'overview'
    const box = new THREE.Box3()
    const whole = ['overview', 'integumentary', 'muscular', 'skeletal', 'nervous', 'cardiovascular', 'lymphatic']
    if (this.view.fixedFrame || whole.includes(sys)) return box.set(new THREE.Vector3(-0.32, 0, -0.12), new THREE.Vector3(0.32, 1.74, 0.15))
    for (const p of this.parts.values()) {
      if (p.id !== 'skin' && this.isActive(p, sys) && (!p.sex || p.sex === this.view.sex)) box.union(p.box)
    }
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.3, 0, -0.1), new THREE.Vector3(0.3, 1.74, 0.15))
    return box
  }

  fitDistance(box, pad = 1.06) {
    const size = box.getSize(new THREE.Vector3())
    const small = size.y < 0.6
    size.y = Math.max(size.y, 0.36)
    size.x = Math.max(size.x, 0.28)
    if (small) pad *= 1.35
    const fov = THREE.MathUtils.degToRad(this.camera.fov)
    const h = this.container.clientHeight || 1
    const frac = Math.max(0.35, (h - this.insets.top - this.insets.bottom) / h)
    const tanV = Math.tan(fov / 2) * frac
    const dv = (size.y / 2) / tanV
    const dh = (Math.max(size.x, size.z) / 2) / ((tanV / frac) * this.camera.aspect)
    return Math.max(dv, dh, 0.25) * pad + size.z / 2
  }

  frameView(animate = true) {
    if (animate) this.userMoved = false
    const box = this.activeBox()
    const target = box.getCenter(new THREE.Vector3())
    const dist = this.fitDistance(box)
    const dir = new THREE.Vector3(0.16, 0.06, 1).normalize()
    this.moveCamera(target, target.clone().addScaledVector(dir, dist), animate)
  }

  focusPart(id, animate = true) {
    const p = this.parts.get(id)
    if (!p) return
    const target = p.center.clone()
    const dist = Math.max(this.fitDistance(p.box, 1.9), 0.32)
    const dir = this.camera.position.clone().sub(this.controls.target).normalize()
    // keep looking from the front-ish side for organs at the back
    if (dir.z < 0.2 && p.center.z > -0.03) dir.z = 0.5
    dir.normalize()
    this.moveCamera(target, target.clone().addScaledVector(dir, dist), animate)
  }

  /** Frame a group of parts (e.g. organs affected by a disease). */
  focusParts(ids, animate = true) {
    const box = new THREE.Box3()
    ids.forEach((id) => {
      const p = this.parts.get(id)
      if (p && (!p.sex || p.sex === this.view.sex)) box.union(p.box)
    })
    if (box.isEmpty()) return
    const target = box.getCenter(new THREE.Vector3())
    const dist = Math.max(this.fitDistance(box, 1.5), 0.4)
    const dir = new THREE.Vector3(0.16, 0.06, 1).normalize()
    this.moveCamera(target, target.clone().addScaledVector(dir, dist), animate)
  }

  moveCamera(target, position, animate) {
    if (!animate || this.view.reducedMotion) {
      this.controls.target.copy(target)
      this.camera.position.copy(position)
      this.controls.update()
      this.tween = null
      return
    }
    this.tween = {
      t0: performance.now(),
      dur: 750,
      fromT: this.controls.target.clone(),
      fromP: this.camera.position.clone(),
      toT: target,
      toP: position
    }
  }

  // ───────────────────────────── interaction ─────────────────────────────
  bindEvents() {
    const el = this.renderer.domElement
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
    let down = null
    this._onDown = (e) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() }
    }
    this._onUp = (e) => {
      if (!down) return
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
      const dt = performance.now() - down.t
      down = null
      if (moved < 7 && dt < 600) this.onPick?.(this.pick(e))
    }
    this._hoverPending = null
    this._onMove = (e) => {
      if (e.pointerType !== 'mouse' || down) return
      this._hoverPending = e
    }
    this._onLeave = () => this.onHover?.(null)
    el.addEventListener('pointerdown', this._onDown)
    el.addEventListener('pointerup', this._onUp)
    el.addEventListener('pointermove', this._onMove)
    el.addEventListener('pointerleave', this._onLeave)
  }

  pick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.pickables, false)
    // prefer opaque parts over dimmed ones in front of them
    const solid = hits.find((h) => !h.object.material.transparent || h.object.material.opacity > 0.9)
    const hit = solid || hits[0]
    return hit ? hit.object.userData.partId : null
  }

  // ───────────────────────────── labels ─────────────────────────────
  /** labels: [{ id, text, color, kind: 'primary'|'secondary'|'hover' }] */
  setLabels(labels) {
    this.labels = labels || []
    if (!this.labelsLayer) return
    const keep = new Set(this.labels.map((l) => l.kind + ':' + l.id))
    for (const [k, el] of this.labelEls) {
      if (!keep.has(k)) {
        el.root.remove()
        this.labelEls.delete(k)
      }
    }
    for (const l of this.labels) {
      const k = l.kind + ':' + l.id
      let el = this.labelEls.get(k)
      if (!el) {
        const root = document.createElement('div')
        root.className = `atlas-label atlas-label--${l.kind}`
        root.innerHTML = '<svg class="atlas-label__line"><line /></svg><span class="atlas-label__dot"></span><span class="atlas-label__text"></span>'
        this.labelsLayer.appendChild(root)
        el = { root, text: root.querySelector('.atlas-label__text'), line: root.querySelector('line'), svg: root.querySelector('svg'), dot: root.querySelector('.atlas-label__dot') }
        this.labelEls.set(k, el)
      }
      el.text.textContent = l.text
      el.root.style.setProperty('--c', l.color || '#46d4c0')
    }
  }

  updateLabels() {
    if (!this.labelEls.size) return
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    const v = new THREE.Vector3()
    const secondaryIdx = { left: 0, right: 0 }
    for (const l of this.labels) {
      const el = this.labelEls.get(l.kind + ':' + l.id)
      const p = this.parts.get(l.id)
      if (!el || !p) continue
      v.copy(p.anchor).project(this.camera)
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1
      el.root.style.display = visible ? '' : 'none'
      if (!visible) continue
      const x = (v.x * 0.5 + 0.5) * w
      const y = (-v.y * 0.5 + 0.5) * h
      let tx = x
      let ty = y
      if (l.kind === 'hover') {
        tx = x + 14
        ty = y - 26
      } else {
        const right = x >= w / 2
        const lane = right ? secondaryIdx.right++ : secondaryIdx.left++
        const off = Math.min(140, w * 0.2)
        const tw = el.text.offsetWidth || 120
        tx = right ? Math.min(w - 10 - tw, x + off) : Math.max(10 + tw, x - off)
        ty = Math.max(24, Math.min(h - 24, y - 34 - (l.kind === 'secondary' ? lane * 6 : 0)))
        el.root.classList.toggle('is-left', !right)
      }
      el.root.style.transform = `translate(${tx}px, ${ty}px)`
      el.dot.style.transform = `translate(${x - tx}px, ${y - ty}px)`
      const minX = Math.min(0, x - tx)
      const minY = Math.min(0, y - ty)
      el.svg.style.transform = `translate(${minX}px, ${minY}px)`
      el.svg.setAttribute('width', Math.abs(x - tx) + 2)
      el.svg.setAttribute('height', Math.abs(y - ty) + 2)
      el.line.setAttribute('x1', -minX)
      el.line.setAttribute('y1', -minY)
      el.line.setAttribute('x2', x - tx - minX)
      el.line.setAttribute('y2', y - ty - minY)
    }
  }

  // ───────────────────────────── loop ─────────────────────────────
  tick() {
    if (this.disposed) return
    const t = (performance.now() - this.t0) / 1000
    this.lastT = t
    const v = this.view
    const motion = !v.reducedMotion

    if (this.tween) {
      const k = Math.min(1, (performance.now() - this.tween.t0) / this.tween.dur)
      const e = easeInOut(k)
      this.controls.target.lerpVectors(this.tween.fromT, this.tween.toT, e)
      this.camera.position.lerpVectors(this.tween.fromP, this.tween.toP, e)
      if (k >= 1) this.tween = null
    }
    this.controls.update()

    if (this._hoverPending) {
      const e = this._hoverPending
      this._hoverPending = null
      if (!this._lastHover || t - this._lastHover > 0.06) {
        this._lastHover = t
        const id = this.pick(e)
        if (id !== this._hoverId) {
          this._hoverId = id
          this.onHover?.(id)
          this.renderer.domElement.style.cursor = id ? 'pointer' : ''
        }
      }
    }

    // organ life: heartbeat, breathing, muscle contraction
    const beat = motion ? heartbeat(t) : 0
    const breath = motion ? Math.sin((t * Math.PI * 2) / 4.2) : 0
    const playing = v.animate && motion
    for (const p of this.parts.values()) {
      if (!p.group.visible) continue
      for (const m of p.meshes) {
        const L = m.userData.layer
        if (!L) continue
        if (L.beat) m.scale.setScalar(1 + 0.055 * beat)
        if (L.breathe) m.scale.set(1 + 0.035 * breath, 1 + 0.045 * breath, 1 + 0.035 * breath)
        if (L.diaphragm) m.position.y = m.userData.rest.y - 0.008 * breath
        if (p.id === 'biceps' || p.id === 'triceps') {
          const c = playing && v.systemId === 'muscular' ? 0.5 + 0.5 * Math.sin(t * 2.2) : 0.5
          const k = p.id === 'biceps' ? c : 1 - c
          m.scale.set(1 + 0.18 * k, 1 - 0.08 * k, 1 + 0.18 * k)
        }
        if (m.userData.glow && m.userData.halo) {
          const g = m.userData.glow
          const pulse = g.pulse && motion ? 0.75 + 0.25 * Math.sin(t * 4) : 1
          m.material.emissive.copy(g.color).multiplyScalar((g.color.r > 0.9 && g.color.g < 0.3 ? 0.5 : 0.28) * g.strength * pulse)
          m.userData.halo.material.uniforms.uStrength.value = 0.85 * g.strength * pulse
        }
      }
    }

    // particle flows
    const mesh = this.flowMeshes[v.systemId]
    if (mesh && mesh.visible) {
      const flows = this.flows[v.systemId]
      const m4 = new THREE.Matrix4()
      const pos = new THREE.Vector3()
      let i = 0
      const speedMul = v.mode === 'process' ? 1 : 0.7
      for (const f of flows) {
        const show = !f.sex || f.sex === v.sex
        for (const ph of f.phases) {
          let u = (ph + t * (f.speed || 0.2) * speedMul) % 1
          if (f.pingPong) u = 0.5 - 0.5 * Math.cos(u * Math.PI * 2)
          if (f.reverse) u = 1 - u
          f.curve.getPointAt(u, pos)
          let s = show ? f.size || 0.004 : 0
          if (f.fade) s *= Math.sin(Math.PI * u)
          m4.makeScale(s, s, s).setPosition(pos)
          mesh.setMatrixAt(i++, m4)
        }
      }
      mesh.instanceMatrix.needsUpdate = true
    }

    if (this.holoMat) this.holoMat.uniforms.uTime.value = t
    this.renderer.render(this.scene, this.camera)
    this.updateLabels()
  }

  resize() {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (!w || !h) return
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
    this.applyViewOffset()
    if (!this.userMoved && !this.tween) this.frameView(false)
  }

  setQuality(q) {
    this.quality = q
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : 1.5))
    this.resize()
  }

  setDark(dark) {
    this.dark = dark
    for (const mesh of Object.values(this.flowMeshes)) {
      mesh.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
      mesh.material.needsUpdate = true
    }
    this.hemi.groundColor.set(dark ? '#1b2436' : '#c9d3df')
    this.renderer.toneMappingExposure = dark ? 1.05 : 0.82
    if (this.ready) this.applyView()
  }

  dispose() {
    this.disposed = true
    this.renderer?.setAnimationLoop(null)
    if (this._syncLoop) document.removeEventListener('visibilitychange', this._syncLoop)
    this._io?.disconnect()
    this.resizeObserver?.disconnect()
    const el = this.renderer?.domElement
    if (el) {
      el.removeEventListener('pointerdown', this._onDown)
      el.removeEventListener('pointerup', this._onUp)
      el.removeEventListener('pointermove', this._onMove)
      el.removeEventListener('pointerleave', this._onLeave)
      el.removeEventListener('webglcontextlost', this._onLost)
    }
    this.controls?.dispose()
    this.scene?.traverse((o) => {
      if (o.geometry && o.geometry.userData?.resolution === undefined) o.geometry.dispose()
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
    })
    this.envTex?.dispose()
    this.renderer?.dispose()
    el?.remove()
    for (const el2 of this.labelEls.values()) el2.root.remove()
    this.labelEls.clear()
  }
}
