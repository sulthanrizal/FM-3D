import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Cache } from 'three'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import { asset } from './scene/mats'

/** Isi cache Three.js dari pak.json, jadi .bin dan .hdr tidak perlu diunduh terpisah. */
async function bukaPaket() {
  const res = await fetch(asset('pak.json'))
  if (!res.ok) throw new Error(`pak.json: ${res.status}`)
  const paket: Record<string, string> = await res.json()
  Cache.enabled = true
  for (const [path, b64] of Object.entries(paket)) {
    const s = atob(b64)
    const bytes = new Uint8Array(s.length)
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i)
    Cache.add(`file:${asset(path)}`, bytes.buffer)
  }
}

const root = document.getElementById('root')!
try {
  await bukaPaket()
  const { default: App } = await import('./App')
  createRoot(root).render(<StrictMode><App /></StrictMode>)
} catch (e) {
  console.error(e)
  root.textContent = 'Model 3D gagal dimuat. Periksa koneksi lalu muat ulang halaman.'
}
