export type AssetStatus = 'baik' | 'maintenance' | 'rusak' | 'tidakAktif'
export type MaintenanceStatus = 'menunggu' | 'proses' | 'selesai'
export type LaporanStatus = 'baru' | 'ditindak' | 'selesai'
export type Prioritas = 'rendah' | 'sedang' | 'tinggi'

export interface Asset {
  id: string
  name: string
  category: string
  status: AssetStatus
  lastMaintenance: string
  serialNumber: string
  brand: string
  kondisi: number
}
export interface Ruangan {
  id: string
  name: string
  tipe: string
  kapasitas: number
  assets: Asset[]
}
export interface Lantai {
  id: string
  name: string
  nomor: number
  ruangan: Ruangan[]
}
export interface Gedung {
  id: string
  name: string
  alamat: string
  penanggungJawab: string
  lantai: Lantai[]
}
export interface Maintenance {
  id: string
  assetId: string
  deskripsi: string
  status: MaintenanceStatus
  tanggal: string
  teknisi: string
  biaya: number
}
export interface Laporan {
  id: string
  assetId: string
  deskripsi: string
  pelapor: string
  tanggal: string
  prioritas: Prioritas
  status: LaporanStatus
}
export interface User {
  name: string
  email: string
  role: 'admin' | 'karyawan'
}

export const KATEGORI = [
  'AC', 'Proyektor', 'Smart TV', 'Printer', 'CCTV', 'Lampu', 'Server', 'UPS',
  'Genset', 'Audio', 'Konferensi', 'Keamanan', 'Furniture',
]
export const TIPE_RUANGAN = [
  'Ruang Rapat', 'Ruang Kerja', 'Lobby', 'Ruang Eksekutif', 'Aula', 'Ruang Pelatihan', 'Gudang',
]
export const STATUS_LABEL: Record<AssetStatus, string> = {
  baik: 'Baik', maintenance: 'Maintenance', rusak: 'Rusak', tidakAktif: 'Tidak aktif',
}
export const STATUS_COLOR: Record<AssetStatus, string> = {
  baik: '#1f9d61', maintenance: '#d98a00', rusak: '#e0313a', tidakAktif: '#7d8791',
}

/** Kondisi terburuk; null bila tidak ada aset. */
export function worst(assets: Asset[]): AssetStatus | null {
  for (const s of ['rusak', 'maintenance', 'baik', 'tidakAktif'] as const)
    if (assets.some((a) => a.status === s)) return s
  return null
}
export const assetsOfLantai = (l: Lantai) => l.ruangan.flatMap((r) => r.assets)
export const assetsOfGedung = (g: Gedung) => g.lantai.flatMap(assetsOfLantai)
export const sortedLantai = (g: Gedung) => [...g.lantai].sort((a, b) => a.nomor - b.nomor)

export interface Lokasi { gedung: Gedung; lantai: Lantai; ruangan: Ruangan; asset: Asset }
export function semuaAset(list: Gedung[]): Lokasi[] {
  return list.flatMap((gedung) => gedung.lantai.flatMap((lantai) =>
    lantai.ruangan.flatMap((ruangan) => ruangan.assets.map((asset) => ({ gedung, lantai, ruangan, asset })))))
}
