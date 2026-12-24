import { useGLTF } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Item } from './layout'
import { buildFurniture, isBuilt } from './furniture'
import type { ModelDef } from './kit'
import { asset } from './mats'

/** Penyesuaian model Poly Haven: tinggi target (m), atau skala langsung. */
const GLTF: Record<string, { height?: number; scale?: number; wall?: boolean }> = {
  security_camera_01: { scale: 1.35, wall: true },
  modern_arm_chair_01: { height: 0.9 },
  mid_century_lounge_chair: { height: 1.05 },
  modern_coffee_table_01: { height: 0.38 },
  potted_plant_02: { height: 1.05 },
  steel_frame_shelves_01: { height: 2.05 },
  cardboard_box_01: { height: 0.36 },
  wooden_display_shelves_01: { height: 1.7 },
  modern_wooden_cabinet: { height: 0.72 },
}
const NAMES = Object.keys(GLTF)
const URLS = NAMES.map((n) => asset(`models/${n}/${n}.gltf`))
URLS.forEach((u) => useGLTF.preload(u, false, false))

function toDef(scene: THREE.Object3D, cfg: (typeof GLTF)[string]): ModelDef {
  scene.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(scene)
  const s = cfg.scale ?? cfg.height! / (box.max.y - box.min.y)
  const c = box.getCenter(new THREE.Vector3())
  const m = new THREE.Matrix4().makeScale(s, s, s).multiply(
    new THREE.Matrix4().makeTranslation(-c.x, cfg.wall ? -c.y : -box.min.y, cfg.wall ? -box.min.z : -c.z))
  const out: ModelDef = []
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh)
      out.push({ geometry: o.geometry.clone().applyMatrix4(m.clone().multiply(o.matrixWorld)), material: o.material as THREE.Material })
  })
  return out
}
const cache = new Map<string, ModelDef>()
export function useGltfDefs() {
  const gltfs = useGLTF(URLS, false, false)
  return (name: string) => {
    let d = cache.get(name)
    if (!d) cache.set(name, (d = toDef(gltfs[NAMES.indexOf(name)].scene, GLTF[name])))
    return d
  }
}

export function Model({ def, cast = true }: { def: ModelDef; cast?: boolean }) {
  return def.map((p, i) => (
    <mesh key={i} geometry={p.geometry} material={p.material} castShadow={cast && !p.material.transparent} receiveShadow />
  ))
}

function InstancedPart({ part, matrices, cast }: { part: ModelDef[number]; matrices: THREE.Matrix4[]; cast: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m))
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [matrices])
  return <instancedMesh ref={ref} args={[part.geometry, part.material, matrices.length]} castShadow={cast} receiveShadow />
}
export function Instances({ def, matrices, cast = true }: { def: ModelDef; matrices: THREE.Matrix4[]; cast?: boolean }) {
  return def.map((p, i) => <InstancedPart key={`${i}:${matrices.length}`} part={p} matrices={matrices} cast={cast} />)
}

/** Gambar banyak benda sekaligus; benda sejenis memakai satu geometri. */
export function Items({ items, cast }: { items: Item[]; cast?: boolean }) {
  const gltf = useGltfDefs()
  const groups = useMemo(() => {
    const map = new Map<string, THREE.Matrix4[]>()
    for (const it of items) {
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(it.x, it.y ?? 0, it.z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.rot ?? 0),
        new THREE.Vector3().setScalar(it.s ?? 1))
      const list = map.get(it.key)
      if (list) list.push(m)
      else map.set(it.key, [m])
    }
    return [...map]
  }, [items])
  return groups.map(([key, matrices]) => (
    <Instances key={key} def={isBuilt(key) ? buildFurniture(key) : gltf(key)} matrices={matrices} cast={cast} />
  ))
}
