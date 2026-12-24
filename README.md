# FM-3D

Manajemen fasilitas gedung dalam 3D: kawasan → gedung → lantai → ruangan → aset.

## Menjalankan

```bash
npm install --legacy-peer-deps
npm run dev
```

`npm run build` menghasilkan folder `dist/` yang bisa di-hosting sebagai situs statis.

Akun demo: `admin@fom.com` / `admin123` dan `sari@fom.com` / `karyawan123`.
Login ini hanya untuk demo. Tidak ada server, jadi bukan pengaman data sungguhan.

## Struktur

- `binaries`: berkas `.bin` dan `.hdr`, dikemas ke `public/pak.json` oleh `npm run pack`
- `src/data`: tipe data, data awal, dan penyimpanan di browser (localStorage)
- `src/scene/assetModels.ts`: bentuk 3D aset, dipilih dari kategori dan nama
- `src/scene/furniture.ts`, `layout.ts`: furnitur dan tata ruang otomatis
- `src/scene/structure.ts`, `Building.tsx`: bangunan
- `src/ui`: panel, formulir, dan login

## Kredit

- Model, tekstur, dan langit: [Poly Haven](https://polyhaven.com) (CC0)
- Pohon: [ez-tree](https://github.com/dgreenheck/ez-tree) (MIT)
- Ikon: [Lucide](https://lucide.dev) (ISC)
- Font: Plus Jakarta Sans (OFL)
- Model aset dan furnitur lainnya dibuat khusus untuk project ini.
