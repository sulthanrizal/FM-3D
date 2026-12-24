// Mengemas berkas biner di binaries/ menjadi public/pak.json (base64), karena
// sebagian hosting tidak menyajikan .bin dan .hdr kepada pengunjung.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const out = {}
for (const e of readdirSync('binaries', { recursive: true, withFileTypes: true }))
  if (e.isFile() && /\.(bin|hdr)$/.test(e.name)) {
    const path = `${e.parentPath}/${e.name}`
    out[path.replace(/^binaries\//, '')] = readFileSync(path).toString('base64')
  }
writeFileSync('public/pak.json', JSON.stringify(out, null, 0))
console.log(`pak.json: ${Object.keys(out).length} berkas`)
