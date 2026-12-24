import { sortedLantai, type Asset, type Gedung, type Lantai, type Ruangan } from '../data/types'
import { modelFor, type AssetModel } from './assetModels'
import type { V3 } from './kit'

export const H = 3.8 // tinggi lantai ke lantai
export const CLEAR = 3.4 // tinggi bersih sampai plafon

export interface Plot { x: number; z: number; w: number; d: number; hue: number }
const SPACE_X = 46, SPACE_Z = 44

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Letak dan ukuran setiap gedung; berpusat di titik nol. */
export function plots(list: Gedung[]): Map<string, Plot> {
  const cols = Math.max(1, Math.ceil(Math.sqrt(list.length)))
  const rows = Math.ceil(list.length / cols)
  return new Map(list.map((g, i) => {
    const h = hash(g.id)
    const besar = Math.max(1, ...g.lantai.map((l) => l.ruangan.length))
    return [g.id, {
      x: (i % cols - (cols - 1) / 2) * SPACE_X,
      z: (Math.floor(i / cols) - (rows - 1) / 2) * SPACE_Z,
      w: besar >= 3 ? 27 : 21 + (h % 3) * 1.5,
      d: 10 + ((h >> 4) % 3) * 0.5,
      hue: (h >> 8) % 3,
    }]
  }))
}
export function siteSize(list: Gedung[]) {
  const cols = Math.max(1, Math.ceil(Math.sqrt(list.length)))
  const rows = Math.max(1, Math.ceil(list.length / cols))
  return { w: (cols - 1) * SPACE_X + 30, d: (rows - 1) * SPACE_Z + 22 }
}
export const floorIndex = (g: Gedung, l: Lantai) => sortedLantai(g).findIndex((x) => x.id === l.id)

export interface Rect { x: number; z: number; w: number; d: number }
/** Bagi denah lantai: satu baris untuk 1–3 ruangan, dua baris bila lebih. */
export function roomRects(rooms: Ruangan[], w: number, d: number): Rect[] {
  const n = rooms.length
  if (!n) return []
  const iw = w - 0.5, id = d - 0.5
  const weight = (r: Ruangan) => (/Aula/.test(r.tipe) ? 1.5 : /Lobby/.test(r.tipe) ? 1.25 : 1)
  const row = (list: Ruangan[], z: number, depth: number): Rect[] => {
    const total = list.reduce((s, r) => s + weight(r), 0)
    let x = -iw / 2
    return list.map((r) => {
      const rw = (iw * weight(r)) / total
      x += rw
      return { x: x - rw / 2, z, w: rw, d: depth }
    })
  }
  if (n <= 3) return row(rooms, 0, id)
  const half = Math.ceil(n / 2)
  return [...row(rooms.slice(0, half), -id / 4, id / 2), ...row(rooms.slice(half), id / 4, id / 2)]
}

export interface Placed { asset: Asset; model: AssetModel; pos: V3; rot: number; scale: number }

/** Tata aset di dinding, plafon, dan sudut tanpa saling tumpuk. */
export function placeAssets(room: Rect, assets: Asset[]): Placed[] {
  const out: Placed[] = []
  const { w, d } = room
  const all = assets.map((asset) => ({ asset, model: modelFor(asset) }))
  const by = (...m: string[]) => all.filter((a) => m.includes(a.model.mount))

  // Dinding belakang dulu, lalu sisi kiri dan kanan.
  const walls = [
    { len: w - 0.8, at: (t: number): V3 => [t, 0, -d / 2 + 0.12], rot: 0, list: [] as typeof all },
    { len: d - 3.4, at: (t: number): V3 => [-w / 2 + 0.12, 0, -t + 0.9], rot: Math.PI / 2, list: [] as typeof all },
    { len: d - 3.4, at: (t: number): V3 => [w / 2 - 0.12, 0, t + 0.9], rot: -Math.PI / 2, list: [] as typeof all },
  ]
  const used = (l: typeof all) => l.reduce((s, a) => s + a.model.size[0] + 0.35, 0.35)
  const screen = by('proyektor').length ? 3.1 : 0 // ruang untuk layar proyektor
  for (const a of by('dinding', 'lantai')) {
    const fit = walls.find((x, i) => used(x.list) + a.model.size[0] + 0.35 + (i ? 0 : screen) <= x.len)
    ;(fit ?? walls.reduce((p, q) => (used(p.list) / p.len < used(q.list) / q.len ? p : q))).list.push(a)
  }
  walls.forEach((wall, i) => {
    const scale = Math.min(1, wall.len / used(wall.list))
    const sum = wall.list.reduce((s, a) => s + a.model.size[0] * scale, 0) + (i ? 0 : screen)
    const gap = (wall.len - sum) / (wall.list.length + (i || !screen ? 1 : 2))
    let t = -wall.len / 2 + gap + (i ? 0 : screen ? screen + gap : 0)
    for (const a of wall.list) {
      const aw = a.model.size[0] * scale
      const [x, , z] = wall.at(t + aw / 2)
      out.push({ ...a, pos: [x, a.model.mount === 'dinding' ? 1.55 : 0, z], rot: wall.rot, scale })
      t += aw + gap
    }
  })
  const spread = (list: typeof all, fn: (u: number, i: number) => V3) =>
    list.forEach((a, i) => out.push({ ...a, pos: fn((i + 1) / (list.length + 1) - 0.5, i), rot: 0, scale: 1 }))
  // Satu AC digeser dari tengah supaya tidak tepat di atas TV.
  const satu = by('ac').length === 1
  spread(by('ac'), (u) => [satu ? w * 0.27 : u * w, 2.95, -d / 2 + 0.1])
  spread(by('plafon'), (u) => [u * w, CLEAR, by('proyektor').length ? 2.2 : 0.6])
  spread(by('proyektor'), (_, i) => [screenX(room) + i * 0.8, CLEAR, -d / 2 + 4.3])
  by('sudut').forEach((a, i) => out.push({
    ...a, pos: [(i % 2 ? -1 : 1) * (w / 2 - 0.5), 2.85 - Math.floor(i / 2) * 0.4, -d / 2 + 0.12], rot: i % 2 ? 0.6 : -0.6, scale: 1,
  }))
  return out
}
/** Layar proyektor berada di ujung kiri dinding belakang. */
const screenX = (r: Rect) => (r.w < 5 ? 0 : -r.w / 2 + 0.4 + 1.9)

export interface Item { key: string; x: number; z: number; rot?: number; y?: number; s?: number }

/** Furnitur dekorasi sesuai tipe ruangan. */
export function furnish(room: Rect, tipe: string, assets: Asset[]): Item[] {
  const { w, d } = room
  const out: Item[] = []
  const put = (key: string, x: number, z: number, rot = 0, y = 0, s = 1) => out.push({ key, x, z, rot, y, s })
  const back = -d / 2 + 1.9, front = d / 2 - 0.7 // jalur aset dan jalur kaca
  const mid = (back + front) / 2, zone = front - back
  if (assets.some((a) => a.category === 'Proyektor')) put('layarProyektor', screenX(room), -d / 2 + 0.06)

  const grid = (cw: number, cd: number, fn: (x: number, z: number, i: number) => void, mw = w - 1.2, md = zone, cz = mid) => {
    const nx = Math.max(1, Math.floor(mw / cw)), nz = Math.max(1, Math.floor(md / cd))
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++)
      fn((i - (nx - 1) / 2) * (mw / nx), cz + (j - (nz - 1) / 2) * (md / nz), j * nx + i)
  }
  const tanaman = () => { put('potted_plant_02', w / 2 - 0.6, front + 0.1); if (w > 7) put('potted_plant_02', -w / 2 + 0.6, front + 0.1, 2) }

  if (/Rapat/.test(tipe)) {
    grid(5.2, 9, (x, z) => {
      put('mejaRapat', x, z)
      for (const dx of [-1.25, -0.42, 0.42, 1.25]) { put('kursiKantor', x + dx, z + 1.05, Math.PI + dx * 0.12); put('kursiKantor', x + dx, z - 1.05, dx * 0.15) }
      put('kursiKantor', x + 2.2, z, -Math.PI / 2); put('kursiKantor', x - 2.2, z, Math.PI / 2)
    }, 5.2, zone, mid)
    if (w > 9) { // sudut diskusi santai
      const x = w / 2 - 2.2
      put('karpet', x, mid, Math.PI / 2, 0, 0.85)
      put('sofa', x + 1.15, mid, -Math.PI / 2, 0, 0.9)
      put('modern_coffee_table_01', x + 0.1, mid)
      put('modern_arm_chair_01', x - 1.0, mid - 0.7, Math.PI / 2 - 0.2); put('modern_arm_chair_01', x - 1.0, mid + 0.7, Math.PI / 2 + 0.2)
      put('modern_wooden_cabinet', -w / 2 + 0.4, mid, Math.PI / 2)
    }
    tanaman()
  } else if (/Lobby/.test(tipe)) {
    put('resepsionis', -w * 0.18, back + 0.9); put('kursiKantor', -w * 0.18 - 0.7, back + 0.35); put('kursiKantor', -w * 0.18 + 0.7, back + 0.35)
    const x = w > 7 ? w * 0.2 : 0
    put('karpet', x, front - 1.9)
    put('sofa', x, front - 2.95); put('modern_coffee_table_01', x, front - 1.75, Math.PI / 2)
    put('modern_arm_chair_01', x - 0.75, front - 0.65, Math.PI - 0.25); put('modern_arm_chair_01', x + 0.75, front - 0.65, Math.PI + 0.25)
    tanaman()
  } else if (/Kerja/.test(tipe)) {
    grid(4.0, 3.9, (x, z) => {
      put('workstation', x, z)
      for (const dx of [-0.75, 0.75]) { put('kursiKantor', x + dx, z + 1.05, Math.PI + dx * 0.4); put('kursiKantor', x + dx, z - 1.05, dx * 0.3) }
    })
    tanaman()
  } else if (/Eksekutif|Direksi/.test(tipe)) {
    const x = w > 8 ? -w * 0.2 : 0
    put('mejaDireksi', x, back + 1.5); put('kursiKantor', x, back + 0.65)
    put('modern_arm_chair_01', x - 0.6, back + 2.9, Math.PI + 0.2); put('modern_arm_chair_01', x + 0.6, back + 2.9, Math.PI - 0.2)
    if (w > 8) {
      put('karpet', w * 0.24, mid + 0.7); put('sofa', w * 0.24, mid - 0.4)
      put('modern_coffee_table_01', w * 0.24, mid + 0.8, Math.PI / 2)
      put('mid_century_lounge_chair', w * 0.24, mid + 2.1, Math.PI)
    }
    put('wooden_display_shelves_01', w / 2 - 0.35, mid - 0.8, Math.PI)
    tanaman()
  } else if (/Aula/.test(tipe)) {
    put('panggung', Math.max(0, w / 2 - 3.6) * 0.35, back + 0.9)
    grid(0.62, 0.95, (x, z, i) => { if (Math.abs(x) > 0.45 || w < 5) put('kursiAula', x, z, Math.PI, 0, i ? 1 : 1) }, w - 2, zone - 3.3, front - (zone - 3.3) / 2)
  } else if (/Pelatihan/.test(tipe)) {
    grid(2.1, 1.75, (x, z) => { put('mejaPelatihan', x, z); put('kursiKantor', x - 0.4, z + 0.65, Math.PI); put('kursiKantor', x + 0.4, z + 0.65, Math.PI) }, w - 1.6, zone - 1.6, mid + 0.8)
  } else if (/Gudang/.test(tipe)) {
    grid(1.35, 2.6, (x, z, i) => {
      put('steel_frame_shelves_01', x, z)
      for (const [j, y] of [0.12, 0.63, 1.14].entries()) if ((i + j) % 4) put('cardboard_box_01', x + ((i + j) % 3 - 1) * 0.22, z, ((i * 5 + j) % 3) * 0.12, y, 0.9)
    }, w - 1.4, zone - 2.4, mid + 1.2)
  } else {
    put('karpet', 0, mid); put('sofa', 0, mid - 1); put('modern_coffee_table_01', 0, mid + 0.3, Math.PI / 2); tanaman()
  }
  return out
}
