import * as THREE from 'three';
import { mix, place, seeded, smooth, tint } from './geo';

/** One petal, standing on its base: narrow foot, wide middle, soft point, hollow inside. */
function petal(length: number, width: number, cup: number, curl: number) {
  const g = new THREE.PlaneGeometry(1, 1, 12, 22);
  const pos = g.attributes.position;
  const colours = new Float32Array(pos.count * 3);
  const foot = new THREE.Color('#ffe6a6');
  const body = new THREE.Color('#ff9a3a');
  const tip = new THREE.Color('#f0621a');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1 to 1 across
    const t = pos.getY(i) + 0.5; // 0 to 1 along
    const w = width * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * Math.pow(t, 1.12))), 0.62);
    const x = u * w * 0.5;
    const y = t * length;
    const hollow = cup * (u * u) * w * (0.35 + 0.65 * Math.sin(Math.PI * t));
    // the back bulges outwards and the tip comes in again, like a bowl
    const z = -hollow + 0.24 * Math.sin(Math.PI * Math.pow(t, 0.8)) * length - curl * t * t * length;
    pos.setXYZ(i, x, y, z);
    c.copy(foot).lerp(body, smooth(0.05, 0.55, t)).lerp(tip, smooth(0.55, 1, t) * 0.75);
    // fine veins from foot to tip
    const vein = 0.94 + 0.06 * Math.cos(u * 26);
    c.multiplyScalar(vein);
    c.toArray(colours, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  g.computeVertexNormals();
  return g;
}

/** Light passing through thin leaves and petals. */
export function glow(material: THREE.MeshStandardMaterial, amount: number) {
  const uniform = { value: amount };
  material.onBeforeCompile = (s) => {
    s.uniforms.uGlow = uniform;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * uGlow;');
  };
  return uniform;
}

const RINGS = [
  // count, length, width, cup, curl, closed angle, open angle, height
  { n: 6, l: 0.92, w: 0.56, cup: 0.5, curl: 0.1, shut: -0.12, open: 0.16, y: 0.14 },
  { n: 8, l: 1.08, w: 0.62, cup: 0.46, curl: 0.06, shut: -0.08, open: 0.46, y: 0.1 },
  { n: 9, l: 1.2, w: 0.66, cup: 0.42, curl: 0.03, shut: -0.03, open: 0.8, y: 0.06 },
  { n: 9, l: 1.18, w: 0.62, cup: 0.36, curl: 0.0, shut: 0.04, open: 1.16, y: 0.03 },
];

export type Flower = { x: number; z: number; s: number; turn: number; from: number; to: number };

/** All flowers of the pond. Each ring of petals is drawn in one go for all of them. */
export class Lotuses {
  group = new THREE.Group();
  light: { value: number };
  private rings: { mesh: THREE.InstancedMesh; def: (typeof RINGS)[number]; jitter: number[] }[] = [];
  private last = -1;

  constructor(private flowers: Flower[]) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.52, metalness: 0 });
    this.light = glow(mat, 0.2);
    const rnd = seeded(77);
    for (const def of RINGS) {
      const mesh = new THREE.InstancedMesh(petal(def.l, def.w, def.cup, def.curl), mat, def.n * flowers.length);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.rings.push({ mesh, def, jitter: Array.from({ length: def.n * flowers.length }, () => rnd() - 0.5) });
      this.group.add(mesh);
    }

    // The heart: a seed pod with stamens around it.
    const pod = tint(new THREE.CylinderGeometry(0.15, 0.08, 0.22, 24), (p, c) => c.set(p.y > 0.09 ? '#e8c24a' : '#b9a83a'));
    const podMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    const pods = new THREE.InstancedMesh(pod, podMat, flowers.length);
    const stamen = tint(new THREE.CapsuleGeometry(0.011, 0.2, 3, 6), (p, c) => c.set(p.y > 0.06 ? '#fff0b8' : '#f4b63a'));
    const each = 46;
    const stamens = new THREE.InstancedMesh(stamen, podMat, flowers.length * each);
    flowers.forEach((f, i) => {
      const base = place(f.x, 0.06 * f.s, f.z, 0, f.turn, 0, f.s);
      pods.setMatrixAt(i, base.clone().multiply(place(0, 0.24, 0)));
      for (let k = 0; k < each; k++) {
        const a = (k / each) * Math.PI * 2 * 2.02;
        const r = 0.13 + 0.03 * (k % 2);
        stamens.setMatrixAt(
          i * each + k,
          base.clone().multiply(place(Math.sin(a) * r, 0.24 + 0.03 * (k % 3), Math.cos(a) * r, 0, a, 0)).multiply(place(0, 0, 0, 0.22 + 0.1 * (k % 2))),
        );
      }
    });
    pods.frustumCulled = stamens.frustumCulled = false;
    this.group.add(pods, stamens);
  }

  /** p is the scroll position; every flower opens from its own start to its own end. */
  open(p: number) {
    if (Math.abs(p - this.last) < 1e-4) return;
    this.last = p;
    const m = new THREE.Matrix4();
    for (const { mesh, def, jitter } of this.rings) {
      this.flowers.forEach((f, i) => {
        const o = mix(f.from, f.to, p);
        const base = place(f.x, 0.06 * f.s, f.z, 0, f.turn, 0, f.s);
        const ring = RINGS.indexOf(def);
        for (let k = 0; k < def.n; k++) {
          const j = jitter[i * def.n + k];
          const a = ((k + (ring % 2) * 0.5) / def.n) * Math.PI * 2 + j * 0.1;
          const lean = mix(def.shut, def.open, o) + j * 0.12 * o;
          m.copy(base)
            .multiply(place(0, def.y, 0, 0, a))
            .multiply(place(0, 0, 0.07, lean, 0, j * 0.08, 1 + j * 0.08));
          mesh.setMatrixAt(i * def.n + k, m);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

/** Round floating leaves with a notch, a raised rim and pale veins. */
export function pads(list: { x: number; z: number; s: number; turn: number }[]) {
  const g = new THREE.CircleGeometry(1, 72, 0.16, Math.PI * 2 - 0.32);
  const ring = new THREE.RingGeometry(0.02, 1, 72, 8, 0.16, Math.PI * 2 - 0.32);
  g.dispose();
  const pos = ring.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const inner = new THREE.Color('#5c9a45');
  const outer = new THREE.Color('#2c6e3c');
  const vein = new THREE.Color('#a6c96a');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    const wave = 0.02 * Math.sin(a * 5) * r;
    pos.setXYZ(i, x * (1 + 0.02 * Math.sin(a * 7)), 0.05 * Math.pow(r, 7) + wave + 0.03, -y);
    c.copy(inner).lerp(outer, r);
    const line = Math.pow(Math.abs(Math.cos(a * 7)), 26) * (1 - r * 0.7);
    c.lerp(vein, line * 0.8);
    if (r > 0.97) c.lerp(new THREE.Color('#8a5a2c'), 0.35);
    c.toArray(col, i * 3);
  }
  ring.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ring.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide });
  glow(mat, 0.08);
  const mesh = new THREE.InstancedMesh(ring, mat, list.length);
  list.forEach((p, i) => mesh.setMatrixAt(i, place(p.x, 0, p.z, 0, p.turn, 0, p.s)));
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
