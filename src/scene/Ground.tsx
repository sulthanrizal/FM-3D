import { useMemo } from 'react'
import * as THREE from 'three'
import { Kit } from './kit'
import type { Item, Plot } from './layout'
import { M } from './mats'
import { Items, Model } from './Parts'

export function Ground({ plots, d }: { plots: Plot[]; d: number }) {
  const roadZ = d / 2 + 15
  const def = useMemo(() => {
    const k = new Kit()
    k.add(M.grass, new THREE.CircleGeometry(900, 64), [0, 0, 0], [-Math.PI / 2, 0, 0])
    for (const p of plots) {
      k.box(M.paving, [p.w + 7, 0.24, p.d + 11], [p.x, 0.02, p.z + 0.6], 0.03)
      k.box(M.slab, [p.w + 2.2, 0.16, p.d + 2.2], [p.x, 0.1, p.z])
      const z0 = p.z + p.d / 2 + 5
      if (roadZ - z0 > 4) k.box(M.paving, [4.2, 0.12, roadZ - z0 - 2], [p.x, 0.02, (z0 + roadZ - 2) / 2])
    }
    k.box(M.asphalt, [500, 0.05, 8], [0, 0.03, roadZ + 1])
    for (const s of [-1, 1]) k.box(M.concrete, [500, 0.16, 0.28], [0, 0.06, roadZ + 1 + s * 4.1])
    for (let x = -200; x <= 200; x += 6) k.box(M.line, [2.8, 0.01, 0.14], [x, 0.06, roadZ + 1])
    return k.build()
  }, [plots, roadZ])
  const items = useMemo<Item[]>(() => {
    const out: Item[] = []
    for (const p of plots) for (const s of [-1, 1]) {
      out.push({ key: 'bangku', x: p.x + s * 5.6, z: p.z + p.d / 2 + 4.3, y: 0.14 })
      out.push({ key: 'lampuJalan', x: p.x + s * (p.w / 2 + 2.4), z: p.z + p.d / 2 + 4.6, y: 0.1, rot: Math.PI })
    }
    for (let x = -80; x <= 80; x += 20) out.push({ key: 'lampuJalan', x: x + 10, z: roadZ + 5.8, rot: Math.PI })
    return out
  }, [plots, roadZ])
  return <><Model def={def} cast={false} /><Items items={items} /></>
}
