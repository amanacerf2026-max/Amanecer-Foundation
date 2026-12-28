import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Same picture every time: a small seeded random. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Tint = THREE.ColorRepresentation | ((p: THREE.Vector3, out: THREE.Color) => void);

/** Gives every corner of a shape a colour, so that many shapes can be drawn as one. */
export function tint(geo: THREE.BufferGeometry, colour: Tint) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position;
  const out = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  if (typeof colour !== 'function') c.set(colour);
  for (let i = 0; i < pos.count; i++) {
    if (typeof colour === 'function') colour(v.fromBufferAttribute(pos, i), c);
    c.toArray(out, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

/** Collects shapes and joins them into one. */
export class Parts {
  private list: THREE.BufferGeometry[] = [];

  add(geo: THREE.BufferGeometry, colour: Tint, at?: THREE.Matrix4) {
    const g = tint(geo, colour);
    if (at) g.applyMatrix4(at);
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
    this.list.push(g);
    return this;
  }
  /** A box, placed by the middle of its base. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, colour: Tint, ry = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), colour, place(x, y + h / 2, z, 0, ry));
  }
  /** An upright cylinder, placed by the middle of its base. */
  rod(r0: number, r1: number, h: number, x: number, y: number, z: number, colour: Tint, sides = 14) {
    return this.add(new THREE.CylinderGeometry(r1, r0, h, sides), colour, place(x, y + h / 2, z));
  }
  join() {
    return mergeGeometries(this.list)!;
  }
}

export function place(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) {
  const k = Array.isArray(s) ? s : [s, s, s];
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(k[0], k[1], k[2]),
  );
}

/** Frees the graphics memory of everything below an object. */
export function free(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of [m.material].flat()) {
      if (!mat) continue;
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
      mat.dispose();
    }
  });
}
