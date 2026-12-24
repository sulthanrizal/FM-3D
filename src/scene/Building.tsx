import { Edges } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFocus, useView } from '../data/store'
import { assetsOfGedung, assetsOfLantai, sortedLantai, STATUS_LABEL, worst, type Asset, type AssetStatus, type Gedung, type Lantai } from '../data/types'
import { buildAsset } from './assetModels'
import { furnish, H, placeAssets, roomRects, type Item, type Placed, type Plot } from './layout'
import { Items, Model, useGltfDefs } from './Parts'
import { assetIcon, Pin } from './Pin'
import { atap, inti, lantaiBody, lantaiDepan, lantaiPlafon } from './structure'

const cursor = (on: boolean) => { document.body.style.cursor = on ? 'pointer' : '' }
/** Klik yang bukan hasil menggeser kamera. */
const click = (fn: () => void) => (e: ThreeEvent<MouseEvent>) => {
  e.stopPropagation()
  if (e.delta < 6) { cursor(false); fn() }
}

function HitBox({ size, pos, onClick, color = '#ffffff' }: { size: [number, number, number]; pos: [number, number, number]; onClick(): void; color?: string }) {
  const [hover, setHover] = useState(false)
  return (
    <mesh position={pos} onClick={click(onClick)}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); cursor(true) }}
      onPointerOut={() => { setHover(false); cursor(false) }}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} transparent opacity={hover ? 0.14 : 0} depthWrite={false} />
      {hover && <Edges color={color} />}
    </mesh>
  )
}

const ringkas = (assets: Asset[]) => {
  const n = (s: AssetStatus) => assets.filter((a) => a.status === s).length
  if (n('rusak')) return `${n('rusak')} rusak`
  if (n('maintenance')) return `${n('maintenance')} maintenance`
  return assets.length ? `${assets.length} aset, aman` : 'Belum ada aset'
}

function AssetObject({ p, mode, selected, onSelect }: { p: Placed; mode: 'ikon' | 'label' | 'polos'; selected: boolean; onSelect(): void }) {
  const gltf = useGltfDefs()
  const { asset: a, model: m } = p
  const def = m.gltf ? gltf(m.gltf) : buildAsset(m, a.status)
  const [w, h, d] = m.size
  const hang = m.mount === 'plafon' || m.mount === 'proyektor'
  const centered = m.mount === 'dinding' || m.mount === 'ac' || m.mount === 'sudut'
  const cy = hang ? -h / 2 : centered ? 0 : h / 2
  const cz = hang ? 0 : d / 2
  const top = hang ? 0.05 : centered ? h / 2 : h
  return (
    <group position={p.pos} rotation-y={p.rot} scale={p.scale}>
      <Model def={def} />
      <HitBox size={[w + 0.12, h + 0.12, d + 0.12]} pos={[0, cy, cz]} onClick={onSelect} />
      {(a.status === 'rusak' || selected) && (
        <mesh position={[0, cy, cz]} raycast={() => null}>
          <boxGeometry args={[w + 0.14, h + 0.14, d + 0.14]} />
          <meshBasicMaterial color={a.status === 'rusak' ? '#ff2d38' : '#ffffff'} transparent opacity={a.status === 'rusak' && !selected ? 0.16 : 0.03} depthWrite={false} />
          <Edges color={a.status === 'rusak' ? '#ff2d38' : '#ffffff'} />
        </mesh>
      )}
      {mode !== 'polos' && (
        <Pin pos={m.mount === 'dinding' ? [0, 0, d + 0.1] : [0, top + 0.28, cz]} status={a.status} icon={assetIcon(a)} active={selected} onClick={onSelect}
          label={mode === 'label' ? a.name : undefined} sub={mode === 'label' ? STATUS_LABEL[a.status] : undefined} />
      )}
    </group>
  )
}

type Mode = 'tutup' | 'buka' | 'atas'

/** Lantai di atas yang dibuka terangkat lalu menghilang. */
function Lift({ y, up, children }: { y: number; up: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null!)
  const offset = useRef(up ? 1 : 0)
  const invalidate = useThree((s) => s.invalidate)
  useFrame((_, dt) => {
    const goal = up ? 1 : 0
    if (Math.abs(goal - offset.current) > 0.002) {
      offset.current = THREE.MathUtils.damp(offset.current, goal, up ? 4 : 6, Math.min(dt, 0.05))
      invalidate()
    } else offset.current = goal
    ref.current.position.y = y + offset.current * 16
    ref.current.visible = offset.current < 0.93
  })
  return <group ref={ref}>{children}</group>
}

function Floor({ gedung, lantai, index, plot, mode, clickable }: {
  gedung: Gedung; lantai: Lantai; index: number; plot: Plot; mode: Mode; clickable: boolean
}) {
  const setFocus = useView((s) => s.setFocus)
  const hanyaRusak = useView((s) => s.hanyaRusak)
  const { ruangan, asset, level } = useFocus()
  const rooms = lantai.ruangan
  const denah = rooms.map((r) => r.id + r.tipe).join()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rects = useMemo(() => roomRects(rooms, plot.w, plot.d), [denah, plot.w, plot.d])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const body = useMemo(() => lantaiBody(plot, rooms, rects), [rects])
  const depan = useMemo(() => lantaiDepan(plot, index === 0), [plot.w, plot.d, plot.hue, index === 0])
  const plafon = useMemo(() => lantaiPlafon(plot), [plot.w, plot.d])
  const items = useMemo(() => rooms.flatMap((r, i) =>
    furnish(rects[i], r.tipe, r.assets).map((it) => ({ ...it, x: it.x + rects[i].x, z: it.z + rects[i].z }))), [rooms, rects])
  const placed = useMemo(() => rooms.map((r, i) => placeAssets(rects[i], r.assets)), [rooms, rects])
  const open = mode === 'buka'
  // Tanaman sangat rinci (54 ribu segitiga), jadi hanya digambar di lantai yang dibuka.
  const tampil = useMemo(() => (open ? items : items.filter((it) => it.key !== 'potted_plant_02')), [items, open])
  const base = { gedungId: gedung.id, lantaiId: lantai.id }
  const semua = assetsOfLantai(lantai)

  return (
    <Lift y={index * H} up={mode === 'atas'}>
      <Model def={body} />
      <group visible={!open}><Model def={depan} /><Model def={plafon} cast={false} /></group>
      <Items items={tampil} cast={open} />
      {rooms.map((r, i) => (
        <group key={r.id} position={[rects[i].x, 0, rects[i].z]}>
          {open && ruangan?.id !== r.id && (
            <HitBox size={[rects[i].w - 0.1, 0.06, rects[i].d - 0.1]} pos={[0, 0.05, 0]} onClick={() => setFocus({ ...base, ruanganId: r.id })} />
          )}
          {open && level === 'lantai' && !hanyaRusak && (
            <Pin pos={[0, 0.1, rects[i].d / 2 - 0.3]} status={worst(r.assets)} label={r.name} sub={ringkas(r.assets)}
              onClick={() => setFocus({ ...base, ruanganId: r.id })} />
          )}
          {placed[i].map((p) => open
            ? (
              <AssetObject key={p.asset.id} p={p} selected={asset?.id === p.asset.id}
                mode={asset || (ruangan && ruangan.id !== r.id) || (hanyaRusak && p.asset.status !== 'rusak') ? 'polos' : ruangan ? 'label' : 'ikon'}
                onSelect={() => setFocus({ ...base, ruanganId: r.id, assetId: p.asset.id })} />
            )
            : <StaticAsset key={p.asset.id} p={p} />)}
        </group>
      ))}
      {mode === 'tutup' && clickable && (
        <>
          <HitBox size={[plot.w + 1, H - 0.05, plot.d + 1]} pos={[0, H / 2 - 0.35, 0]} onClick={() => setFocus(base)} />
          {(!hanyaRusak || worst(semua) === 'rusak') && (
            <Pin pos={[-plot.w / 2 - 0.4, 1.6, plot.d / 2 + 0.5]} status={worst(semua)} label={lantai.name} sub={ringkas(semua)} onClick={() => setFocus(base)} />
          )}
        </>
      )}
    </Lift>
  )
}

function StaticAsset({ p }: { p: Placed }) {
  const gltf = useGltfDefs()
  return (
    <group position={p.pos} rotation-y={p.rot} scale={p.scale}>
      <Model def={p.model.gltf ? gltf(p.model.gltf) : buildAsset(p.model, p.asset.status)} cast={false} />
    </group>
  )
}

/** Papan nama gedung di tepi atap. */
function Sign({ name, plot }: { name: string; plot: Plot }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 128
    const x = c.getContext('2d')!
    x.font = '700 92px "Plus Jakarta Sans Variable", sans-serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillStyle = '#fff'
    x.fillText(name, 512, 68, 1000)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [name])
  const night = useView((s) => s.night)
  return (
    <mesh position={[plot.hue % 2 ? -plot.w / 2 + 4.6 : plot.w / 2 - 4.6, 0.38, plot.d / 2 + 0.47]}>
      <planeGeometry args={[8, 1]} />
      <meshStandardMaterial key={night ? 'n' : 'd'} alphaMap={map} transparent depthWrite={false} color={night ? '#fff' : '#20282b'} emissive="#fff3dc" emissiveIntensity={night ? 2.2 : 0} roughness={0.5} />
    </mesh>
  )
}

export function Building({ gedung, plot }: { gedung: Gedung; plot: Plot }) {
  const setFocus = useView((s) => s.setFocus)
  const hanyaRusak = useView((s) => s.hanyaRusak)
  const focus = useFocus()
  const active = focus.gedung?.id === gedung.id
  const floors = sortedLantai(gedung)
  const openIndex = active && focus.lantai ? floors.findIndex((l) => l.id === focus.lantai!.id) : -1
  const n = floors.length
  const roof = useMemo(() => atap(plot), [plot.w, plot.d])
  const core = useMemo(() => inti(plot, n), [plot.d, plot.hue, n])
  const roofItems = useMemo<Item[]>(() => {
    const out: Item[] = [{ key: 'kondensor', x: -plot.w / 2 + 2.2, z: -plot.d / 2 + 1.6 }, { key: 'kondensor', x: -plot.w / 2 + 4.6, z: -plot.d / 2 + 1.6 }]
    for (let i = 0; i < Math.floor((plot.w - 5) / 2.25); i++) for (let j = 0; j < 2; j++)
      out.push({ key: 'panelSurya', x: -plot.w / 2 + 3 + i * 2.25, z: 0.6 + j * 2.1, y: 0.02 })
    return out
  }, [plot.w, plot.d])
  const semua = assetsOfGedung(gedung)

  return (
    <group position={[plot.x, 0.25, plot.z]}>
      <Model def={core} />
      {floors.map((l, i) => (
        <Floor key={l.id} gedung={gedung} lantai={l} index={i} plot={plot} clickable={active && openIndex < 0}
          mode={openIndex < 0 ? 'tutup' : i === openIndex ? 'buka' : i > openIndex ? 'atas' : 'tutup'} />
      ))}
      <Lift y={n * H} up={openIndex >= 0}>
        <Model def={roof} />
        <Items items={roofItems} />
        <Sign name={gedung.name} plot={plot} />
      </Lift>
      {!active && (
        <>
          <HitBox size={[plot.w + 1, n * H + 1, plot.d + 1]} pos={[0, (n * H) / 2, 0]} onClick={() => setFocus({ gedungId: gedung.id })} />
          {!focus.lantai && (!hanyaRusak || worst(semua) === 'rusak') && (
            <Pin pos={[0, n * H + 3.4, 0]} status={worst(semua)} label={gedung.name} sub={`${n} lantai, ${ringkas(semua)}`} onClick={() => setFocus({ gedungId: gedung.id })} />
          )}
        </>
      )}
    </group>
  )
}
