import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export interface Part { geometry: THREE.BufferGeometry; material: THREE.Material }
/** Satu model = beberapa geometri, digabung per material supaya murah digambar. */
export type ModelDef = Part[]
export type V3 = [number, number, number]

/** UV mengikuti ukuran nyata (meter), agar tekstur tidak melar. */
function worldUv(g: THREE.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i))
    const [u, v] = y >= x && y >= z ? [p.getX(i), p.getZ(i)] : x >= z ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]
    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

export class Kit {
  private groups = new Map<THREE.Material, THREE.BufferGeometry[]>()

  add(mat: THREE.Material, source: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], keepUv = false) {
    const g = source.index ? source.toNonIndexed() : source
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)))
    if (!keepUv) worldUv(g)
    for (const name of Object.keys(g.attributes))
      if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    const list = this.groups.get(mat)
    if (list) list.push(g)
    else this.groups.set(mat, [g])
    return this
  }
  /** Balok; `pos` adalah titik tengahnya. `r` = radius sudut. */
  box(mat: THREE.Material, [w, h, d]: V3, pos: V3 = [0, 0, 0], r = 0, rot?: V3) {
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d)
    return this.add(mat, g, pos, rot)
  }
  cyl(mat: THREE.Material, r1: number, r2: number, h: number, pos: V3 = [0, 0, 0], rot?: V3, seg = 24) {
    return this.add(mat, new THREE.CylinderGeometry(r1, r2, h, seg), pos, rot)
  }
  sphere(mat: THREE.Material, r: number, pos: V3 = [0, 0, 0], half = false) {
    return this.add(mat, new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, half ? Math.PI / 2 : 0, half ? Math.PI / 2 : Math.PI), pos)
  }
  plane(mat: THREE.Material, w: number, h: number, pos: V3, rot?: V3) {
    return this.add(mat, new THREE.PlaneGeometry(w, h), pos, rot, true)
  }
  /** Profil samping [z, y] ditarik sepanjang sumbu x. */
  profile(mat: THREE.Material, points: [number, number][], width: number, pos: V3 = [0, 0, 0], bevel = 0) {
    const s = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(-z, y)))
    const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 })
    g.translate(0, 0, -width / 2 + bevel)
    g.rotateY(Math.PI / 2)
    return this.add(mat, g, pos)
  }
  build(): ModelDef {
    return [...this.groups].map(([material, list]) => ({ material, geometry: mergeGeometries(list) }))
  }
}
