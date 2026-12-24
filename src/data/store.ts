import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { seedGedung, seedLaporan, seedMaintenance } from './seed'
import type { Asset, AssetStatus, Gedung, Laporan, Maintenance, MaintenanceStatus, Prioritas, Ruangan, User } from './types'

/** Penyimpanan browser yang tidak menggagalkan aplikasi bila diblokir. */
const safeStorage: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* data tetap ada di memori */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* abaikan */ } },
}

const uid = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface DataState {
  gedung: Gedung[]
  laporan: Laporan[]
  maintenance: Maintenance[]
  user: User | null
  login(email: string, password: string): boolean
  logout(): void
  reset(): void
  addGedung(v: { name: string; alamat: string; penanggungJawab: string; jumlahLantai: number }): string
  updateGedung(id: string, v: Partial<Pick<Gedung, 'name' | 'alamat' | 'penanggungJawab'>>): void
  deleteGedung(id: string): void
  addLantai(gedungId: string): void
  deleteLantai(gedungId: string, lantaiId: string): void
  addRuangan(lantaiId: string, v: Omit<Ruangan, 'id' | 'assets'>): void
  updateRuangan(id: string, v: Partial<Omit<Ruangan, 'id' | 'assets'>>): void
  deleteRuangan(id: string): void
  addAsset(ruanganId: string, v: Omit<Asset, 'id'>): void
  updateAsset(id: string, v: Partial<Omit<Asset, 'id'>>): void
  deleteAsset(id: string): void
  addLaporan(v: { assetId: string; deskripsi: string; prioritas: Prioritas }): void
  tindakLaporan(id: string): void
  addMaintenance(v: Omit<Maintenance, 'id' | 'status'>): void
  setMaintenanceStatus(id: string, status: MaintenanceStatus): void
}

export const AKUN = [
  { name: 'Ahmad Fauzi', email: 'admin@fom.com', password: 'admin123', role: 'admin' },
  { name: 'Sari Dewi', email: 'sari@fom.com', password: 'karyawan123', role: 'karyawan' },
] as const

const mapRuangan = (list: Gedung[], fn: (r: Ruangan) => Ruangan | null): Gedung[] =>
  list.map((g) => ({ ...g, lantai: g.lantai.map((l) => ({ ...l, ruangan: l.ruangan.map(fn).filter((r) => r !== null) })) }))

const mapAsset = (list: Gedung[], id: string, fn: (a: Asset) => Asset | null) =>
  mapRuangan(list, (r) => r.assets.some((a) => a.id === id)
    ? { ...r, assets: r.assets.map((a) => (a.id === id ? fn(a) : a)).filter((a) => a !== null) }
    : r)

const setStatus = (list: Gedung[], id: string, status: AssetStatus) => mapAsset(list, id, (a) => ({ ...a, status }))

/** Buang laporan dan jadwal milik aset yang sudah tidak ada. */
function prune(s: Pick<DataState, 'laporan' | 'maintenance'>, gedung: Gedung[]) {
  const ids = new Set(gedung.flatMap((g) => g.lantai.flatMap((l) => l.ruangan.flatMap((r) => r.assets.map((a) => a.id)))))
  return {
    gedung,
    laporan: s.laporan.filter((x) => ids.has(x.assetId)),
    maintenance: s.maintenance.filter((x) => ids.has(x.assetId)),
  }
}

const initial = () => ({ gedung: seedGedung, laporan: seedLaporan, maintenance: seedMaintenance })

export const useData = create<DataState>()(persist((set, get) => ({
  ...initial(),
  user: null,
  login(email, password) {
    const a = AKUN.find((x) => x.email === email.trim().toLowerCase() && x.password === password)
    if (a) set({ user: { name: a.name, email: a.email, role: a.role } })
    return !!a
  },
  logout: () => set({ user: null }),
  reset: () => set(initial()),

  addGedung({ jumlahLantai, ...v }) {
    const id = uid('g')
    const lantai = Array.from({ length: jumlahLantai }, (_, i) => ({ id: uid('l'), name: `Lantai ${i + 1}`, nomor: i + 1, ruangan: [] }))
    set((s) => ({ gedung: [...s.gedung, { id, ...v, lantai }] }))
    return id
  },
  updateGedung: (id, v) => set((s) => ({ gedung: s.gedung.map((g) => (g.id === id ? { ...g, ...v } : g)) })),
  deleteGedung: (id) => set((s) => prune(s, s.gedung.filter((g) => g.id !== id))),
  addLantai: (gedungId) => set((s) => ({
    gedung: s.gedung.map((g) => {
      if (g.id !== gedungId) return g
      const nomor = Math.max(0, ...g.lantai.map((l) => l.nomor)) + 1
      return { ...g, lantai: [...g.lantai, { id: uid('l'), name: `Lantai ${nomor}`, nomor, ruangan: [] }] }
    }),
  })),
  deleteLantai: (gedungId, lantaiId) => set((s) => prune(s, s.gedung.map((g) =>
    g.id === gedungId ? { ...g, lantai: g.lantai.filter((l) => l.id !== lantaiId) } : g))),

  addRuangan: (lantaiId, v) => set((s) => ({
    gedung: s.gedung.map((g) => ({
      ...g,
      lantai: g.lantai.map((l) => (l.id === lantaiId ? { ...l, ruangan: [...l.ruangan, { id: uid('r'), ...v, assets: [] }] } : l)),
    })),
  })),
  updateRuangan: (id, v) => set((s) => ({ gedung: mapRuangan(s.gedung, (r) => (r.id === id ? { ...r, ...v } : r)) })),
  deleteRuangan: (id) => set((s) => prune(s, mapRuangan(s.gedung, (r) => (r.id === id ? null : r)))),

  addAsset: (ruanganId, v) => set((s) => ({
    gedung: mapRuangan(s.gedung, (r) => (r.id === ruanganId ? { ...r, assets: [...r.assets, { id: uid('a'), ...v }] } : r)),
  })),
  updateAsset: (id, v) => set((s) => ({ gedung: mapAsset(s.gedung, id, (a) => ({ ...a, ...v })) })),
  deleteAsset: (id) => set((s) => prune(s, mapAsset(s.gedung, id, () => null))),

  addLaporan: (v) => set((s) => ({
    laporan: [{ id: uid('lk'), ...v, pelapor: get().user?.name ?? 'Anonim', tanggal: today(), status: 'baru' }, ...s.laporan],
    gedung: setStatus(s.gedung, v.assetId, 'rusak'),
  })),
  tindakLaporan(id) {
    const lap = get().laporan.find((x) => x.id === id)
    if (!lap) return
    set((s) => ({
      laporan: s.laporan.map((x) => (x.id === id ? { ...x, status: 'ditindak' } : x)),
      gedung: setStatus(s.gedung, lap.assetId, 'maintenance'),
      maintenance: s.maintenance.some((m) => m.assetId === lap.assetId && m.status !== 'selesai')
        ? s.maintenance
        : [{ id: uid('m'), assetId: lap.assetId, deskripsi: lap.deskripsi, status: 'menunggu', tanggal: today(), teknisi: 'Belum ditugaskan', biaya: 0 }, ...s.maintenance],
    }))
  },
  addMaintenance: (v) => set((s) => ({ maintenance: [{ id: uid('m'), status: 'menunggu', ...v }, ...s.maintenance] })),
  setMaintenanceStatus(id, status) {
    const m = get().maintenance.find((x) => x.id === id)
    if (!m) return
    set((s) => ({
      maintenance: s.maintenance.map((x) => (x.id === id ? { ...x, status } : x)),
      gedung: mapAsset(s.gedung, m.assetId, (a) => status === 'selesai'
        ? { ...a, status: 'baik', kondisi: Math.max(a.kondisi, 90), lastMaintenance: today() }
        : status === 'proses' ? { ...a, status: 'maintenance' } : a),
      laporan: status === 'selesai'
        ? s.laporan.map((x) => (x.assetId === m.assetId ? { ...x, status: 'selesai' } : x))
        : s.laporan,
    }))
  },
}), { name: 'fm3d-data', version: 1, storage: createJSONStorage(() => safeStorage) }))

// ------------------------------------------------------------------ Tampilan

export interface Focus { gedungId?: string; lantaiId?: string; ruanganId?: string; assetId?: string }
export type Tab = 'jelajah' | 'ringkasan' | 'laporan' | 'maintenance'

interface ViewState {
  focus: Focus
  tab: Tab
  night: boolean
  quality: 'ultra' | 'ringan'
  hanyaRusak: boolean
  setFocus(f: Focus): void
  back(): void
  set(v: Partial<Pick<ViewState, 'tab' | 'night' | 'quality' | 'hanyaRusak'>>): void
}

export const useView = create<ViewState>()((set) => ({
  focus: {},
  tab: 'jelajah',
  night: false,
  quality: matchMedia('(max-width: 760px)').matches ? 'ringan' : 'ultra',
  hanyaRusak: false,
  setFocus: (focus) => set({ focus, tab: 'jelajah' }),
  back: () => set(({ focus: f }) => ({
    focus: f.assetId ? { ...f, assetId: undefined }
      : f.ruanganId ? { ...f, ruanganId: undefined }
        : f.lantaiId ? { gedungId: f.gedungId } : {},
  })),
  set: (v) => set(v),
}))

/** Fokus yang dijamin masih ada di data (mis. setelah gedung dihapus). */
export function useFocus() {
  const f = useView((s) => s.focus)
  const list = useData((s) => s.gedung)
  const gedung = list.find((g) => g.id === f.gedungId)
  const lantai = gedung?.lantai.find((l) => l.id === f.lantaiId)
  const ruangan = lantai?.ruangan.find((r) => r.id === f.ruanganId)
  const asset = ruangan?.assets.find((a) => a.id === f.assetId)
  const level = asset ? 'aset' : ruangan ? 'ruangan' : lantai ? 'lantai' : gedung ? 'gedung' : 'kawasan'
  return { gedung, lantai, ruangan, asset, level } as const
}
