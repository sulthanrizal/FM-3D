import { today, useData, useView } from '../data/store'
import { KATEGORI, STATUS_LABEL, TIPE_RUANGAN, semuaAset, type Asset, type AssetStatus, type Gedung, type Lantai, type Ruangan } from '../data/types'
import { useDialog, type Field } from './store'

const opts = (list: string[]) => list.map((x) => ({ value: x, label: x }))
const statusOpts = Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))
const open = useDialog.getState().open
const say = useDialog.getState().say
const db = useData.getState

export function formGedung(g?: Gedung) {
  const fields: Field[] = [
    { name: 'name', label: 'Nama gedung', value: g?.name },
    { name: 'alamat', label: 'Alamat', value: g?.alamat },
    { name: 'penanggungJawab', label: 'Penanggung jawab', value: g?.penanggungJawab },
  ]
  if (!g) fields.push({ name: 'jumlah', label: 'Jumlah lantai (1 sampai 12)', type: 'number', min: 1, max: 12, value: 3 })
  open({
    kind: 'form', title: g ? 'Edit gedung' : 'Tambah gedung', submit: 'Simpan', fields,
    onSubmit: ({ name, alamat, penanggungJawab, jumlah }) => {
      if (g) db().updateGedung(g.id, { name, alamat, penanggungJawab })
      else useView.getState().setFocus({ gedungId: db().addGedung({ name, alamat, penanggungJawab, jumlahLantai: Number(jumlah) }) })
      say(g ? 'Gedung diperbarui' : `${name} ditambahkan ke kawasan`)
    },
  })
}
const hapus = (title: string, body: string, fn: () => void) =>
  open({ kind: 'confirm', title, body, submit: 'Hapus', onSubmit: () => { fn(); say('Data dihapus') } })

export const hapusGedung = (g: Gedung) => hapus(`Hapus ${g.name}?`, 'Semua lantai, ruangan, aset, laporan, dan jadwal di dalamnya ikut terhapus.', () => {
  db().deleteGedung(g.id)
  useView.getState().setFocus({})
})
export const hapusLantai = (g: Gedung, l: Lantai) => hapus(`Hapus ${l.name}?`, 'Semua ruangan dan aset di lantai ini ikut terhapus.', () => {
  db().deleteLantai(g.id, l.id)
  useView.getState().setFocus({ gedungId: g.id })
})
export const hapusRuangan = (r: Ruangan) => hapus(`Hapus ${r.name}?`, 'Semua aset di ruangan ini ikut terhapus.', () => {
  db().deleteRuangan(r.id)
  useView.setState(({ focus }) => ({ focus: { gedungId: focus.gedungId, lantaiId: focus.lantaiId } }))
})
export const hapusAsset = (a: Asset) => hapus(`Hapus ${a.name}?`, 'Laporan dan jadwal maintenance aset ini ikut terhapus.', () => {
  db().deleteAsset(a.id)
  useView.getState().back()
})

export function formRuangan(l: Lantai, r?: Ruangan) {
  open({
    kind: 'form', title: r ? 'Edit ruangan' : 'Tambah ruangan', submit: 'Simpan',
    fields: [
      { name: 'name', label: 'Nama ruangan', value: r?.name },
      { name: 'tipe', label: 'Tipe (menentukan furniturnya)', type: 'select', options: opts(TIPE_RUANGAN), value: r?.tipe ?? 'Ruang Kerja' },
      { name: 'kapasitas', label: 'Kapasitas orang', type: 'number', min: 1, max: 1000, value: r?.kapasitas ?? 10 },
    ],
    onSubmit: ({ name, tipe, kapasitas }) => {
      const v = { name, tipe, kapasitas: Number(kapasitas) }
      if (r) db().updateRuangan(r.id, v)
      else db().addRuangan(l.id, v)
      say(r ? 'Ruangan diperbarui' : `${name} ditambahkan`)
    },
  })
}
export function formAsset(r: Ruangan, a?: Asset) {
  open({
    kind: 'form', title: a ? 'Edit aset' : 'Tambah aset', submit: 'Simpan',
    fields: [
      { name: 'name', label: 'Nama aset', value: a?.name },
      { name: 'category', label: 'Kategori (menentukan bentuk 3D)', type: 'select', options: opts(KATEGORI), value: a?.category ?? 'AC' },
      { name: 'status', label: 'Status', type: 'select', options: statusOpts, value: a?.status ?? 'baik' },
      { name: 'brand', label: 'Merek', value: a?.brand },
      { name: 'serialNumber', label: 'Nomor seri', value: a?.serialNumber },
      { name: 'kondisi', label: 'Kondisi (%)', type: 'number', min: 0, max: 100, value: a?.kondisi ?? 100 },
      { name: 'lastMaintenance', label: 'Maintenance terakhir', type: 'date', value: a?.lastMaintenance ?? today() },
    ],
    onSubmit: (v) => {
      const data = { ...v, status: v.status as AssetStatus, kondisi: Number(v.kondisi) } as Omit<Asset, 'id'>
      if (a) db().updateAsset(a.id, data)
      else db().addAsset(r.id, data)
      say(a ? 'Aset diperbarui' : `${v.name} dipasang di ${r.name}`)
    },
  })
}
const pilihAset = (a?: Asset): Field => ({
  name: 'assetId', label: 'Aset', type: 'select', value: a?.id,
  options: semuaAset(db().gedung).map((x) => ({ value: x.asset.id, label: `${x.asset.name} (${x.ruangan.name}, ${x.gedung.name})` })),
})
export function formLaporan(a?: Asset) {
  open({
    kind: 'form', title: 'Laporkan kerusakan', submit: 'Kirim laporan',
    fields: [
      pilihAset(a),
      { name: 'deskripsi', label: 'Apa yang rusak?', type: 'textarea' },
      { name: 'prioritas', label: 'Prioritas', type: 'select', value: 'sedang', options: opts(['rendah', 'sedang', 'tinggi']) },
    ],
    onSubmit: (v) => {
      db().addLaporan({ assetId: v.assetId, deskripsi: v.deskripsi, prioritas: v.prioritas as 'rendah' | 'sedang' | 'tinggi' })
      say('Laporan terkirim. Aset ditandai rusak.')
    },
  })
}
export function formMaintenance(a?: Asset) {
  open({
    kind: 'form', title: 'Jadwalkan maintenance', submit: 'Jadwalkan',
    fields: [
      pilihAset(a),
      { name: 'deskripsi', label: 'Pekerjaan', type: 'textarea' },
      { name: 'tanggal', label: 'Tanggal', type: 'date', value: today() },
      { name: 'teknisi', label: 'Teknisi' },
      { name: 'biaya', label: 'Perkiraan biaya (Rp)', type: 'number', min: 0, value: 0 },
    ],
    onSubmit: (v) => {
      db().addMaintenance({ assetId: v.assetId, deskripsi: v.deskripsi, tanggal: v.tanggal, teknisi: v.teknisi, biaya: Number(v.biaya) })
      say('Maintenance dijadwalkan')
    },
  })
}
export const konfirmasiReset = () => open({
  kind: 'confirm', title: 'Kembalikan data awal?', body: 'Semua perubahan di browser ini akan hilang.', submit: 'Reset data',
  onSubmit: () => { db().reset(); useView.getState().setFocus({}); say('Data kembali seperti awal') },
})
