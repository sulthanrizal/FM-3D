import { useMemo } from 'react'
import * as THREE from 'three'
import { Tree } from '@dgreenheck/ez-tree'
import type { ModelDef } from './kit'
import type { Plot } from './layout'
import { Instances } from './Parts'

function pohon(preset: string, seed: number, leaves: number): ModelDef {
  const t = new Tree()
  t.loadPreset(preset)
  t.options.seed = seed
  t.options.leaves.count = leaves
  t.generate()
  // Material bawaan ez-tree punya shader angin yang tidak mengenal instancing, jadi diganti.
  return [t.branchesMesh, t.leavesMesh].map((m, i) => {
    const src = m.material as THREE.MeshPhongMaterial
    return {
      geometry: m.geometry,
      material: new THREE.MeshStandardMaterial({
        map: src.map, color: i ? '#f3ffc4' : '#b5a595', roughness: 0.9, normalMap: i ? null : src.normalMap,
        ...(i && { alphaTest: 0.45, side: THREE.DoubleSide, emissive: '#5d7a2a', emissiveMap: src.map, emissiveIntensity: 0.35 }),
      }),
    }
  })
}
let kebun: ModelDef[] | undefined
const jenis = () => (kebun ??= [pohon('Ash Medium', 11, 9), pohon('Oak Medium', 5, 9), pohon('Bush 1', 3, 8)])

/** Acak yang selalu sama di setiap pemuatan. */
function rng(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
}

export function Trees({ plots, w, d }: { plots: Plot[]; w: number; d: number }) {
  const defs = useMemo(jenis, [])
  const groups = useMemo(() => {
    const r = rng(7)
    const out: THREE.Matrix4[][] = [[], [], []]
    const put = (kind: number, x: number, z: number, s: number) => out[kind].push(new THREE.Matrix4().compose(
      new THREE.Vector3(x, 0.05, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28), new THREE.Vector3().setScalar(s)))
    for (const p of plots) { // taman di samping dan belakang gedung
      for (const s of [-1, 1]) {
        put(0, p.x + s * (p.w / 2 + 6.2), p.z + p.d / 2 + 1, 0.2 + r() * 0.05)
        put(1, p.x + s * (p.w / 2 + 6.8), p.z - 5, 0.2 + r() * 0.05)
        for (let i = 0; i < 4; i++) put(2, p.x + s * (p.w / 2 + 2.1), p.z - p.d / 2 + 2 + i * 2.6, 0.13 + r() * 0.04)
        for (let i = 0; i < 2; i++) put(2, p.x + s * (5 + i * 2.4), p.z + p.d / 2 + 2.2, 0.11 + r() * 0.03)
      }
    }
    for (let i = 0; i < 46; i++) { // lingkar luar
      const a = (i / 46) * Math.PI * 2 + r() * 0.1
      const x = Math.cos(a) * (w / 2 + 26 + r() * 24), z = Math.sin(a) * (d / 2 + 30 + r() * 22)
      if (z < d / 2 + 5) put(i % 2, x, z, 0.24 + r() * 0.1)
    }
    return out
  }, [plots, w, d])
  return groups.map((m, i) => <Instances key={i} def={defs[i]} matrices={m} />)
}
