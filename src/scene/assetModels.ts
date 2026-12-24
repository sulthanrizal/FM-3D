import { TorusGeometry } from 'three'
import type { Asset, AssetStatus } from '../data/types'
import { Kit, type ModelDef } from './kit'
import { M, Screen } from './mats'

/** Cara aset dipasang di ruangan. */
export type Mount = 'lantai' | 'dinding' | 'ac' | 'plafon' | 'proyektor' | 'sudut'
export interface AssetModel {
  key: string
  mount: Mount
  /** lebar, tinggi, kedalaman (meter) */
  size: [number, number, number]
  /** Model dari berkas glTF, bila ada. */
  gltf?: string
  build?: (s: AssetStatus) => ModelDef
}

const layar = (s: AssetStatus) =>
  s === 'baik' ? Screen.tv : s === 'rusak' ? Screen.broken : s === 'maintenance' ? Screen.service : Screen.off
const led = (s: AssetStatus) =>
  s === 'baik' ? M.ledGreen : s === 'rusak' ? M.ledRed : s === 'maintenance' ? M.yellow : M.dark

// Titik asal: lantai/dinding -> z=0 menempel dinding, depan menghadap +z.

function acSplit(s: AssetStatus) {
  const k = new Kit()
  k.profile(M.white, [[0, 0.02], [0, 0.3], [0.15, 0.3], [0.2, 0.275], [0.225, 0.21], [0.225, 0.1], [0.2, 0.055], [0.13, 0.02]], 1.02, [0, -0.15, 0], 0.012)
  k.box(M.dark, [0.9, 0.012, 0.085], [0, -0.128, 0.155], 0, [0.35, 0, 0]) // mulut angin
  k.box(M.white, [0.9, 0.008, 0.075], [0, s === 'baik' ? -0.155 : -0.125, 0.185], 0.003, [s === 'baik' ? 0.75 : 0.35, 0, 0]) // sirip
  for (let i = 0; i < 9; i++) k.box(M.grey, [0.92, 0.004, 0.006], [0, 0.163, 0.02 + i * 0.015]) // kisi atas
  k.box(M.offwhite, [1.0, 0.004, 0.006], [0, 0.06, 0.236])
  k.box(led(s), [0.035, 0.008, 0.004], [0.4, -0.03, 0.238])
  k.box(M.white, [0.07, 0.75, 0.06], [0.47, 0.5, 0.03], 0.008) // penutup pipa
  return k.build()
}
function acStanding(s: AssetStatus) {
  const k = new Kit()
  k.box(M.white, [0.62, 1.9, 0.4], [0, 0.98, 0.22], 0.035)
  k.box(M.dark, [0.6, 0.05, 0.38], [0, 0.025, 0.22])
  k.box(M.mesh, [0.52, 0.42, 0.02], [0, 1.6, 0.415], 0.008)
  for (let i = 0; i < 9; i++) k.box(M.offwhite, [0.5, 0.012, 0.03], [0, 1.42 + i * 0.045, 0.428], 0, [0.5, 0, 0])
  k.box(M.gloss, [0.26, 0.11, 0.012], [0, 1.27, 0.42], 0.005)
  k.box(led(s), [0.1, 0.03, 0.004], [0, 1.275, 0.428])
  for (let i = 0; i < 16; i++) k.box(M.grey, [0.48, 0.01, 0.01], [0, 0.18 + i * 0.045, 0.423])
  return k.build()
}
function acPrecision(s: AssetStatus) {
  const k = new Kit()
  k.box(M.dark, [0.95, 1.95, 0.8], [0, 1.0, 0.41], 0.012)
  k.box(M.mesh, [0.86, 1.25, 0.012], [0, 0.72, 0.815])
  for (let i = 0; i < 26; i++) k.box(M.grey, [0.82, 0.008, 0.01], [0, 0.13 + i * 0.047, 0.824])
  k.box(M.gloss, [0.34, 0.2, 0.014], [0, 1.62, 0.815], 0.004)
  k.box(s === 'baik' ? M.ledBlue : led(s), [0.26, 0.1, 0.004], [0, 1.63, 0.824])
  k.box(M.steel, [0.02, 0.3, 0.04], [0.4, 1.5, 0.835], 0.006)
  k.cyl(M.alu, 0.17, 0.17, 1.2, [0, 2.55, 0.4])
  return k.build()
}
function acCassette(s: AssetStatus) {
  const k = new Kit() // y=0 = plafon, ke bawah
  k.box(M.alu, [0.84, 0.28, 0.84], [0, 0.14, 0])
  k.box(M.white, [0.98, 0.045, 0.98], [0, -0.022, 0], 0.02)
  k.box(M.offwhite, [0.5, 0.012, 0.5], [0, -0.05, 0], 0.005)
  for (let i = 0; i < 13; i++) k.box(M.dark, [0.46, 0.006, 0.012], [0, -0.058, -0.21 + i * 0.035])
  for (const [x, z, r] of [[0, 0.37, 0], [0, -0.37, 0], [0.37, 0, 1], [-0.37, 0, 1]] as const) {
    k.box(M.black, r ? [0.07, 0.008, 0.6] : [0.6, 0.008, 0.07], [x, -0.046, z])
    k.box(M.white, r ? [0.05, 0.006, 0.58] : [0.58, 0.006, 0.05], [x * 1.04, -0.058, z * 1.04], 0, r ? [0, 0, Math.sign(x) * 0.4] : [-Math.sign(z) * 0.4, 0, 0])
  }
  k.box(led(s), [0.03, 0.006, 0.012], [0.32, -0.052, 0.32])
  return k.build()
}
function tv(s: AssetStatus) {
  const k = new Kit()
  k.box(M.dark, [0.4, 0.3, 0.04], [0, 0, 0.02])
  k.box(M.black, [1.46, 0.84, 0.035], [0, 0, 0.062], 0.01)
  k.box(M.black, [0.9, 0.4, 0.03], [0, -0.12, 0.04], 0.01)
  k.plane(layar(s), 1.43, 0.8, [0, 0.006, 0.0805])
  k.box(led(s), [0.018, 0.005, 0.004], [0, -0.412, 0.08])
  return k.build()
}
function proyektor(s: AssetStatus) {
  const k = new Kit() // y=0 = plafon; lensa menghadap -z (ke dinding layar)
  k.cyl(M.white, 0.09, 0.09, 0.02, [0, -0.01, 0])
  k.cyl(M.white, 0.022, 0.022, 0.42, [0, -0.22, 0])
  k.box(M.dark, [0.2, 0.015, 0.2], [0, -0.43, 0])
  k.box(M.white, [0.44, 0.13, 0.34], [0, -0.505, 0], 0.03)
  k.cyl(M.dark, 0.058, 0.058, 0.05, [0.1, -0.505, -0.185], [Math.PI / 2, 0, 0])
  k.cyl(s === 'baik' ? M.lens : M.gloss, 0.045, 0.045, 0.012, [0.1, -0.505, -0.208], [Math.PI / 2, 0, 0])
  for (let i = 0; i < 7; i++) {
    k.box(M.grey, [0.01, 0.006, 0.22], [0.221, -0.55 + i * 0.015, 0])
    k.box(M.dark, [0.016, 0.07, 0.006], [-0.14 + i * 0.026, -0.505, -0.171])
  }
  k.box(led(s), [0.03, 0.004, 0.012], [-0.15, -0.572, -0.1])
  return k.build()
}
function server(s: AssetStatus) {
  const k = new Kit()
  const [w, h, d] = [0.66, 2.05, 0.95]
  for (const x of [-1, 1]) {
    k.box(M.black, [0.03, h, d], [x * (w / 2 - 0.015), h / 2, d / 2 + 0.02])
    k.box(M.steel, [0.02, h - 0.16, 0.02], [x * 0.265, h / 2, d - 0.02])
  }
  k.box(M.black, [w, 0.05, d], [0, h - 0.025, d / 2 + 0.02])
  k.box(M.black, [w, 0.08, d], [0, 0.04, d / 2 + 0.02])
  k.box(M.mesh, [w, h, 0.02], [0, h / 2, 0.03])
  let y = 0.13
  for (let i = 0; i < 17; i++) {
    const tall = i % 5 === 3, uh = tall ? 0.13 : 0.085
    k.box(i % 4 === 1 ? M.grey : M.dark, [0.5, uh - 0.008, 0.8], [0, y + uh / 2, 0.5], 0.004)
    if (i % 4 === 2) for (let p = 0; p < 12; p++) { // switch jaringan
      k.box(M.black, [0.022, 0.022, 0.01], [-0.2 + p * 0.033, y + uh / 2, 0.9])
      if (p % 3) k.box(led(s), [0.007, 0.005, 0.004], [-0.2 + p * 0.033, y + uh / 2 + 0.02, 0.905])
    } else for (let p = 0; p < 8; p++) // laci disk
      k.box(M.steel, [0.046, uh - 0.03, 0.012], [-0.2 + p * 0.05, y + uh / 2, 0.902], 0.003)
    k.box(i % 3 ? led(s) : M.ledBlue, [0.012, 0.012, 0.006], [0.225, y + uh / 2, 0.904])
    y += uh + 0.012
  }
  k.box(M.steel, [0.012, 0.22, 0.03], [0.31, 1.05, 0.98], 0.004)
  return k.build()
}
function ups(s: AssetStatus) {
  const k = new Kit()
  for (const x of [-0.19, 0.19]) {
    k.box(M.black, [0.3, 0.62, 0.68], [x, 0.36, 0.38], 0.018)
    k.box(M.dark, [0.34, 0.05, 0.6], [x, 0.03, 0.38], 0.01)
    k.box(M.dark, [0.27, 0.3, 0.012], [x, 0.22, 0.722], 0.005)
    for (let i = 0; i < 9; i++) k.box(M.black, [0.24, 0.012, 0.01], [x, 0.1 + i * 0.03, 0.73])
  }
  k.box(M.gloss, [0.2, 0.12, 0.012], [-0.19, 0.55, 0.722], 0.004)
  k.box(s === 'baik' ? M.ledBlue : led(s), [0.15, 0.07, 0.004], [-0.19, 0.555, 0.73])
  k.cyl(M.steel, 0.018, 0.018, 0.012, [-0.19, 0.45, 0.728], [Math.PI / 2, 0, 0])
  k.box(led(s), [0.05, 0.01, 0.006], [0.19, 0.6, 0.722])
  return k.build()
}
function printerBesar(s: AssetStatus) {
  const k = new Kit()
  k.box(M.offwhite, [0.62, 0.48, 0.6], [0, 0.29, 0.34], 0.012)
  for (const y of [0.16, 0.33]) {
    k.box(M.white, [0.58, 0.155, 0.02], [0, y, 0.645], 0.008)
    k.box(M.dark, [0.2, 0.022, 0.014], [0, y + 0.04, 0.653], 0.005)
  }
  for (const x of [-0.25, 0.25]) for (const z of [0.12, 0.56]) k.cyl(M.black, 0.03, 0.03, 0.05, [x, 0.03, z], [0, 0, Math.PI / 2])
  k.box(M.white, [0.62, 0.2, 0.6], [0, 0.63, 0.34], 0.015)
  k.box(M.black, [0.46, 0.13, 0.4], [-0.04, 0.79, 0.4]) // rongga keluaran
  k.box(M.paper, [0.3, 0.012, 0.36], [-0.05, 0.745, 0.42])
  k.box(M.white, [0.1, 0.2, 0.6], [-0.26, 0.82, 0.34], 0.01)
  k.box(M.white, [0.62, 0.2, 0.2], [0, 0.82, 0.14], 0.01)
  k.box(M.white, [0.64, 0.09, 0.58], [0, 0.96, 0.33], 0.012) // pemindai
  k.box(M.dark, [0.6, 0.09, 0.5], [0, 1.05, 0.3], 0.02)
  k.box(M.white, [0.26, 0.17, 0.02], [0.17, 1.0, 0.68], 0.01, [-0.7, 0, 0])
  k.box(s === 'baik' ? M.ledBlue : led(s), [0.19, 0.11, 0.004], [0.17, 1.008, 0.69], 0, [-0.7, 0, 0])
  if (s === 'rusak' || s === 'maintenance') k.box(M.paper, [0.28, 0.005, 0.24], [-0.05, 0.8, 0.62], 0, [0.6, 0.2, 0.15]) // kertas macet
  return k.build()
}
function printerInkjet(s: AssetStatus) {
  const k = new Kit()
  k.box(M.white, [0.62, 0.68, 0.48], [0, 0.36, 0.26], 0.01) // lemari kecil
  for (const y of [0.2, 0.52]) k.box(M.grey, [0.16, 0.012, 0.02], [0, y + 0.08, 0.51])
  k.box(M.dark, [0.6, 0.006, 0.02], [0, 0.36, 0.495])
  k.box(M.black, [0.42, 0.15, 0.36], [0, 0.78, 0.26], 0.018)
  k.box(M.dark, [0.41, 0.025, 0.35], [0, 0.868, 0.26], 0.01)
  k.box(M.gloss, [0.26, 0.05, 0.01], [-0.05, 0.8, 0.442])
  ;[M.ink, M.cyan, M.magenta, M.inkYellow].forEach((m, i) => k.box(m, [0.02, 0.055, 0.012], [0.105 + i * 0.024, 0.755, 0.442]))
  k.box(M.dark, [0.28, 0.01, 0.16], [-0.04, 0.715, 0.5])
  k.box(M.paper, [0.21, 0.004, 0.2], [-0.04, 0.724, 0.5], 0, s === 'baik' ? undefined : [0.35, 0.25, 0.1])
  k.box(M.paper, [0.21, 0.2, 0.01], [0, 0.95, 0.1], 0, [-0.25, 0, 0])
  k.box(led(s), [0.012, 0.008, 0.008], [-0.17, 0.84, 0.44])
  return k.build()
}
function cctvDome() {
  const k = new Kit()
  k.cyl(M.white, 0.085, 0.095, 0.05, [0, 0.025, 0.12])
  k.cyl(M.white, 0.1, 0.1, 0.015, [0, -0.002, 0.12])
  k.sphere(M.gloss, 0.078, [0, -0.005, 0.12], true)
  k.box(M.white, [0.12, 0.12, 0.13], [0, 0.07, 0.06], 0.01)
  return k.build()
}
function lampuPanel(s: AssetStatus) {
  const k = new Kit() // digantung dari plafon
  const on = s === 'baik'
  for (const x of [-0.95, 0.95]) {
    k.box(M.alu, [1.24, 0.045, 0.64], [x, -0.5, 0], 0.006)
    k.box(on ? M.lampOn : M.lampOff, [1.16, 0.012, 0.56], [x, -0.522, 0])
    k.box(on ? M.lampOn : M.lampOff, [1.0, 0.006, 0.4], [x, -0.476, 0]) // cahaya ke atas
    for (const dx of [-0.5, 0.5]) k.cyl(M.steel, 0.004, 0.004, 0.48, [x + dx, -0.24, 0], undefined, 6)
  }
  return k.build()
}
function lampuTL(s: AssetStatus) {
  const k = new Kit()
  const on = s === 'baik'
  for (const x of [-0.95, 0.95]) {
    k.box(M.white, [1.32, 0.05, 0.2], [x, -0.46, 0], 0.012)
    for (const z of [-0.055, 0.055]) {
      k.cyl(on ? M.lampOn : M.lampOff, 0.016, 0.016, 1.2, [x, -0.51, z], [0, 0, Math.PI / 2], 12)
      for (const e of [-0.61, 0.61]) k.box(M.grey, [0.03, 0.05, 0.035], [x + e, -0.5, z])
    }
    for (const dx of [-0.5, 0.5]) k.cyl(M.steel, 0.004, 0.004, 0.44, [x + dx, -0.22, 0], undefined, 6)
  }
  return k.build()
}
function genset(s: AssetStatus) {
  const k = new Kit()
  const z = 0.72
  k.box(M.black, [3.0, 0.2, 1.1], [0, 0.12, z], 0.015)
  for (const x of [-0.8, 0.8]) k.box(M.dark, [0.3, 0.12, 1.12], [x, 0.12, z])
  k.box(M.yellow, [2.9, 1.42, 1.06], [0, 0.93, z], 0.05)
  k.box(M.dark, [2.92, 0.05, 1.08], [0, 0.26, z])
  for (const x of [-0.98, 0, 0.98]) { // pintu servis
    k.box(M.black, [0.012, 1.2, 0.01], [x - 0.47, 0.93, z + 0.531])
    k.box(M.black, [0.012, 1.2, 0.01], [x + 0.45, 0.93, z + 0.531])
    k.box(M.black, [0.05, 0.16, 0.03], [x + 0.36, 0.95, z + 0.54], 0.01)
  }
  for (const x of [-0.98, 0.0]) for (let i = 0; i < 9; i++) k.box(M.black, [0.6, 0.022, 0.02], [x - 0.08, 0.48 + i * 0.05, z + 0.532], 0, [0.5, 0, 0])
  k.box(M.gloss, [0.5, 0.4, 0.015], [0.93, 1.22, z + 0.533], 0.01) // panel kontrol
  k.box(s === 'baik' ? M.ledBlue : led(s), [0.2, 0.12, 0.006], [0.85, 1.28, z + 0.543])
  for (let i = 0; i < 3; i++) k.cyl(i ? M.steel : led(s), 0.018, 0.018, 0.012, [1.03 + i * 0.05, 1.28, z + 0.545], [Math.PI / 2, 0, 0], 14)
  k.cyl(M.red, 0.038, 0.038, 0.04, [0.93, 0.86, z + 0.55], [Math.PI / 2, 0, 0])
  for (const x of [-1.455, 1.455]) for (let i = 0; i < 16; i++) k.box(M.black, [0.012, 0.025, 0.8], [x, 0.5 + i * 0.055, z])
  k.cyl(M.steel, 0.07, 0.07, 0.36, [-1.05, 1.8, z])
  k.cyl(M.dark, 0.09, 0.09, 0.05, [-1.05, 1.99, z], [0.25, 0, 0])
  for (const x of [-0.6, 0.6]) k.add(M.steel, new TorusGeometry(0.07, 0.018, 10, 20), [x, 1.66, z])
  return k.build()
}

function audio(s: AssetStatus) {
  const k = new Kit()
  for (const x of [-0.75, 0.75]) {
    k.cyl(M.black, 0.018, 0.018, 1.15, [x, 0.6, 0.45])
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5
      k.cyl(M.black, 0.012, 0.012, 0.6, [x + Math.cos(a) * 0.2, 0.24, 0.45 + Math.sin(a) * 0.2], [Math.sin(a) * 0.95, 0, -Math.cos(a) * 0.95 + Math.PI], 10)
    }
    k.box(M.black, [0.4, 0.72, 0.36], [x, 1.5, 0.45], 0.03)
    k.box(M.mesh, [0.35, 0.66, 0.012], [x, 1.5, 0.632], 0.01)
    k.cyl(M.dark, 0.145, 0.145, 0.014, [x, 1.36, 0.636], [Math.PI / 2, 0, 0], 32)
    k.cyl(M.grey, 0.12, 0.06, 0.012, [x, 1.36, 0.643], [Math.PI / 2, 0, 0], 32)
    k.sphere(M.black, 0.045, [x, 1.36, 0.63])
    k.box(M.dark, [0.24, 0.12, 0.014], [x, 1.7, 0.636], 0.01)
    k.box(led(s), [0.02, 0.01, 0.006], [x, 1.21, 0.642])
  }
  k.box(M.dark, [0.62, 0.72, 0.5], [0, 0.38, 0.4], 0.01) // rak mixer
  k.box(M.black, [0.6, 0.06, 0.48], [0, 0.79, 0.42], 0.01, [0.14, 0, 0])
  for (let i = 0; i < 10; i++) {
    k.box(M.steel, [0.018, 0.014, 0.035], [-0.24 + i * 0.053, 0.812, 0.5 + ((i * 3) % 4) * 0.02], 0.003, [0.14, 0, 0])
    for (let j = 0; j < 3; j++) k.cyl([M.cyan, M.red, M.offwhite][j], 0.009, 0.009, 0.02, [-0.24 + i * 0.053, 0.848 - j * 0.007, 0.25 + j * 0.05], [0.14, 0, 0], 10)
  }
  return k.build()
}
function konferensi(s: AssetStatus) {
  const k = new Kit()
  for (const x of [-0.45, 0.45]) {
    k.box(M.dark, [0.06, 0.05, 0.65], [x, 0.07, 0.4], 0.015)
    k.box(M.dark, [0.05, 1.5, 0.05], [x, 0.8, 0.32], 0.01)
  }
  k.box(M.dark, [0.95, 0.03, 0.34], [0, 0.6, 0.42], 0.01)
  k.box(M.black, [1.65, 0.95, 0.05], [0, 1.4, 0.38], 0.014)
  k.plane(layar(s), 1.6, 0.9, [0, 1.405, 0.4065])
  k.box(M.offwhite, [0.72, 0.07, 0.09], [0, 1.93, 0.39], 0.03) // bar kamera
  k.cyl(M.gloss, 0.028, 0.028, 0.02, [0, 1.93, 0.436], [Math.PI / 2, 0, 0])
  k.box(led(s), [0.03, 0.005, 0.005], [0.1, 1.93, 0.436])
  k.box(M.dark, [0.24, 0.02, 0.17], [0, 0.64, 0.44], 0.006, [0.35, 0, 0])
  k.plane(layar(s), 0.21, 0.13, [0, 0.653, 0.447], [-Math.PI / 2 + 0.35, 0, 0])
  return k.build()
}
function fingerprint(s: AssetStatus) {
  const k = new Kit()
  k.box(M.steel, [0.3, 0.02, 0.3], [0, 0.01, 0.35], 0.006)
  k.box(M.steel, [0.1, 1.1, 0.07], [0, 0.55, 0.35], 0.012)
  const t = -0.55
  k.box(M.dark, [0.24, 0.3, 0.05], [0, 1.2, 0.37], 0.018, [t, 0, 0])
  k.box(M.gloss, [0.17, 0.11, 0.008], [0, 1.25, 0.372], 0.004, [t, 0, 0])
  k.box(s === 'baik' ? M.ledBlue : led(s), [0.14, 0.08, 0.004], [0, 1.253, 0.376], 0, [t, 0, 0])
  k.cyl(M.ledGreen, 0.03, 0.03, 0.01, [0.055, 1.13, 0.428], [t + Math.PI / 2, 0, 0])
  k.cyl(M.gloss, 0.024, 0.024, 0.014, [0.055, 1.13, 0.429], [t + Math.PI / 2, 0, 0])
  for (let i = 0; i < 9; i++) k.box(M.offwhite, [0.02, 0.014, 0.006], [-0.08 + (i % 3) * 0.028, 1.158 - Math.floor(i / 3) * 0.024, 0.412 + Math.floor(i / 3) * 0.0145], 0.002, [t, 0, 0])
  return k.build()
}
function brankas(s: AssetStatus) {
  const k = new Kit()
  k.box(M.safe, [0.78, 1.15, 0.68], [0, 0.63, 0.37], 0.025)
  for (const x of [-0.3, 0.3]) for (const z of [0.12, 0.6]) k.cyl(M.black, 0.045, 0.045, 0.07, [x, 0.035, z])
  k.box(M.black, [0.68, 1.03, 0.012], [0, 0.63, 0.708])
  k.box(M.safe, [0.65, 1.0, 0.05], [0, 0.63, 0.722], 0.012)
  for (const y of [0.3, 0.96]) k.cyl(M.steel, 0.022, 0.022, 0.16, [-0.345, y, 0.735])
  k.cyl(M.steel, 0.062, 0.07, 0.03, [0.02, 0.86, 0.76], [Math.PI / 2, 0, 0], 32) // putaran kode
  k.cyl(M.black, 0.045, 0.045, 0.045, [0.02, 0.86, 0.765], [Math.PI / 2, 0, 0], 32)
  k.cyl(M.brass, 0.035, 0.035, 0.06, [0.02, 0.6, 0.77], [Math.PI / 2, 0, 0])
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3
    k.cyl(M.brass, 0.012, 0.012, 0.17, [0.02 + Math.sin(a) * 0.085, 0.6 + Math.cos(a) * 0.085, 0.79], [0, 0, -a], 12)
    k.sphere(M.brass, 0.022, [0.02 + Math.sin(a) * 0.17, 0.6 + Math.cos(a) * 0.17, 0.79])
  }
  k.box(M.brass, [0.16, 0.05, 0.006], [0, 1.04, 0.75], 0.002)
  k.box(led(s), [0.012, 0.012, 0.006], [0.25, 1.05, 0.75])
  return k.build()
}
function whiteboard() {
  const k = new Kit()
  for (const x of [-0.95, 0.95]) {
    k.box(M.alu, [0.04, 1.75, 0.04], [x, 0.95, 0.4])
    k.box(M.alu, [0.05, 0.04, 0.6], [x, 0.09, 0.4], 0.01)
    for (const z of [0.13, 0.67]) k.cyl(M.black, 0.035, 0.035, 0.03, [x, 0.035, z], [0, 0, Math.PI / 2])
  }
  k.box(M.alu, [1.88, 0.03, 0.03], [0, 0.4, 0.4])
  k.box(M.alu, [1.9, 1.2, 0.03], [0, 1.3, 0.4], 0.008)
  k.plane(Screen.whiteboard, 1.84, 1.14, [0, 1.3, 0.417])
  k.box(M.alu, [1.2, 0.015, 0.08], [0, 0.7, 0.45])
  ;[M.cyan, M.red, M.black].forEach((m, i) => k.cyl(m, 0.009, 0.009, 0.13, [-0.3 + i * 0.17, 0.718, 0.45], [0, 0, Math.PI / 2], 10))
  k.box(M.dark, [0.13, 0.04, 0.05], [0.35, 0.728, 0.45], 0.008)
  return k.build()
}
function lemari() {
  const k = new Kit()
  k.box(M.offwhite, [0.92, 1.85, 0.45], [0, 0.95, 0.25], 0.008)
  k.box(M.dark, [0.9, 0.05, 0.42], [0, 0.025, 0.25])
  k.box(M.dark, [0.006, 1.78, 0.006], [0, 0.96, 0.477])
  for (const x of [-0.05, 0.05]) k.box(M.steel, [0.015, 0.22, 0.03], [x, 1.0, 0.49], 0.005)
  return k.build()
}

const def = (key: string, mount: Mount, size: AssetModel['size'], build?: AssetModel['build'], gltf?: string): AssetModel => ({ key, mount, size, build, gltf })

/** Pilih model dari kategori, diperjelas oleh nama asetnya. */
export function modelFor(a: Pick<Asset, 'category' | 'name'>): AssetModel {
  const n = a.name.toLowerCase()
  switch (a.category) {
    case 'AC':
      if (/precision|presisi/.test(n)) return def('ac-precision', 'lantai', [0.95, 2.0, 0.85], acPrecision)
      if (/central|standing|floor/.test(n)) return def('ac-standing', 'lantai', [0.62, 1.95, 0.45], acStanding)
      if (/vrf|cassette|kaset/.test(n)) return def('ac-cassette', 'plafon', [1, 0.35, 1], acCassette)
      return def('ac-split', 'ac', [1.02, 0.32, 0.25], acSplit)
    case 'Proyektor': return def('proyektor', 'proyektor', [0.45, 0.6, 0.4], proyektor)
    case 'Smart TV': return def('tv', 'dinding', [1.46, 0.85, 0.1], tv)
    case 'Printer':
      return /laser|mfp|copy/.test(n)
        ? def('printer-laser', 'lantai', [0.66, 1.1, 0.7], printerBesar)
        : def('printer-inkjet', 'lantai', [0.64, 1.05, 0.6], printerInkjet)
    case 'CCTV':
      return /dome/.test(n)
        ? def('cctv-dome', 'sudut', [0.22, 0.2, 0.25], cctvDome)
        : def('cctv', 'sudut', [0.25, 0.3, 0.6], undefined, 'security_camera_01')
    case 'Lampu':
      return /tl|fluor|neon/.test(n)
        ? def('lampu-tl', 'plafon', [3.2, 0.55, 0.25], lampuTL)
        : def('lampu-panel', 'plafon', [3.1, 0.55, 0.65], lampuPanel)
    case 'Server': return def('server', 'lantai', [0.66, 2.05, 1.0], server)
    case 'UPS': return def('ups', 'lantai', [0.72, 0.7, 0.75], ups)
    case 'Genset': return def('genset', 'lantai', [3.0, 2.0, 1.3], genset)
    case 'Audio': return def('audio', 'lantai', [1.95, 1.9, 0.75], audio)
    case 'Konferensi': return def('konferensi', 'lantai', [1.65, 2.0, 0.75], konferensi)
    case 'Keamanan':
      return /brankas|safe/.test(n)
        ? def('brankas', 'lantai', [0.8, 1.22, 0.8], brankas)
        : def('fingerprint', 'lantai', [0.34, 1.35, 0.5], fingerprint)
    case 'Furniture':
      return /board|papan/.test(n)
        ? def('whiteboard', 'lantai', [1.95, 1.9, 0.72], whiteboard)
        : def('lemari', 'lantai', [0.92, 1.88, 0.5], lemari)
    default: return def('lemari', 'lantai', [0.92, 1.88, 0.5], lemari)
  }
}

const cache = new Map<string, ModelDef>()
export function buildAsset(m: AssetModel, status: AssetStatus): ModelDef {
  const key = `${m.key}:${status}`
  let d = cache.get(key)
  if (!d) cache.set(key, (d = m.build!(status)))
  return d
}
