import * as THREE from 'three'
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'

// The body surface is defined as a signed distance field made of smoothly
// blended capsules and ellipsoids, then polygonised once with marching cubes.
// Units ≈ metres, y up, body faces +z, anatomical right side is -x.

const L = 1 // left side multiplier (+x)
const R = -1 // right side multiplier (-x)

function capsule(a, b, ra, rb, k = 0.03) {
  return { type: 'cap', a, b, ra, rb: rb ?? ra, k }
}
function ell(c, r, k = 0.03) {
  return { type: 'ell', c, r, k }
}
/** Super-ellipsoid (boxier than an ellipsoid when n > 2). */
function sell(c, r, n, k = 0.03) {
  return { type: 'sell', c, r, n, k }
}
function sym(fn) {
  return [fn(L), fn(R)]
}

export const BODY_PRIMITIVES = [
  // head & face
  ell([0, 1.625, 0.002], [0.081, 0.106, 0.097], 0.02),
  ell([0, 1.548, 0.032], [0.056, 0.046, 0.058], 0.035),
  ell([0, 1.612, 0.092], [0.011, 0.024, 0.016], 0.012),
  ...sym((s) => ell([s * 0.079, 1.612, -0.004], [0.01, 0.028, 0.017], 0.012)),
  // neck & trapezius
  capsule([0, 1.53, -0.01], [0, 1.42, 0], 0.05, 0.056, 0.03),
  ...sym((s) => capsule([0, 1.47, -0.025], [s * 0.16, 1.425, -0.01], 0.04, 0.045, 0.05)),
  // trunk
  ...sym((s) => ell([s * 0.172, 1.395, 0], [0.058, 0.06, 0.058], 0.05)),
  sell([0, 1.3, -0.002], [0.16, 0.155, 0.105], 2.6, 0.06),
  sell([0, 1.11, 0.004], [0.13, 0.15, 0.096], 2.4, 0.07),
  sell([0, 0.945, 0], [0.16, 0.1, 0.103], 2.4, 0.07),
  ...sym((s) => ell([s * 0.068, 0.895, -0.052], [0.074, 0.08, 0.06], 0.05)),
  // arms (slight A-pose)
  ...sym((s) => capsule([s * 0.185, 1.39, 0], [s * 0.243, 1.12, -0.012], 0.048, 0.037, 0.04)),
  ...sym((s) => capsule([s * 0.243, 1.12, -0.012], [s * 0.287, 0.885, 0.012], 0.037, 0.026, 0.02)),
  ...sym((s) => ell([s * 0.3, 0.81, 0.016], [0.021, 0.062, 0.042], 0.025)),
  ...sym((s) => capsule([s * 0.296, 0.86, 0.045], [s * 0.296, 0.8, 0.062], 0.012, 0.01, 0.015)),
  // legs
  ...sym((s) => capsule([s * 0.088, 0.91, 0], [s * 0.1, 0.5, 0.005], 0.088, 0.05, 0.05)),
  ...sym((s) => capsule([s * 0.1, 0.495, 0.005], [s * 0.1, 0.08, -0.012], 0.049, 0.031, 0.02)),
  ...sym((s) => ell([s * 0.1, 0.355, -0.024], [0.046, 0.095, 0.046], 0.04)),
  ...sym((s) => capsule([s * 0.1, 0.036, -0.035], [s * 0.112, 0.024, 0.13], 0.032, 0.024, 0.03)),
  ...sym((s) => ell([s * 0.104, 0.03, 0.05], [0.04, 0.026, 0.07], 0.03))
]

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

function primSDF(pr, x, y, z) {
  if (pr.type === 'sell') {
    const n = pr.n
    const px = Math.abs((x - pr.c[0]) / pr.r[0])
    const py = Math.abs((y - pr.c[1]) / pr.r[1])
    const pz = Math.abs((z - pr.c[2]) / pr.r[2])
    const k = Math.pow(Math.pow(px, n) + Math.pow(py, n) + Math.pow(pz, n), 1 / n)
    return (k - 1) * Math.min(pr.r[0], pr.r[1], pr.r[2])
  }
  if (pr.type === 'ell') {
    const px = (x - pr.c[0]) / pr.r[0]
    const py = (y - pr.c[1]) / pr.r[1]
    const pz = (z - pr.c[2]) / pr.r[2]
    const k0 = Math.sqrt(px * px + py * py + pz * pz)
    const qx = px / pr.r[0]
    const qy = py / pr.r[1]
    const qz = pz / pr.r[2]
    const k1 = Math.sqrt(qx * qx + qy * qy + qz * qz)
    return k1 === 0 ? -Math.min(...pr.r) : (k0 * (k0 - 1)) / k1
  }
  const [ax, ay, az] = pr.a
  const bx = pr.b[0] - ax
  const by = pr.b[1] - ay
  const bz = pr.b[2] - az
  const pax = x - ax
  const pay = y - ay
  const paz = z - az
  const h = Math.min(1, Math.max(0, (pax * bx + pay * by + paz * bz) / (bx * bx + by * by + bz * bz)))
  const dx = pax - bx * h
  const dy = pay - by * h
  const dz = paz - bz * h
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (pr.ra + (pr.rb - pr.ra) * h)
}

function primBounds(pr) {
  const pad = pr.k + 0.02
  if (pr.type === 'ell' || pr.type === 'sell') return pr.c.map((c, i) => [c - pr.r[i] - pad, c + pr.r[i] + pad])
  const r = Math.max(pr.ra, pr.rb) + pad
  return [0, 1, 2].map((i) => [Math.min(pr.a[i], pr.b[i]) - r, Math.max(pr.a[i], pr.b[i]) + r])
}

/** Signed distance to the body surface (negative inside). */
export function bodySDF(x, y, z) {
  let d = 1
  for (const pr of BODY_PRIMITIVES) d = smin(d, primSDF(pr, x, y, z), pr.k)
  return d
}

let cached = null

/**
 * Build the body surface geometry. The result is cached for the session.
 * resolution: marching-cubes grid size (cube) – 96 is fast, 128 is smoother.
 */
export function buildBodyShell(resolution = 112) {
  if (cached && cached.userData.resolution === resolution) return cached
  const center = [0, 0.865, 0]
  const half = 0.9
  const mc = new MarchingCubes(resolution, new THREE.MeshBasicMaterial(), false, false, 400000)
  const n = resolution
  const sdf = new Float32Array(n * n * n).fill(1)
  const toIdx = (w, axis) => Math.round(((w - center[axis]) / half) * (n / 2) + n / 2)
  const toW = (i, axis) => ((i - n / 2) / (n / 2)) * half + center[axis]

  for (const pr of BODY_PRIMITIVES) {
    const b = primBounds(pr)
    const x0 = Math.max(1, toIdx(b[0][0], 0))
    const x1 = Math.min(n - 2, toIdx(b[0][1], 0))
    const y0 = Math.max(1, toIdx(b[1][0], 1))
    const y1 = Math.min(n - 2, toIdx(b[1][1], 1))
    const z0 = Math.max(1, toIdx(b[2][0], 2))
    const z1 = Math.min(n - 2, toIdx(b[2][1], 2))
    for (let zi = z0; zi <= z1; zi++) {
      const wz = toW(zi, 2)
      for (let yi = y0; yi <= y1; yi++) {
        const wy = toW(yi, 1)
        const off = zi * n * n + yi * n
        for (let xi = x0; xi <= x1; xi++) {
          const q = off + xi
          sdf[q] = smin(sdf[q], primSDF(pr, toW(xi, 0), wy, wz), pr.k)
        }
      }
    }
  }
  for (let i = 0; i < sdf.length; i++) mc.field[i] = -sdf[i]
  mc.isolation = 0
  mc.update()

  const count = mc.count
  const pos = new Float32Array(mc.positionArray.subarray(0, count * 3))
  const nor = new Float32Array(mc.normalArray.subarray(0, count * 3))
  for (let i = 0; i < count; i++) {
    pos[i * 3] = pos[i * 3] * half + center[0]
    pos[i * 3 + 1] = pos[i * 3 + 1] * half + center[1]
    pos[i * 3 + 2] = pos[i * 3 + 2] * half + center[2]
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  geo.normalizeNormals()
  geo.computeBoundingSphere()
  geo.userData.resolution = resolution
  mc.geometry.dispose()
  cached = geo
  return geo
}
