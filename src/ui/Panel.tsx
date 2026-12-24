import { ChevronRight, Pencil, Plus, Trash2, TriangleAlert, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import { useData, useFocus, useView, type Tab } from '../data/store'
import {
  assetsOfGedung, assetsOfLantai, semuaAset, sortedLantai, STATUS_COLOR, STATUS_LABEL,
  type Asset, type AssetStatus, type Lokasi, type MaintenanceStatus,
} from '../data/types'
import { assetIcon } from '../scene/Pin'
import * as act from './actions'

const tgl = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
const rupiah = (n: number) => (n ? `Rp${n.toLocaleString('id-ID')}` : 'Belum ditentukan')
const STATUS = Object.keys(STATUS_LABEL) as AssetStatus[]

const Status = ({ s }: { s: AssetStatus | null }) => <span className="status" data-status={s ?? 'kosong'}>{s ? STATUS_LABEL[s] : 'Kosong'}</span>

/** Batang komposisi status aset. */
function Bar({ assets }: { assets: Asset[] }) {
  return (
    <span className="bar" aria-hidden>
      {STATUS.map((s) => {
        const n = assets.filter((a) => a.status === s).length
        return n > 0 && <i key={s} style={{ flexGrow: n, background: STATUS_COLOR[s] }} />
      })}
    </span>
  )
}
function Baris({ title, sub, right, assets, icon, onClick }: { title: string; sub: string; right?: ReactNode; assets?: Asset[]; icon?: ReactNode; onClick(): void }) {
  return (
    <li>
      <button type="button" className="item" onClick={onClick}>
        {icon}
        <span className="grow"><b>{title}</b><small>{sub}</small>{assets && assets.length > 0 && <Bar assets={assets} />}</span>
        {right ?? <ChevronRight size={16} />}
      </button>
    </li>
  )
}
function Alat({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  return (
    <span className="row">
      {onEdit && <button type="button" className="icon" aria-label="Edit" title="Edit" onClick={onEdit}><Pencil size={16} /></button>}
      {onDelete && <button type="button" className="icon" aria-label="Hapus" title="Hapus" onClick={onDelete}><Trash2 size={16} /></button>}
    </span>
  )
}
const Kepala = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <header className="kepala"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{children}</header>
)
const Tambah = ({ label, onClick }: { label: string; onClick(): void }) => (
  <button type="button" className="ghost wide" onClick={onClick}><Plus size={16} />{label}</button>
)

function Jelajah({ admin }: { admin: boolean }) {
  const list = useData((s) => s.gedung)
  const maintenance = useData((s) => s.maintenance)
  const { updateAsset, addLantai } = useData.getState()
  const setFocus = useView((s) => s.setFocus)
  const { gedung, lantai, ruangan, asset } = useFocus()

  if (!gedung) return (
    <>
      <Kepala title="Kawasan" sub={`${list.length} gedung, ${semuaAset(list).length} aset`} />
      <ul>{list.map((g) => {
        const a = assetsOfGedung(g)
        return <Baris key={g.id} title={g.name} sub={`${g.lantai.length} lantai, ${a.length} aset`} assets={a} onClick={() => setFocus({ gedungId: g.id })} />
      })}</ul>
      {!list.length && <p className="kosong">Belum ada gedung di kawasan ini.</p>}
      {admin && <Tambah label="Tambah gedung" onClick={() => act.formGedung()} />}
    </>
  )
  if (!lantai) return (
    <>
      <Kepala title={gedung.name} sub={gedung.alamat}>{admin && <Alat onEdit={() => act.formGedung(gedung)} onDelete={() => act.hapusGedung(gedung)} />}</Kepala>
      <p className="meta">Penanggung jawab: {gedung.penanggungJawab}</p>
      <ul>{sortedLantai(gedung).reverse().map((l) => {
        const a = assetsOfLantai(l)
        return <Baris key={l.id} title={l.name} sub={`${l.ruangan.length} ruangan, ${a.length} aset`} assets={a} onClick={() => setFocus({ gedungId: gedung.id, lantaiId: l.id })} />
      })}</ul>
      {admin && gedung.lantai.length < 12 && <Tambah label="Tambah lantai" onClick={() => addLantai(gedung.id)} />}
    </>
  )
  const base = { gedungId: gedung.id, lantaiId: lantai.id }
  if (!ruangan) return (
    <>
      <Kepala title={lantai.name} sub={gedung.name}>{admin && <Alat onDelete={() => act.hapusLantai(gedung, lantai)} />}</Kepala>
      <ul>{lantai.ruangan.map((r) => (
        <Baris key={r.id} title={r.name} sub={`${r.tipe}, ${r.assets.length} aset`} assets={r.assets} onClick={() => setFocus({ ...base, ruanganId: r.id })} />
      ))}</ul>
      {!lantai.ruangan.length && <p className="kosong">Lantai ini masih kosong. {admin && 'Tambahkan ruangan untuk mengisinya.'}</p>}
      {admin && lantai.ruangan.length < 8 && <Tambah label="Tambah ruangan" onClick={() => act.formRuangan(lantai)} />}
    </>
  )
  if (!asset) return (
    <>
      <Kepala title={ruangan.name} sub={`${ruangan.tipe}, kapasitas ${ruangan.kapasitas} orang`}>
        {admin && <Alat onEdit={() => act.formRuangan(lantai, ruangan)} onDelete={() => act.hapusRuangan(ruangan)} />}
      </Kepala>
      <ul>{ruangan.assets.map((a) => {
        const Icon = assetIcon(a)
        return <Baris key={a.id} title={a.name} sub={a.category} icon={<Icon size={19} />} right={<Status s={a.status} />} onClick={() => setFocus({ ...base, ruanganId: ruangan.id, assetId: a.id })} />
      })}</ul>
      {!ruangan.assets.length && <p className="kosong">Belum ada aset di ruangan ini.</p>}
      {admin && <Tambah label="Tambah aset" onClick={() => act.formAsset(ruangan)} />}
    </>
  )
  const jadwal = maintenance.filter((m) => m.assetId === asset.id)
  return (
    <>
      <Kepala title={asset.name} sub={`${ruangan.name}, ${lantai.name}, ${gedung.name}`}>
        {admin && <Alat onEdit={() => act.formAsset(ruangan, asset)} onDelete={() => act.hapusAsset(asset)} />}
      </Kepala>
      <div className="kondisi" data-status={asset.status}>
        <Status s={asset.status} />
        <strong>{asset.kondisi}%</strong>
        <span className="meter"><i style={{ width: `${asset.kondisi}%` }} /></span>
        <small>Kondisi aset</small>
      </div>
      <dl>
        <dt>Kategori</dt><dd>{asset.category}</dd>
        <dt>Merek</dt><dd>{asset.brand}</dd>
        <dt>Nomor seri</dt><dd>{asset.serialNumber}</dd>
        <dt>Maintenance terakhir</dt><dd>{tgl(asset.lastMaintenance)}</dd>
      </dl>
      {admin && (
        <fieldset className="pilih"><legend>Ubah status</legend>
          {STATUS.map((s) => (
            <button key={s} type="button" data-status={s} aria-pressed={asset.status === s} onClick={() => updateAsset(asset.id, { status: s })}>{STATUS_LABEL[s]}</button>
          ))}
        </fieldset>
      )}
      <div className="row">
        <button type="button" className="primary grow" onClick={() => act.formLaporan(asset)}><TriangleAlert size={16} />Laporkan</button>
        {admin && <button type="button" className="ghost grow" onClick={() => act.formMaintenance(asset)}><Wrench size={16} />Jadwalkan</button>}
      </div>
      {jadwal.length > 0 && <><h3>Riwayat maintenance</h3><ul className="riwayat">{jadwal.map((m) => (
        <li key={m.id}><b>{m.deskripsi}</b><small>{tgl(m.tanggal)}, {m.teknisi}, {m.status}</small></li>
      ))}</ul></>}
    </>
  )
}

const useLokasi = () => {
  const list = useData((s) => s.gedung)
  return new Map(semuaAset(list).map((l) => [l.asset.id, l]))
}
export const keAset = (l: Lokasi) =>
  useView.getState().setFocus({ gedungId: l.gedung.id, lantaiId: l.lantai.id, ruanganId: l.ruangan.id, assetId: l.asset.id })

function Ringkasan() {
  const list = useData((s) => s.gedung)
  const laporan = useData((s) => s.laporan)
  const maintenance = useData((s) => s.maintenance)
  const semua = semuaAset(list)
  const n = (s: AssetStatus) => semua.filter((x) => x.asset.status === s).length
  const perhatian = semua.filter((x) => x.asset.status === 'rusak' || x.asset.status === 'maintenance')
    .sort((a, b) => a.asset.kondisi - b.asset.kondisi)
  const grup = new Map<string, Asset[]>()
  for (const { asset } of semua) grup.set(asset.category, [...(grup.get(asset.category) ?? []), asset])
  const kategori = [...grup].sort((a, b) => b[1].length - a[1].length)
  const persen = semua.length ? Math.round((n('baik') / semua.length) * 100) : 0
  return (
    <>
      <Kepala title="Ringkasan" sub={`${semua.length} aset di ${list.length} gedung`} />
      <div className="besar"><strong>{persen}%</strong><span>aset dalam kondisi baik</span></div>
      <Bar assets={semua.map((x) => x.asset)} />
      <ul className="angka">{STATUS.map((s) => <li key={s}><Status s={s} /><b>{n(s)}</b></li>)}</ul>
      <dl>
        <dt>Laporan baru</dt><dd>{laporan.filter((l) => l.status === 'baru').length}</dd>
        <dt>Maintenance berjalan</dt><dd>{maintenance.filter((m) => m.status !== 'selesai').length}</dd>
        <dt>Total biaya tercatat</dt><dd>{rupiah(maintenance.reduce((s, m) => s + m.biaya, 0))}</dd>
      </dl>
      <h3>Perlu perhatian</h3>
      <ul>{perhatian.map((x) => {
        const Icon = assetIcon(x.asset)
        return <Baris key={x.asset.id} title={x.asset.name} sub={`${x.ruangan.name}, kondisi ${x.asset.kondisi}%`} icon={<Icon size={19} />} right={<Status s={x.asset.status} />} onClick={() => keAset(x)} />
      })}</ul>
      {!perhatian.length && <p className="kosong">Tidak ada aset yang bermasalah.</p>}
      <h3>Aset per kategori</h3>
      <ul className="kategori">{kategori.map(([k, v]) => (
        <li key={k}><span>{k}</span><span style={{ width: `${(v.length / kategori[0][1].length) * 100}%` }}><Bar assets={v} /></span><b>{v.length}</b></li>
      ))}</ul>
    </>
  )
}

function DaftarLaporan({ admin }: { admin: boolean }) {
  const laporan = useData((s) => s.laporan)
  const tindak = useData((s) => s.tindakLaporan)
  const lokasi = useLokasi()
  return (
    <>
      <Kepala title="Laporan kerusakan" sub={`${laporan.filter((l) => l.status === 'baru').length} belum ditindak`} />
      <button type="button" className="primary wide" onClick={() => act.formLaporan()}><TriangleAlert size={16} />Buat laporan</button>
      <ul className="kartu">{laporan.map((l) => {
        const x = lokasi.get(l.assetId)
        return x && (
          <li key={l.id}>
            <div className="row between"><b>{x.asset.name}</b><span className="tag" data-tag={l.status}>{l.status}</span></div>
            <p>{l.deskripsi}</p>
            <small>{l.pelapor}, {tgl(l.tanggal)}, prioritas {l.prioritas}<br />{x.ruangan.name}, {x.lantai.name}, {x.gedung.name}</small>
            <div className="row">
              <button type="button" className="ghost" onClick={() => keAset(x)}>Lihat di 3D</button>
              {admin && l.status === 'baru' && <button type="button" className="ghost" onClick={() => tindak(l.id)}>Tindak lanjuti</button>}
            </div>
          </li>
        )
      })}</ul>
      {!laporan.length && <p className="kosong">Belum ada laporan.</p>}
    </>
  )
}

const LANJUT: Record<MaintenanceStatus, [MaintenanceStatus, string] | null> = {
  menunggu: ['proses', 'Mulai kerjakan'], proses: ['selesai', 'Tandai selesai'], selesai: null,
}
function DaftarMaintenance() {
  const list = useData((s) => s.maintenance)
  const setStatus = useData((s) => s.setMaintenanceStatus)
  const lokasi = useLokasi()
  const urut = ['proses', 'menunggu', 'selesai']
  return (
    <>
      <Kepala title="Maintenance" sub={`${list.filter((m) => m.status !== 'selesai').length} pekerjaan aktif`} />
      <button type="button" className="primary wide" onClick={() => act.formMaintenance()}><Wrench size={16} />Jadwalkan maintenance</button>
      <ul className="kartu">{[...list].sort((a, b) => urut.indexOf(a.status) - urut.indexOf(b.status)).map((m) => {
        const x = lokasi.get(m.assetId)
        const next = LANJUT[m.status]
        return x && (
          <li key={m.id}>
            <div className="row between"><b>{x.asset.name}</b><span className="tag" data-tag={m.status}>{m.status}</span></div>
            <p>{m.deskripsi}</p>
            <small>{tgl(m.tanggal)}, {m.teknisi}<br />Biaya: {rupiah(m.biaya)}</small>
            <div className="row">
              <button type="button" className="ghost" onClick={() => keAset(x)}>Lihat di 3D</button>
              {next && <button type="button" className="ghost" onClick={() => setStatus(m.id, next[0])}>{next[1]}</button>}
            </div>
          </li>
        )
      })}</ul>
      {!list.length && <p className="kosong">Belum ada jadwal maintenance.</p>}
    </>
  )
}

export function Panel() {
  const admin = useData((s) => s.user?.role === 'admin')
  const baru = useData((s) => s.laporan.filter((l) => l.status === 'baru').length)
  const { tab, set } = useView()
  const f = useView((s) => s.focus)
  const tabs: [Tab, string][] = [['jelajah', 'Jelajah'], ['ringkasan', 'Ringkasan'], ['laporan', 'Laporan']]
  if (admin) tabs.push(['maintenance', 'Maintenance'])
  return (
    <aside className="panel">
      <nav aria-label="Menu utama">{tabs.map(([id, label]) => (
        <button key={id} type="button" aria-current={tab === id || undefined} onClick={() => set({ tab: id })}>
          {label}{id === 'laporan' && baru > 0 && <em>{baru}</em>}
        </button>
      ))}</nav>
      <div className="isi" key={tab + JSON.stringify(f)}>
        {tab === 'jelajah' ? <Jelajah admin={admin} /> : tab === 'ringkasan' ? <Ringkasan />
          : tab === 'maintenance' && admin ? <DaftarMaintenance /> : <DaftarLaporan admin={admin} />}
      </div>
    </aside>
  )
}
