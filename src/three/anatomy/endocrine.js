import { blob, ellipsoid, tube, merge, place, mirrorX } from '../geometry'

const GLAND = '#b48cff'

export function buildEndocrine(api) {
  api.part('hypothalamus', [{ geo: place(ellipsoid(0.0095, 0.0075, 0.01), { pos: [0, 1.632, 0.01] }), color: '#c9a2ff' }])

  api.part('pituitary', [
    {
      geo: merge([
        place(ellipsoid(0.0062, 0.005, 0.0055), { pos: [0, 1.613, 0.017] }),
        tube(
          [
            [0, 1.626, 0.013],
            [0, 1.618, 0.016]
          ],
          0.0018,
          { radial: 6 }
        )
      ]),
      color: GLAND
    }
  ])

  api.part('pineal', [{ geo: place(blob(0.0042, 0.0042, 0.0065, (v) => (v.z < 0 ? (v.x *= 1 + v.z * 0.5) : 0)), { pos: [0, 1.642, -0.026] }), color: GLAND }])

  const lobe = place(blob(0.0085, 0.018, 0.0085, (v) => (v.y > 0 ? (v.x *= 1 - 0.4 * v.y) : 0)), { pos: [0.0155, 1.46, 0.028], rot: [0, 0, -0.18] })
  const isthmus = tube(
    [
      [-0.012, 1.454, 0.036],
      [0, 1.452, 0.04],
      [0.012, 1.454, 0.036]
    ],
    0.0045,
    { radial: 8 }
  )
  api.part('thyroid', [{ geo: merge([lobe, mirrorX(lobe), isthmus]), color: '#a77df5' }])

  const para = []
  for (const s of [1, -1]) for (const y of [1.469, 1.451]) para.push(place(ellipsoid(0.0028, 0.0028, 0.0028, 2), { pos: [s * 0.019, y, 0.02] }))
  api.part('parathyroid', [{ geo: merge(para), color: '#d6b3ff' }])

  const adr = (s, y) =>
    place(
      blob(0.013, 0.01, 0.007, (v) => {
        if (v.y > 0) {
          v.x *= 1 - 0.7 * v.y
          v.z *= 1 - 0.5 * v.y
        }
      }),
      { pos: [s * 0.057, y, -0.046], rot: [0, 0, -s * 0.35] }
    )
  api.part('adrenals', [
    { geo: adr(1, 1.087), color: '#c38f5d' },
    { geo: adr(-1, 1.067), color: '#c38f5d' }
  ])
}
