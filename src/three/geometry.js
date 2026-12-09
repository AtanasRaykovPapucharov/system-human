import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (x, y, z) => new THREE.Vector3(x, y, z)
const toV = (p) => (p.isVector3 ? p : V(p[0], p[1], p[2]))

/** Strip a geometry down to position + normal so geometries can be merged. */
export function clean(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone()
  Object.keys(g.attributes).forEach((k) => k !== 'position' && k !== 'normal' && g.deleteAttribute(k))
  if (!g.attributes.normal) g.computeVertexNormals()
  return g
}

/** Merge a list of geometries (any attributes) into one non-indexed position/normal geometry. */
export function merge(list) {
  const flat = list.filter(Boolean).map(clean)
  if (flat.length === 1) return flat[0]
  return mergeGeometries(flat, false)
}

/**
 * Smooth blob: an icosphere with radii (rx, ry, rz) whose unit-space vertices
 * are transformed by `deform(v)` (v is a THREE.Vector3 on the unit sphere, mutate it).
 */
export function blob(rx, ry, rz, deform, detail = 4) {
  let g = new THREE.IcosahedronGeometry(1, detail)
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  g = mergeVertices(g)
  const pos = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    if (deform) deform(v)
    pos.setXYZ(i, v.x * rx, v.y * ry, v.z * rz)
  }
  g.computeVertexNormals()
  return g
}

export function ellipsoid(rx, ry, rz, detail = 3) {
  return blob(rx, ry, rz, null, detail)
}

/**
 * Tube along a Catmull-Rom curve with a variable radius.
 * radius: number or fn(t) → number, t in [0,1].
 */
export function tube(points, radius = 0.01, { segments, radial = 10, caps = true, tension = 0.5, curveType = 'catmullrom' } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(toV), false, curveType, tension)
  const len = curve.getLength()
  const seg = segments || Math.max(8, Math.min(400, Math.round(len * 160)))
  const g = new THREE.TubeGeometry(curve, seg, 1, radial, false)
  const rf = typeof radius === 'function' ? radius : () => radius
  const pos = g.attributes.position
  const c = new THREE.Vector3()
  const p = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    const tt = i / seg
    curve.getPointAt(tt, c)
    const r = rf(tt)
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j
      p.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(r).add(c)
      pos.setXYZ(idx, p.x, p.y, p.z)
    }
  }
  const parts = [g]
  if (caps) {
    const r0 = rf(0)
    const r1 = rf(1)
    if (r0 > 0.0005) parts.push(new THREE.SphereGeometry(r0, radial, 6).translate(...curve.getPointAt(0).toArray()))
    if (r1 > 0.0005) parts.push(new THREE.SphereGeometry(r1, radial, 6).translate(...curve.getPointAt(1).toArray()))
  }
  const out = merge(parts)
  out.userData.curve = curve
  return out
}

/** Spindle-shaped (fusiform) muscle between a and b. */
export function fusiform(a, b, maxR, { bias = 0.5, min = 0.15, bulge = [], radial = 14 } = {}) {
  const A = toV(a)
  const B = toV(b)
  const pts = [A]
  const n = 4
  for (let i = 1; i < n; i++) {
    const tt = i / n
    const pt = A.clone().lerp(B, tt)
    if (bulge.length) pt.add(toV(bulge).multiplyScalar(Math.sin(Math.PI * tt)))
    pts.push(pt)
  }
  pts.push(B)
  return tube(
    pts,
    (tt) => {
      const s = tt < bias ? tt / bias : (1 - tt) / (1 - bias)
      return maxR * (min + (1 - min) * Math.pow(Math.sin((Math.PI / 2) * s), 0.8))
    },
    { radial }
  )
}

/** Long bone with flared ends (epiphyses). */
export function longBone(a, b, r, { headA = 1.8, headB = 1.6 } = {}) {
  const A = toV(a)
  const B = toV(b)
  const shaft = tube(
    [A, A.clone().lerp(B, 0.5), B],
    (tt) => r * (1 + 0.55 * Math.pow(Math.abs(tt - 0.5) * 2, 4)),
    { radial: 10, caps: false }
  )
  const ea = new THREE.SphereGeometry(r * headA, 12, 10).translate(A.x, A.y, A.z)
  const eb = new THREE.SphereGeometry(r * headB, 12, 10).translate(B.x, B.y, B.z)
  return merge([shaft, ea, eb])
}

/** Place a geometry: scale, rotate (Euler XYZ, radians) and translate. */
export function place(geo, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const m = new THREE.Matrix4().compose(
    toV(pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])),
    Array.isArray(scale) ? toV(scale) : V(scale, scale, scale)
  )
  return geo.applyMatrix4(m)
}

/** Mirror across the sagittal plane (x → -x), keeping correct winding. */
export function mirrorX(geo) {
  const g = geo.clone()
  g.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1))
  if (g.index) {
    const idx = g.index.array
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  } else {
    const swap = (attr) => {
      if (!attr) return
      const a = attr.array
      const s = attr.itemSize
      for (let i = 0; i < attr.count; i += 3) {
        for (let k = 0; k < s; k++) {
          const t1 = a[(i + 1) * s + k]
          a[(i + 1) * s + k] = a[(i + 2) * s + k]
          a[(i + 2) * s + k] = t1
        }
      }
    }
    swap(g.attributes.position)
    swap(g.attributes.normal)
  }
  return g
}

/** Geometry + its mirror image merged. */
export function bilateral(geo) {
  return merge([geo, mirrorX(geo)])
}

/** Mirror a list of points across x. */
export const mirrorPts = (pts) => pts.map((p) => (p.isVector3 ? V(-p.x, p.y, p.z) : [-p[0], p[1], p[2]]))
