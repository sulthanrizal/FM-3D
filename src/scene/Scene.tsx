import { CameraControls, Environment } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useData, useFocus, useView } from '../data/store'
import { Building } from './Building'
import { floorIndex, H, placeAssets, plots, roomRects, siteSize, type Plot } from './layout'
import { asset, setNightMaterials } from './mats'
import { Ground } from './Ground'

const Trees = lazy(() => import('./Trees').then((m) => ({ default: m.Trees })))
const HDR = { day: asset('hdri/day.hdr'), night: asset('hdri/night.hdr') }
const FOV = 38

/** Titik pandang untuk tingkat yang sedang dibuka. */
function useGoal(map: Map<string, Plot>, site: { w: number; d: number }) {
  const { gedung, lantai, ruangan, asset: aset } = useFocus()
  return useMemo(() => {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const plot = gedung && map.get(gedung.id)
    if (!gedung || !plot) return { target: v(0, 4, 2), dir: v(0.42, 0.36, 1), w: site.w + 8, h: 24, free: true }
    if (!lantai) {
      const h = Math.max(1, gedung.lantai.length) * H
      return { target: v(plot.x, h / 2 + 0.5, plot.z), dir: v(0.55, 0.38, 1), w: plot.w + 13, h: h + 9, free: true }
    }
    const y = 0.25 + floorIndex(gedung, lantai) * H
    if (!ruangan) return { target: v(plot.x, y + 0.6, plot.z + 0.6), dir: v(0.22, 0.78, 1), w: plot.w + 2, h: plot.d, free: false }
    const i = lantai.ruangan.findIndex((r) => r.id === ruangan.id)
    const rect = roomRects(lantai.ruangan, plot.w, plot.d)[i]
    if (!aset) return { target: v(plot.x + rect.x, y + 1.1, plot.z + rect.z - 0.6), dir: v(0.12, 0.72, 1), w: rect.w + 2.5, h: Math.min(9.5, rect.d), free: false }
    const p = placeAssets(rect, ruangan.assets).find((q) => q.asset.id === aset.id)!
    const [aw, ah] = p.model.size
    const hang = p.model.mount === 'plafon' || p.model.mount === 'proyektor'
    const cy = hang ? -ah / 2 : p.model.mount === 'lantai' ? ah / 2 : 0
    const front = v(Math.sin(p.rot), 0, Math.cos(p.rot)).multiplyScalar(p.model.mount === 'proyektor' ? -1 : 1)
    const dir = front.clone().add(v(front.z * 0.5, hang ? -0.28 : p.model.mount === 'lantai' ? 0.32 : -0.08, -front.x * 0.5))
    return {
      target: v(plot.x + rect.x + p.pos[0], y + p.pos[1] + cy, plot.z + rect.z + p.pos[2]).addScaledVector(front, hang ? 0 : p.model.size[2] / 2),
      dir, w: Math.max(2, aw * 2.2), h: Math.max(1.4, ah * 2), free: false,
    }
  }, [gedung, lantai, ruangan, aset, map, site])
}

function CameraRig({ goal, idle }: { goal: ReturnType<typeof useGoal>; idle: boolean }) {
  const ref = useRef<CameraControls>(null!)
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const first = useRef(true)
  useEffect(() => {
    const c = ref.current
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const wide = size.width > 760
    // Sisakan ruang untuk panel di kanan (desktop) atau bawah (HP).
    const px = idle || !wide ? 0 : 400, py = idle || wide ? 60 : size.height * 0.45
    const vw = (size.width - px) / size.height, vh = (size.height - py) / size.height
    const dist = Math.max(goal.h / 2 / tan / vh, goal.w / 2 / tan / vw)
    const p = goal.target.clone().addScaledVector(goal.dir.clone().normalize(), dist)
    const jump = first.current
    first.current = false
    c.smoothTime = 0.55
    c.minDistance = 0.8
    c.maxDistance = 190
    c.maxPolarAngle = goal.free ? 1.5 : Math.PI
    c.normalizeRotations()
    void c.setLookAt(p.x, p.y, p.z, goal.target.x, goal.target.y, goal.target.z, !jump)
    void c.setFocalOffset((px / size.height) * tan * dist, wide ? 0 : (py / size.height) * tan * dist, 0, !jump)
  }, [goal, size, idle])
  useFrame((_, dt) => {
    if (!idle || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ref.current.azimuthAngle += Math.min(dt, 0.05) * 0.05
    invalidate()
  })
  return <CameraControls ref={ref} makeDefault />
}

function Lights({ goal, site, night, plots }: { goal: ReturnType<typeof useGoal>; site: { w: number; d: number }; night: boolean; plots: Map<string, Plot> }) {
  const quality = useView((s) => s.quality)
  const { gedung, lantai } = useFocus()
  const sun = useRef<THREE.DirectionalLight>(null!)
  const { gl, invalidate } = useThree()
  const data = useData((s) => s.gedung)
  const until = useRef(0)
  const r = gedung ? 26 : Math.max(site.w, site.d) / 2 + 24
  const center = gedung ? goal.target : new THREE.Vector3(0, 0, 0)

  // Bayangan hanya dihitung ulang sesaat setelah ada yang berubah.
  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    until.current = performance.now() + 2200
    invalidate()
  }, [gl, invalidate, goal, night, quality, data])
  useFrame(() => {
    if (performance.now() < until.current) { gl.shadowMap.needsUpdate = true; invalidate() }
  })
  useEffect(() => {
    const l = sun.current
    l.target.position.set(center.x, 0, center.z)
    l.position.set(center.x + 38, night ? 62 : 58, center.z + 46)
    l.target.updateMatrixWorld()
    Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 5, far: 190 })
    l.shadow.camera.updateProjectionMatrix()
  })
  const res = quality === 'ultra' ? 4096 : 2048
  // Tiga lampu interior: di lantai terbuka, di dalam gedung terpilih, atau satu per gedung.
  const lampu = (i: number): [number, number, number] => {
    const plot = gedung && plots.get(gedung.id)
    if (plot) {
      const y = lantai ? 0.25 + floorIndex(gedung, lantai) * H + 2.7 : (gedung.lantai.length * H) / 2
      return [plot.x + (i - 1) * plot.w * 0.32, y, plot.z + 0.5]
    }
    const p = data[i] && plots.get(data[i].id)
    return p ? [p.x, (data[i].lantai.length * H) / 2, p.z] : [0, -50, 0]
  }
  return (
    <>
      <directionalLight key={res} ref={sun} castShadow intensity={night ? 0.35 : 3.4} color={night ? '#9db8ff' : '#fff1dc'}
        shadow-mapSize={[res, res]} shadow-bias={-0.0002} shadow-normalBias={0.035} />
      {night && [0, 1, 2].map((i) => (
        <pointLight key={i} color="#ffdcae" decay={1.6} distance={lantai ? 16 : 24} intensity={lantai ? 30 : gedung ? 70 : 170}
          position={lampu(i)} />
      ))}
    </>
  )
}

export function Scene({ idle }: { idle: boolean }) {
  const list = useData((s) => s.gedung)
  const { night, quality } = useView()
  const map = useMemo(() => plots(list), [list])
  const site = useMemo(() => siteSize(list), [list])
  const plotList = useMemo(() => [...map.values()], [map])
  const goal = useGoal(map, site)
  const ultra = quality === 'ultra'
  useEffect(() => setNightMaterials(night), [night])

  return (
    <Canvas frameloop="demand" shadows="percentage" dpr={ultra ? [1, 1.75] : 1}
      camera={{ fov: FOV, near: 0.1, far: 1400, position: [40, 45, 90] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <CameraRig goal={goal} idle={idle} />
      <Lights goal={goal} site={site} night={night} plots={map} />
      <fog attach="fog" args={[night ? '#1b212b' : '#c5d6e2', 150, 640]} />
      <Suspense fallback={null}>
        <Environment files={night ? HDR.night : HDR.day} background backgroundIntensity={night ? 0.12 : 1.1} environmentIntensity={night ? 0.35 : 0.62} />
      </Suspense>
      <Suspense fallback={null}>
        <Ground plots={plotList} d={site.d} />
        {list.map((g) => <Building key={g.id} gedung={g} plot={map.get(g.id)!} />)}
      </Suspense>
      <Suspense fallback={null}><Trees plots={plotList} w={site.w} d={site.d} /></Suspense>
      {ultra && (
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={1.1} intensity={2.2} distanceFalloff={0.6} quality="medium" halfRes />
          <Bloom mipmapBlur luminanceThreshold={1.15} intensity={night ? 0.7 : 0.25} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  )
}
