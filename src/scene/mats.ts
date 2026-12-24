import * as THREE from 'three'

export const asset = (path: string) => import.meta.env.BASE_URL + path

const loader = new THREE.TextureLoader()
function tex(name: string, metres: number, color = false) {
  const t = loader.load(asset(`tex/${name}.jpg`))
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.setScalar(1 / metres)
  t.anisotropy = 8
  if (color) t.colorSpace = THREE.SRGBColorSpace
  return t
}
/** Material bertekstur foto; `metres` = lebar satu ubin tekstur di dunia nyata. */
function photo(name: string, metres: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({
    map: tex(`${name}_diff`, metres, true), normalMap: tex(`${name}_nor`, metres), roughnessMap: tex(`${name}_rough`, metres), ...extra,
  })
}
/** Tekstur rumput potong, digambar per helai dan menyambung di tepinya. */
function rumput() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const x = c.getContext('2d')!
  x.fillStyle = '#4d6b2c'
  x.fillRect(0, 0, 1024, 1024)
  let s = 9
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 52000; i++) {
    const px = r() * 1024, py = r() * 1024, a = r() * 6.28, l = 5 + r() * 9
    x.strokeStyle = `hsl(${76 + r() * 26} ${34 + r() * 18}% ${20 + r() * 22}%)`
    x.lineWidth = 1 + r()
    for (const [ox, oy] of [[0, 0], [px > 1010 ? -1024 : 0, py > 1010 ? -1024 : 0]]) {
      x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.setScalar(1 / 4)
  t.anisotropy = 8
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const std = (color: string, roughness = 0.5, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })
const glow = (color: string, intensity = 2) => std('#111', 0.4, 0, { emissive: color, emissiveIntensity: intensity })

export const M = {
  // Bangunan
  concrete: photo('concrete_wall_008', 3, { color: '#f1efea' }),
  slab: std('#e9e7e1', 0.75),
  plaster: std('#f3f1ec', 0.9),
  wood: photo('laminate_floor_02', 2.2),
  woodDark: photo('laminate_floor_02', 2.2, { color: '#8d6a4e' }),
  marble: photo('marble_01', 3.5, { color: '#c9c3b8', envMapIntensity: 1.1 }),
  carpet: photo('dirty_carpet', 1.6, { color: '#dfe9ee' }),
  screed: photo('concrete_floor_02', 3, { color: '#8f8d88' }),
  roof: photo('concrete_floor_02', 4, { color: '#b9b8b2' }),
  frame: std('#2b3034', 0.38, 0.85),
  alu: std('#b9bec2', 0.32, 0.9),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#7fa3ad', roughness: 0.04, metalness: 0.65, transparent: true, opacity: 0.36, depthWrite: false, envMapIntensity: 1.5,
  }),
  partition: new THREE.MeshPhysicalMaterial({
    color: '#dfeeee', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide,
  }),
  frosted: std('#ffffff', 0.9, 0, { transparent: true, opacity: 0.45, depthWrite: false }),
  // Kawasan
  grass: new THREE.MeshStandardMaterial({ map: rumput(), roughness: 0.95 }),
  paving: photo('patterned_paving', 3, { color: '#e2dfd8' }),
  asphalt: photo('asphalt_02', 6, { color: '#8e9092' }),
  line: std('#f2f2ee', 0.8),
  solar: std('#12233f', 0.15, 0.6, { envMapIntensity: 1.4 }),
  // Benda
  white: std('#f4f5f4', 0.35),
  offwhite: std('#dfe1df', 0.5),
  grey: std('#9aa0a4', 0.5),
  dark: std('#24282b', 0.5),
  black: std('#0d0f10', 0.35),
  gloss: std('#07090a', 0.08, 0.1),
  steel: std('#c9cdd0', 0.25, 0.95),
  mesh: std('#1b1e20', 0.85),
  fabric: std('#3f5b63', 0.95),
  fabricLight: std('#c9c3b6', 0.95),
  chairSeat: std('#2f3437', 0.9),
  red: std('#c3262c', 0.45),
  yellow: std('#e2a512', 0.45, 0.1),
  safe: std('#39453f', 0.42, 0.5),
  brass: std('#b98d3e', 0.3, 0.9),
  paper: std('#ffffff', 0.9),
  ink: std('#1b1b1f', 0.3), cyan: std('#1692c9', 0.3), magenta: std('#c4307d', 0.3), inkYellow: std('#e8c420', 0.3),
  ledGreen: glow('#3dff8a', 3), ledBlue: glow('#4db8ff', 3), ledRed: glow('#ff3b3b', 3),
  lampOn: std('#ffffff', 0.4, 0, { emissive: '#fff3dc', emissiveIntensity: 1.6 }),
  lampOff: std('#b9b7ae', 0.6),
  // Menyala hanya saat malam
  ceilingLight: std('#ffffff', 0.4, 0, { emissive: '#ffe6bd', emissiveIntensity: 0.5 }),
  streetLight: std('#ffffff', 0.4, 0, { emissive: '#ffdca8', emissiveIntensity: 0 }),
  lens: std('#0b1420', 0.05, 0.4, { emissive: '#9ccbff', emissiveIntensity: 1.5 }),
}

export function setNightMaterials(night: boolean) {
  M.ceilingLight.emissiveIntensity = night ? 3 : 0.5
  M.streetLight.emissiveIntensity = night ? 7 : 0
  M.glass.opacity = night ? 0.2 : 0.36
  // Dinding dalam ikut hangat, seolah tersorot lampu ruangan.
  M.plaster.emissive.set('#ffcf94')
  M.plaster.emissiveIntensity = night ? 0.32 : 0
}

/** Material dari gambar kanvas, untuk layar dan papan tulis. */
function canvasMat(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive: number, roughness = 0.2) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return emissive
    ? new THREE.MeshStandardMaterial({ color: '#000', roughness, emissive: '#fff', emissiveMap: t, emissiveIntensity: emissive })
    : new THREE.MeshStandardMaterial({ map: t, roughness })
}

const grafik = (c: CanvasRenderingContext2D, bg: string, ink: string, accent: string) => {
  const { width: w, height: h } = c.canvas
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  c.fillStyle = ink
  c.fillRect(w * 0.06, h * 0.09, w * 0.36, h * 0.055)
  c.globalAlpha = 0.45
  c.fillRect(w * 0.06, h * 0.18, w * 0.24, h * 0.03)
  c.globalAlpha = 1
  ;[0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.74].forEach((v, i) => {
    c.fillStyle = i === 5 ? accent : ink
    c.globalAlpha = i === 5 ? 1 : 0.55
    c.fillRect(w * (0.07 + i * 0.075), h * (0.9 - v * 0.58), w * 0.05, h * v * 0.58)
  })
  c.globalAlpha = 1
  c.lineWidth = h * 0.055
  c.strokeStyle = accent
  c.beginPath()
  c.arc(w * 0.8, h * 0.52, h * 0.2, -1.57, 2.6)
  c.stroke()
  c.strokeStyle = ink
  c.beginPath()
  c.arc(w * 0.8, h * 0.52, h * 0.2, 2.75, 4.55)
  c.stroke()
}

export const Screen = {
  tv: canvasMat(1024, 576, (c) => grafik(c, '#0d3b40', '#d9efe6', '#ffb84d'), 1.1),
  projector: canvasMat(1024, 576, (c) => grafik(c, '#f7f7f2', '#28505a', '#e2653b'), 0.75, 0.9),
  monitor: canvasMat(512, 288, (c) => {
    c.fillStyle = '#f3f6f6'; c.fillRect(0, 0, 512, 288)
    c.fillStyle = '#1e5560'; c.fillRect(0, 0, 512, 26); c.fillRect(0, 26, 92, 262)
    c.fillStyle = '#c4d2d3'
    for (let i = 0; i < 9; i++) c.fillRect(116, 50 + i * 25, 130 + ((i * 71) % 230), 9)
  }, 0.8),
  /** Layar rusak: mati dengan panel retak dan garis piksel. */
  broken: canvasMat(1024, 576, (c) => {
    c.fillStyle = '#050607'; c.fillRect(0, 0, 1024, 576)
    c.strokeStyle = '#8d99a0'; c.lineWidth = 2
    for (let i = 0; i < 15; i++) {
      let x = 690, y = 210
      c.beginPath(); c.moveTo(x, y)
      for (let k = 0; k < 5; k++) { const a = i * 0.42 + Math.sin(i * 7 + k * 3) * 0.35; x += Math.cos(a) * 60; y += Math.sin(a) * 60; c.lineTo(x, y) }
      c.stroke()
    }
    c.fillStyle = '#d6336c'; c.fillRect(270, 0, 4, 576)
    c.fillStyle = '#35c2ff'; c.fillRect(300, 0, 2, 576)
  }, 0.7, 0.1),
  service: canvasMat(1024, 576, (c) => {
    c.fillStyle = '#0a2a6b'; c.fillRect(0, 0, 1024, 576)
    c.fillStyle = '#fff'; c.font = '600 64px sans-serif'; c.textAlign = 'center'
    c.fillText('Sedang diperbaiki', 512, 270)
    c.globalAlpha = 0.7; c.font = '36px sans-serif'; c.fillText('Menunggu teknisi', 512, 340)
  }, 0.8),
  off: M.gloss,
  whiteboard: canvasMat(1024, 640, (c) => {
    c.fillStyle = '#fbfcfb'; c.fillRect(0, 0, 1024, 640)
    c.lineWidth = 6; c.lineCap = 'round'
    c.strokeStyle = '#2456a6'
    ;[[90, 110], [380, 110], [670, 110]].forEach(([x, y]) => c.strokeRect(x, y, 200, 110))
    c.beginPath(); c.moveTo(295, 165); c.lineTo(372, 165); c.moveTo(585, 165); c.lineTo(662, 165); c.stroke()
    c.strokeStyle = '#c0392b'
    c.beginPath(); c.moveTo(110, 520); c.bezierCurveTo(260, 300, 380, 560, 560, 380); c.stroke()
    c.strokeStyle = '#333'
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(650, 340 + i * 48); c.lineTo(830 + ((i * 53) % 110), 340 + i * 48); c.stroke() }
  }, 0, 0.12),
}
