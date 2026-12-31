import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/**
 * Minimal three.js stage for the physics lab: renderer, camera, orbit controls,
 * lights, resize handling and a frame loop. Each simulation adds its own objects.
 */
export function createStage(container, { fov = 38, position = [2.2, 1.6, 2.6], target = [0, 0.6, 0], dark = true, minDistance = 0.6, maxDistance = 9 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  // phones/tablets: a 1.5× cap keeps the image sharp at a fraction of the GPU cost
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2))
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.touchAction = 'none'
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 60)
  camera.position.set(...position)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env
  pmrem.dispose()

  const hemi = new THREE.HemisphereLight('#e8f6f4', dark ? '#13242c' : '#c9d6d4', 0.9)
  const key = new THREE.DirectionalLight('#ffffff', 1.8)
  key.position.set(2, 4, 3)
  scene.add(hemi, key)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = minDistance
  controls.maxDistance = maxDistance
  controls.target.set(...target)
  controls.screenSpacePanning = true

  const ticks = new Set()
  let last = performance.now()
  let disposed = false
  function frame(now) {
    if (disposed) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    controls.update()
    ticks.forEach((fn) => fn(dt, now / 1000))
    renderer.render(scene, camera)
  }
  // render only while wanted (setPaused), the tab is visible and the canvas is on screen
  let userPaused = false
  let offscreen = false
  let running = false
  function sync() {
    const on = !disposed && !userPaused && !offscreen && document.visibilityState !== 'hidden'
    if (on === running) return
    running = on
    renderer.setAnimationLoop(on ? frame : null)
    if (on) last = performance.now()
  }
  document.addEventListener('visibilitychange', sync)
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((e) => {
    offscreen = !e[e.length - 1].isIntersecting
    sync()
  }) : null
  io?.observe(container)
  sync()

  function resize() {
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  return {
    THREE,
    scene,
    camera,
    renderer,
    controls,
    onTick(fn) {
      ticks.add(fn)
      return () => ticks.delete(fn)
    },
    /** stop/resume rendering (e.g. while another stage is shown) */
    setPaused(p) {
      userPaused = !!p
      sync()
    },
    setDark(d) {
      hemi.groundColor.set(d ? '#13242c' : '#c9d6d4')
    },
    dispose() {
      disposed = true
      renderer.setAnimationLoop(null)
      document.removeEventListener('visibilitychange', sync)
      io?.disconnect()
      ro.disconnect()
      controls.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          m.map?.dispose()
          m.dispose()
        })
      })
      env.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}

/** Standard materials for lab equipment. */
export const mat = {
  shell: (color = '#e9eef0') => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.1 }),
  dark: (color = '#2a3a40') => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.4 }),
  glow: (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
  glass: (color = '#9fdcd3', opacity = 0.18) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.2, depthWrite: false })
}
