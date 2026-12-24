import { BoxGeometry } from 'three'
import type { Ruangan } from '../data/types'
import { Kit } from './kit'
import { CLEAR, H, type Plot, type Rect } from './layout'
import { M } from './mats'

const G = CLEAR + 0.02 // tinggi kaca

const aksen = (hue: number) => [M.wood, M.alu, M.woodDark][hue]

/** Sirip vertikal dan kaca sepanjang satu sisi (lokal: x memanjang, z=0 bidang kaca). */
function fasad(k: Kit, len: number, at: (x: number, y: number, z: number) => [number, number, number], rot: number) {
  const n = Math.round(len / 1.5)
  k.add(M.glass, new BoxGeometry(len, G, 0.03), at(0, G / 2, 0), [0, rot, 0])
  for (let i = 0; i <= n; i++) k.box(M.frame, [0.055, G, 0.2], at(-len / 2 + (i * len) / n, G / 2, 0.05), 0, [0, rot, 0])
  for (const y of [0.05, 0.95, G - 0.05]) k.box(M.frame, [len, 0.06, 0.09], at(0, y, 0), 0, [0, rot, 0])
}

/** Pelat, dinding belakang, sisi kaca: selalu terlihat. */
export function lantaiBody({ w, d }: Plot, rooms: Ruangan[], rects: Rect[]) {
  const k = new Kit()
  k.box(M.slab, [w + 0.9, 0.36, d + 0.9], [0, -0.19, 0], 0.03)
  k.box(M.concrete, [w, G, 0.22], [0, G / 2, -d / 2 + 0.0])
  k.box(M.plaster, [w - 0.1, G, 0.03], [0, G / 2, -d / 2 + 0.13])
  for (const s of [-1, 1]) fasad(k, d, (x, y, z) => [s * (w / 2 + z), y, -s * x], (s * Math.PI) / 2)
  if (!rects.length) k.box(M.screed, [w - 0.1, 0.02, d - 0.1], [0, 0, 0])
  rects.forEach((r, i) => {
    const t = rooms[i].tipe
    const mat = /Lobby/.test(t) ? M.marble : /Gudang/.test(t) ? M.screed : /Kerja|Pelatihan/.test(t) ? M.carpet : M.wood
    k.box(mat, [r.w, 0.02, r.d], [r.x, 0, r.z])
    if (r.x + r.w / 2 < w / 2 - 0.5) { // sekat kaca ke ruangan sebelah
      const x = r.x + r.w / 2
      k.box(M.partition, [0.03, G, r.d], [x, G / 2, r.z])
      k.box(M.frosted, [0.036, 0.5, r.d], [x, 1.25, r.z])
      for (const y of [0.04, G - 0.03]) k.box(M.frame, [0.06, 0.07, r.d], [x, y, r.z])
      const n = Math.max(2, Math.round(r.d / 2.2))
      for (let j = 0; j <= n; j++) k.box(M.frame, [0.06, G, 0.05], [x, G / 2, r.z - r.d / 2 + (j * r.d) / n])
    }
    if (r.z < -0.5) { // sekat antar baris
      k.box(M.partition, [r.w, G, 0.03], [r.x, G / 2, r.z + r.d / 2])
      for (const y of [0.04, G - 0.03]) k.box(M.frame, [r.w, 0.07, 0.06], [r.x, y, r.z + r.d / 2])
    }
  })
  return k.build()
}

/** Muka depan: disembunyikan saat lantai dibuka. */
export function lantaiDepan({ w, d, hue }: Plot, dasar: boolean) {
  const k = new Kit()
  fasad(k, w, (x, y, z) => [x, y, d / 2 + z], 0)
  const lw = Math.min(5.5, w * 0.24)
  const x0 = hue % 2 ? w / 2 - lw : -w / 2
  for (let x = 0.12; x < lw; x += 0.22) k.box(aksen(hue), [0.07, H + 0.02, 0.16], [x0 + x, H / 2 - 0.18, d / 2 + 0.36])
  if (dasar) {
    k.box(M.frame, [5.2, 0.16, 2.8], [0, 3.0, d / 2 + 1.5], 0.02)
    k.box(M.wood, [5.0, 0.02, 2.6], [0, 2.91, d / 2 + 1.5])
    k.box(M.ceilingLight, [4.2, 0.01, 0.08], [0, 2.895, d / 2 + 2.2])
    for (const x of [-2.4, 2.4]) k.box(M.frame, [0.1, 2.95, 0.1], [x, 1.47, d / 2 + 2.7])
    for (const x of [-0.95, 0.95]) {
      k.box(M.frame, [0.1, 2.6, 0.14], [x * 2, 1.3, d / 2 + 0.08])
      k.box(M.steel, [0.035, 1.1, 0.05], [x * 0.12, 1.2, d / 2 + 0.16], 0.01)
    }
    k.box(M.frame, [3.9, 0.12, 0.14], [0, 2.62, d / 2 + 0.08])
  }
  return k.build()
}

/** Plafon dan lampunya: disembunyikan saat lantai dibuka. */
export function lantaiPlafon({ w, d }: Plot) {
  const k = new Kit()
  k.box(M.plaster, [w - 0.05, 0.03, d - 0.05], [0, CLEAR + 0.02, 0])
  const nx = Math.floor(w / 3), nz = Math.floor(d / 3)
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
    k.box(M.ceilingLight, [1.2, 0.015, 0.3], [(i - (nx - 1) / 2) * 3, CLEAR, (j - (nz - 1) / 2) * 3])
  return k.build()
}

export function atap({ w, d }: Plot) {
  const k = new Kit()
  k.box(M.slab, [w + 0.9, 0.4, d + 0.9], [0, -0.19, 0], 0.03)
  k.box(M.roof, [w + 0.2, 0.03, d + 0.2], [0, 0.02, 0])
  for (const s of [-1, 1]) {
    k.box(M.slab, [w + 0.9, 0.85, 0.2], [0, 0.4, s * (d / 2 + 0.35)], 0.02)
    k.box(M.slab, [0.2, 0.85, d + 0.9], [s * (w / 2 + 0.35), 0.4, 0], 0.02)
    k.box(M.alu, [w + 1, 0.05, 0.28], [0, 0.85, s * (d / 2 + 0.35)])
    k.box(M.alu, [0.28, 0.05, d + 1], [s * (w / 2 + 0.35), 0.85, 0])
  }
  return k.build()
}

/** Menara tangga dan lift di belakang gedung. */
export function inti({ d, hue }: Plot, floors: number) {
  const k = new Kit()
  const h = floors * H + 2.7
  const z = -d / 2 - 2.55
  k.box(M.concrete, [6.4, h, 4.7], [0, h / 2 - 0.3, z])
  k.box(M.alu, [6.6, 0.12, 4.9], [0, h - 0.28, z])
  for (const s of [-1, 1]) {
    k.box(M.frame, [0.05, h - 2, 1.3], [s * 3.2, h / 2 - 0.4, z])
    for (let i = 0; i < floors; i++) k.box(M.ceilingLight, [0.03, 2.2, 1.05], [s * 3.22, i * H + 1.8, z])
  }
  for (let y = 0.4; y < 1.9; y += 0.18) k.box(aksen(hue), [6.5, 0.07, 0.1], [0, floors * H + y, z + 2.38])
  return k.build()
}
