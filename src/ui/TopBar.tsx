import { ArrowLeft, CircleAlert, Gauge, LogOut, Moon, RotateCcw, Search, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useData, useFocus, useView } from '../data/store'
import { semuaAset, STATUS_LABEL } from '../data/types'
import { assetIcon } from '../scene/Pin'
import { konfirmasiReset } from './actions'
import { keAset } from './Panel'
import { useDialog } from './store'

function Pencarian() {
  const list = useData((s) => s.gedung)
  const [q, setQ] = useState('')
  const kata = q.trim().toLowerCase()
  const hasil = kata ? semuaAset(list).filter((x) =>
    `${x.asset.name} ${x.asset.category} ${x.asset.brand} ${x.asset.serialNumber} ${x.ruangan.name} ${x.gedung.name} ${STATUS_LABEL[x.asset.status]}`.toLowerCase().includes(kata)).slice(0, 7) : []
  const pilih = (x: (typeof hasil)[number]) => { keAset(x); setQ('') }
  return (
    <form className="cari" role="search" onSubmit={(e) => { e.preventDefault(); if (hasil[0]) pilih(hasil[0]) }}>
      <Search size={16} />
      <input id="cari" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari aset, ruangan, merek" aria-label="Cari aset" autoComplete="off" />
      {kata && (
        <ul>{hasil.map((x) => {
          const Icon = assetIcon(x.asset)
          return (
            <li key={x.asset.id}><button type="button" className="item" onClick={() => pilih(x)}>
              <Icon size={18} /><span className="grow"><b>{x.asset.name}</b><small>{x.ruangan.name}, {x.gedung.name}</small></span>
              <span className="status" data-status={x.asset.status}>{STATUS_LABEL[x.asset.status]}</span>
            </button></li>
          )
        })}{!hasil.length && <li className="kosong">Tidak ditemukan</li>}</ul>
      )}
    </form>
  )
}

export function TopBar() {
  const { gedung, lantai, ruangan, asset, level } = useFocus()
  const { night, quality, hanyaRusak, set, setFocus, back } = useView()
  const { user, logout } = useData()
  const adaDialog = useDialog((s) => !!s.dialog)
  const ref = useRef(level)
  ref.current = level

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !adaDialog && ref.current !== 'kawasan' && !(e.target instanceof HTMLInputElement)) back()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [adaDialog, back])

  const jalur = [
    { label: 'Kawasan', go: () => setFocus({}) },
    gedung && { label: gedung.name, go: () => setFocus({ gedungId: gedung.id }) },
    gedung && lantai && { label: lantai.name, go: () => setFocus({ gedungId: gedung.id, lantaiId: lantai.id }) },
    gedung && lantai && ruangan && { label: ruangan.name, go: () => setFocus({ gedungId: gedung.id, lantaiId: lantai.id, ruanganId: ruangan.id }) },
    asset && { label: asset.name, go: () => {} },
  ].filter((x) => !!x)

  return (
    <header className="atas">
      <div className="jalur">
        {level !== 'kawasan' && <button type="button" className="kembali" onClick={back} title="Kembali (Esc)"><ArrowLeft size={18} />Kembali</button>}
        <ol>{jalur.map((j, i) => (
          <li key={i}>{i < jalur.length - 1 ? <button type="button" onClick={j.go}>{j.label}</button> : <span aria-current="page">{j.label}</span>}</li>
        ))}</ol>
      </div>
      <Pencarian />
      <div className="alat">
        <button type="button" aria-pressed={hanyaRusak} onClick={() => set({ hanyaRusak: !hanyaRusak })} title="Tampilkan yang rusak saja"><CircleAlert size={18} /><span>Rusak saja</span></button>
        <button type="button" aria-pressed={night} onClick={() => set({ night: !night })} title={night ? 'Ganti ke siang' : 'Ganti ke malam'} aria-label="Mode malam">{night ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button type="button" aria-pressed={quality === 'ultra'} onClick={() => set({ quality: quality === 'ultra' ? 'ringan' : 'ultra' })} title="Ganti kualitas grafis"><Gauge size={18} /><span>{quality === 'ultra' ? 'Ultra' : 'Ringan'}</span></button>
        {user?.role === 'admin' && <button type="button" onClick={konfirmasiReset} title="Kembalikan data awal" aria-label="Reset data"><RotateCcw size={18} /></button>}
        <button type="button" onClick={() => { setFocus({}); logout() }} title={`Keluar (${user?.name})`} aria-label="Keluar"><LogOut size={18} /></button>
      </div>
    </header>
  )
}
