import { Kit, type ModelDef } from './kit'
import { M, Screen } from './mats'

// Dekorasi: titik asal di lantai, tengah benda, depan menghadap +z.

function kursiKantor() {
  const k = new Kit()
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    k.box(M.dark, [0.3, 0.025, 0.04], [Math.cos(a) * 0.15, 0.075, Math.sin(a) * 0.15], 0.008, [0, -a, 0])
    k.sphere(M.black, 0.03, [Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29])
  }
  k.cyl(M.steel, 0.025, 0.03, 0.34, [0, 0.25, 0], undefined, 14)
  k.box(M.chairSeat, [0.5, 0.075, 0.48], [0, 0.46, 0], 0.035)
  k.box(M.chairSeat, [0.46, 0.56, 0.055], [0, 0.82, -0.23], 0.027, [-0.12, 0, 0])
  k.box(M.dark, [0.06, 0.4, 0.03], [0, 0.6, -0.255], 0.01, [-0.08, 0, 0])
  for (const x of [-0.28, 0.28]) {
    k.box(M.dark, [0.03, 0.22, 0.04], [x, 0.57, -0.02], 0.01)
    k.box(M.dark, [0.06, 0.025, 0.26], [x, 0.685, 0], 0.012)
  }
  return k.build()
}
function meja(k: Kit, w: number, d: number, top = M.wood) {
  k.box(top, [w, 0.035, d], [0, 0.74, 0], 0.008)
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) {
    for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) k.box(M.frame, [0.045, 0.72, 0.045], [x, 0.36, z])
    k.box(M.frame, [0.045, 0.045, d - 0.12], [x, 0.7, 0])
  }
}
function monitor(k: Kit, x: number, z: number, back: boolean) {
  const f = back ? -1 : 1
  k.box(M.dark, [0.22, 0.012, 0.16], [x, 0.765, z], 0.005)
  k.box(M.dark, [0.04, 0.2, 0.03], [x, 0.86, z - f * 0.02])
  k.box(M.black, [0.6, 0.36, 0.028], [x, 1.08, z], 0.008)
  k.plane(Screen.monitor, 0.575, 0.325, [x, 1.082, z + f * 0.0155], [0, back ? Math.PI : 0, 0])
  k.box(M.dark, [0.42, 0.016, 0.13], [x, 0.768, z + f * 0.26], 0.005)
  k.box(M.dark, [0.06, 0.022, 0.1], [x + f * 0.3, 0.77, z + f * 0.26], 0.01)
}
/** Meja kerja untuk 4 orang, saling berhadapan. */
function workstation() {
  const k = new Kit()
  meja(k, 3.0, 1.5)
  k.box(M.fabric, [2.9, 0.36, 0.03], [0, 0.96, 0], 0.01)
  for (const x of [-0.75, 0.75]) {
    monitor(k, x, 0.2, false)
    monitor(k, x, -0.2, true)
    k.box(M.offwhite, [0.4, 0.55, 0.48], [x + 0.45, 0.3, 0.35], 0.01)
    k.box(M.paper, [0.21, 0.02, 0.3], [x - 0.48, 0.77, 0.4], 0, [0, 0.2, 0])
    k.cyl(M.fabric, 0.04, 0.035, 0.09, [x + 0.5, 0.8, -0.35])
  }
  return k.build()
}
function mejaRapat() {
  const k = new Kit()
  k.box(M.woodDark, [3.6, 0.05, 1.35], [0, 0.74, 0], 0.02)
  for (const x of [-1.05, 1.05]) {
    k.box(M.frame, [0.1, 0.7, 0.75], [x, 0.36, 0], 0.01)
    k.box(M.frame, [0.5, 0.03, 0.9], [x, 0.015, 0], 0.008)
  }
  k.box(M.dark, [0.7, 0.01, 0.14], [0, 0.768, 0], 0.003)
  k.cyl(M.dark, 0.09, 0.11, 0.035, [0.75, 0.785, 0])
  for (const [x, z] of [[-1.2, 0.4], [0.2, -0.42], [1.25, 0.4]] as const) {
    k.box(M.grey, [0.33, 0.014, 0.23], [x, 0.773, z], 0.005)
    k.box(M.dark, [0.33, 0.22, 0.01], [x, 0.88, z - Math.sign(z) * 0.14], 0.005, [Math.sign(z) * -0.25, 0, 0])
  }
  return k.build()
}
function mejaDireksi() {
  const k = new Kit()
  k.box(M.woodDark, [2.2, 0.06, 0.95], [0, 0.75, 0], 0.01)
  for (const x of [-1.0, 1.0]) k.box(M.woodDark, [0.08, 0.72, 0.85], [x, 0.36, 0], 0.008)
  k.box(M.woodDark, [1.95, 0.5, 0.04], [0, 0.47, 0.3])
  k.box(M.brass, [1.95, 0.012, 0.045], [0, 0.71, 0.301])
  k.box(M.grey, [0.36, 0.016, 0.25], [0.1, 0.79, -0.15], 0.005)
  k.box(M.dark, [0.36, 0.24, 0.01], [0.1, 0.905, 0.0], 0.005, [0.25, 0, 0])
  k.cyl(M.brass, 0.06, 0.07, 0.02, [-0.75, 0.79, 0.1])
  k.cyl(M.brass, 0.009, 0.009, 0.38, [-0.75, 0.98, 0.1], undefined, 10)
  k.cyl(M.lampOn, 0.05, 0.11, 0.12, [-0.75, 1.2, 0.1])
  return k.build()
}
function mejaPelatihan() {
  const k = new Kit()
  meja(k, 1.6, 0.6)
  k.box(M.offwhite, [1.45, 0.35, 0.015], [0, 0.5, -0.22])
  for (const x of [-0.4, 0.4]) {
    k.box(M.grey, [0.32, 0.014, 0.22], [x, 0.768, 0.05], 0.005)
    k.box(M.dark, [0.32, 0.21, 0.01], [x, 0.87, -0.1], 0.005, [-0.25, 0, 0])
  }
  return k.build()
}
function resepsionis() {
  const k = new Kit()
  k.box(M.woodDark, [3.2, 1.05, 0.12], [0, 0.54, 0.4], 0.01)
  k.box(M.marble, [3.3, 0.05, 0.4], [0, 1.09, 0.32], 0.01)
  k.box(M.marble, [1.1, 0.8, 0.02], [-0.9, 0.55, 0.47])
  k.box(M.wood, [3.1, 0.04, 0.7], [0, 0.74, 0])
  for (const x of [-1.54, 1.54]) k.box(M.woodDark, [0.1, 1.05, 0.9], [x, 0.53, 0.0], 0.01)
  k.box(M.lampOn, [3.1, 0.015, 0.02], [0, 1.055, 0.475])
  for (const x of [-0.7, 0.7]) monitor(k, x, 0.1, true)
  return k.build()
}
function sofa() {
  const k = new Kit()
  k.box(M.fabric, [2.1, 0.24, 0.85], [0, 0.28, 0], 0.05)
  k.box(M.fabric, [2.1, 0.5, 0.22], [0, 0.58, -0.33], 0.08, [-0.1, 0, 0])
  for (const x of [-0.98, 0.98]) k.box(M.fabric, [0.18, 0.4, 0.85], [x, 0.42, 0], 0.06)
  for (const x of [-0.45, 0.45]) k.box(M.fabric, [0.86, 0.15, 0.66], [x, 0.45, 0.06], 0.055)
  k.box(M.fabricLight, [0.4, 0.38, 0.13], [-0.65, 0.66, -0.1], 0.06, [-0.3, 0.25, 0])
  for (const x of [-0.92, 0.92]) for (const z of [-0.33, 0.33]) k.cyl(M.woodDark, 0.022, 0.016, 0.16, [x, 0.08, z], undefined, 10)
  return k.build()
}
function kursiAula() {
  const k = new Kit()
  k.box(M.fabric, [0.48, 0.07, 0.45], [0, 0.45, 0], 0.03)
  k.box(M.fabric, [0.46, 0.46, 0.05], [0, 0.76, -0.23], 0.025, [-0.14, 0, 0])
  for (const x of [-0.22, 0.22]) {
    k.box(M.steel, [0.02, 0.44, 0.02], [x, 0.22, 0.19])
    k.box(M.steel, [0.02, 0.72, 0.02], [x, 0.36, -0.21], 0, [0.05, 0, 0])
  }
  return k.build()
}
function panggung() {
  const k = new Kit()
  k.box(M.woodDark, [6, 0.3, 2.2], [0, 0.15, 0], 0.01)
  k.box(M.lampOn, [6, 0.012, 0.02], [0, 0.26, 1.105])
  k.box(M.wood, [0.6, 1.1, 0.45], [-2.2, 0.85, 0.3], 0.02, [0, 0.25, 0])
  k.cyl(M.steel, 0.006, 0.006, 0.3, [-2.2, 1.53, 0.35], [0.4, 0, 0], 8)
  k.sphere(M.black, 0.022, [-2.2, 1.68, 0.41])
  return k.build()
}
function layarProyektor() {
  const k = new Kit() // z=0 di dinding
  k.box(M.white, [2.75, 0.09, 0.1], [0, 2.52, 0.08], 0.03)
  k.box(M.black, [2.6, 1.52, 0.006], [0, 1.72, 0.08])
  k.plane(Screen.projector, 2.5, 1.41, [0, 1.73, 0.085])
  k.box(M.white, [2.62, 0.03, 0.03], [0, 0.95, 0.08], 0.01)
  return k.build()
}
function karpet() {
  return new Kit().box(M.fabricLight, [3.6, 0.018, 2.6], [0, 0.01, 0], 0.008).build()
}
function lampuJalan() {
  const k = new Kit()
  k.cyl(M.frame, 0.05, 0.085, 5.2, [0, 2.6, 0], undefined, 16)
  k.cyl(M.frame, 0.16, 0.18, 0.1, [0, 0.05, 0])
  k.box(M.frame, [0.09, 0.07, 1.1], [0, 5.16, 0.5], 0.02)
  k.box(M.frame, [0.24, 0.06, 0.6], [0, 5.13, 0.95], 0.02)
  k.box(M.streetLight, [0.19, 0.012, 0.5], [0, 5.095, 0.95])
  return k.build()
}
function bangku() {
  const k = new Kit()
  for (let i = 0; i < 5; i++) k.box(M.wood, [1.9, 0.04, 0.075], [0, 0.45, -0.18 + i * 0.09], 0.01)
  for (const x of [-0.7, 0.7]) k.box(M.concrete, [0.14, 0.42, 0.44], [x, 0.21, 0], 0.02)
  return k.build()
}
function kondensor() {
  const k = new Kit()
  k.box(M.offwhite, [1.7, 1.15, 1.1], [0, 0.7, 0], 0.025)
  for (let i = 0; i < 16; i++) for (const z of [-0.555, 0.555]) k.box(M.grey, [1.55, 0.02, 0.01], [0, 0.28 + i * 0.05, z])
  for (const x of [-0.42, 0.42]) {
    k.cyl(M.dark, 0.36, 0.38, 0.1, [x, 1.31, 0], undefined, 36)
    for (let i = 0; i < 5; i++) k.box(M.grey, [0.32, 0.01, 0.11], [x + Math.cos(i * 1.257) * 0.17, 1.37, Math.sin(i * 1.257) * 0.17], 0, [0.35, -i * 1.257, 0])
    k.cyl(M.black, 0.06, 0.06, 0.04, [x, 1.375, 0])
  }
  for (const x of [-0.7, 0.7]) k.box(M.dark, [0.1, 0.13, 1.2], [x, 0.065, 0])
  return k.build()
}
function panelSurya() {
  const k = new Kit()
  const t = 0.3
  k.box(M.alu, [2.1, 0.035, 1.1], [0, 0.5, 0], 0, [t, 0, 0])
  k.box(M.solar, [2.04, 0.01, 1.04], [0, 0.522, 0.006], 0, [t, 0, 0])
  for (let i = 1; i < 6; i++) k.box(M.grey, [0.008, 0.004, 1.04], [-1.02 + i * 0.34, 0.53, 0.008], 0, [t, 0, 0])
  k.box(M.grey, [2.04, 0.004, 0.008], [0, 0.53, 0.008], 0, [t, 0, 0])
  for (const x of [-0.85, 0.85]) {
    k.box(M.alu, [0.04, 0.6, 0.04], [x, 0.3, -0.4])
    k.box(M.alu, [0.04, 0.3, 0.04], [x, 0.15, 0.4])
  }
  return k.build()
}

const builders = {
  kursiKantor, workstation, mejaRapat, mejaDireksi, mejaPelatihan, resepsionis, sofa, kursiAula, panggung,
  layarProyektor, karpet, lampuJalan, bangku, kondensor, panelSurya,
}
export type FurnitureKey = keyof typeof builders
const cache = new Map<FurnitureKey, ModelDef>()
export function buildFurniture(key: FurnitureKey): ModelDef {
  let d = cache.get(key)
  if (!d) cache.set(key, (d = builders[key]()))
  return d
}
export const isBuilt = (key: string): key is FurnitureKey => key in builders
