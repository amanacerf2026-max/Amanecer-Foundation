import * as THREE from 'three';
import { Parts, place, seeded, smooth } from './geo';

export const BANK_Z = -32;
export const SCHOOL = new THREE.Vector3(14, 0.9, -46);

/** Height of the far bank. */
function bank(x: number, z: number) {
  const shore = BANK_Z + 0.9 * Math.sin(x * 0.21) + 0.5 * Math.sin(x * 0.53 + 1.3);
  const up = smooth(shore + 0.6, shore - 3.6, z);
  const wild = smooth(13, 24, Math.abs(x - SCHOOL.x)); // level ground around the school
  return -0.35 + up * 1.2 + up * wild * 0.35 * Math.sin(x * 0.19) * Math.sin(z * 0.23);
}

export function ground() {
  const g = new THREE.PlaneGeometry(210, 60, 180, 70).rotateX(-Math.PI / 2).translate(0, 0, BANK_Z - 28);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, bank(pos.getX(i), pos.getZ(i)));
  const flat = new Parts()
    .add(g, (p, c) => {
      const n = 0.5 + 0.5 * Math.sin(p.x * 1.7 + Math.sin(p.z * 2.3) * 2);
      c.set('#4f8a3a').lerp(new THREE.Color('#7ba546'), n * 0.6);
      if (p.y < 0.25) c.lerp(new THREE.Color('#8a6a3c'), 0.7);
    })
    .join();
  flat.computeVertexNormals();
  const m = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  m.receiveShadow = true;
  return m;
}

/** A sloping tiled roof: rows of clay tiles, seen as soft waves. */
function tiles(w: number, run: number, rise: number) {
  const cols = Math.round(w * 8);
  const g = new THREE.PlaneGeometry(w, 1, cols, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = pos.getY(i) + 0.5;
    const wave = 0.05 * Math.abs(Math.sin(x * Math.PI * 2));
    const step = 0.035 * (1 - ((t * 7) % 1));
    pos.setXYZ(i, x, t * rise + wave + step, -t * run);
  }
  g.computeVertexNormals();
  return g;
}

export function school() {
  const wall = '#fff0cf';
  const trim = '#ffffff';
  const green = '#186537';
  const wood = '#7b4a22';
  const p = new Parts();
  const clay = (v: THREE.Vector3, c: THREE.Color) => {
    const n = Math.sin(Math.floor(v.x * 2) * 12.9 + Math.floor(v.y * 5) * 78.2) * 43758.5;
    c.set('#c4512a').lerp(new THREE.Color('#e0763f'), n - Math.floor(n));
  };

  // floor and steps
  p.box(17, 0.45, 6.4, 0, 0, 0.3, '#d9c39a');
  for (let i = 0; i < 3; i++) p.box(4.6, 0.15, 0.5, 0, 0.3 - i * 0.15, 3.7 + i * 0.42, '#e6d3ad');
  const y = 0.45;

  // the two long wings
  for (const side of [-1, 1]) {
    const cx = side * 5.1;
    p.box(6.4, 2.7, 3.6, cx, y, -0.6, wall);
    p.box(6.42, 0.75, 3.62, cx, y, -0.6, green);
    for (let k = -1; k <= 1; k++) {
      const x = cx + k * 1.95;
      p.box(1.15, 1.3, 0.08, x, y + 1.0, 1.22, trim);
      p.box(0.95, 1.1, 0.1, x, y + 1.1, 1.24, '#27483a');
      for (let b = -2; b <= 2; b++) p.box(0.035, 1.1, 0.05, x + b * 0.18, y + 1.1, 1.31, '#c9a16a');
      p.box(0.95, 0.05, 0.05, x, y + 1.62, 1.31, '#c9a16a');
      for (const s of [-1, 1]) p.box(0.42, 1.12, 0.05, x + s * 0.78, y + 1.09, 1.3, wood);
    }
    // verandah
    for (let k = 0; k < 5; k++) {
      const x = cx - 3.0 + k * 1.5;
      p.box(0.26, 2.35, 0.26, x, y, 2.9, trim);
      p.box(0.4, 0.14, 0.4, x, y, 2.9, '#efe0bd');
      p.box(0.4, 0.12, 0.4, x, y + 2.25, 2.9, '#efe0bd');
    }
    p.box(6.5, 0.2, 0.3, cx, y + 2.35, 2.9, trim);
    p.add(tiles(6.9, 3.9, 1.75), clay, place(cx, y + 2.45, 3.35));
    p.add(tiles(6.9, 2.3, 1.75), clay, place(cx, y + 2.45, -2.85, 0, Math.PI));
    p.box(6.9, 0.14, 0.24, cx, y + 4.2, -0.55, '#a5431f');
    // the wall under the end of the roof
    const end = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(3.0, 0), new THREE.Vector2(-0.5, 1.7)]);
    p.add(new THREE.ExtrudeGeometry(end, { depth: 0.12, bevelEnabled: false }), wall, place(cx + side * 3.2, y + 2.5, 0, 0, -Math.PI / 2));
  }

  // the middle, with the gable and the door
  p.box(4.1, 3.7, 4.6, 0, y, 0.2, wall);
  p.box(4.12, 0.75, 4.62, 0, y, 0.2, green);
  for (const s of [-1, 1]) {
    p.box(0.34, 3.7, 0.3, s * 1.88, y, 2.6, trim);
    p.box(0.5, 0.2, 0.44, s * 1.88, y, 2.6, '#efe0bd');
  }
  p.box(4.5, 0.26, 0.5, 0, y + 3.55, 2.6, trim);
  const arch = (w: number, h: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0).lineTo(-w / 2, h).absarc(0, h, w / 2, Math.PI, 0, true).lineTo(w / 2, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 20 });
  };
  p.add(arch(1.95, 1.5), trim, place(0, y, 2.5));
  p.add(arch(1.6, 1.45), '#5b3414', place(0, y, 2.54));
  p.box(0.05, 2.1, 0.03, 0, y, 2.64, '#3b210c');
  for (const s of [-1, 1]) p.add(new THREE.SphereGeometry(0.05, 10, 8), '#fdb91c', place(s * 0.14, y + 1.05, 2.66));

  const gable = new THREE.Shape([new THREE.Vector2(-2.35, 0), new THREE.Vector2(2.35, 0), new THREE.Vector2(0, 1.6)]);
  p.add(new THREE.ExtrudeGeometry(gable, { depth: 0.24, bevelEnabled: false }), green, place(0, y + 3.8, 2.4));
  p.add(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 36), '#fdb91c', place(0, y + 4.38, 2.68, Math.PI / 2));
  for (const s of [-1, 1]) {
    const roof = new THREE.BoxGeometry(3.05, 0.16, 5.4);
    p.add(roof, '#b94a24', place(s * 1.24, y + 4.68, 0.35, 0, 0, -s * 0.597));
  }

  const m = new THREE.Mesh(p.join(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  m.position.copy(SCHOOL);
  return m;
}

/** Bathing steps from the school down to the water. */
export function ghat() {
  const p = new Parts();
  for (let i = 0; i < 8; i++) p.box(5.4, 0.18, 0.62, 0, 0.72 - i * 0.16, -i * -0.6, i % 2 ? '#dcc497' : '#e8d4ab');
  for (const s of [-1, 1]) p.box(0.4, 0.95, 5, s * 2.9, -0.2, 2.1, '#d3b987');
  p.box(3, 0.1, 8.2, 0, 0.8, -4.2, '#d9bf8e');
  const m = new THREE.Mesh(p.join(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  m.castShadow = m.receiveShadow = true;
  m.position.set(SCHOOL.x, 0, BANK_Z - 2.6);
  return m;
}

/** Round trees, as one shape drawn many times. */
export function trees() {
  const rnd = seeded(5);
  const p = new Parts();
  for (let k = 0; k < 9; k++) {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = Math.sin(v.x * 7 + k) * Math.sin(v.y * 6 + k * 2) * Math.sin(v.z * 7);
      v.multiplyScalar(1 + n * 0.16);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    const a = (k / 8) * Math.PI * 2;
    const r = k ? 0.85 : 0;
    p.add(
      g,
      (q, c) => c.set('#24592f').lerp(new THREE.Color('#86ad45'), smooth(-0.9, 1.1, q.y)),
      place(Math.cos(a) * r, 2.1 + (k ? (rnd() - 0.5) * 0.9 : 0.7), Math.sin(a) * r, 0, k, 0, 0.72 + rnd() * 0.35),
    );
  }
  p.rod(0.16, 0.1, 1.7, 0, 0, 0, '#6b4a2b', 8);
  const spots: [number, number, number][] = [];
  for (let x = -92; x < 100; x += 2.9) spots.push([x + rnd() * 1.6, -58 - rnd() * 12, 0.8 + rnd() * 0.8]);
  spots.push([-13.5, -46, 1.15], [-16, -42, 0.95], [27, -46, 1.3], [31, -42, 0.95], [-24, -43, 1.2], [37, -46, 1.4], [-19, -45, 1.4], [-31, -44, 1.3]);
  const m = new THREE.InstancedMesh(p.join(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), spots.length);
  spots.forEach(([x, z, s], i) => m.setMatrixAt(i, place(x, bank(x, z) - 0.1, z, 0, rnd() * 6, 0, [s, s * (0.9 + rnd() * 0.3), s])));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

export function palms() {
  const p = new Parts();
  const curve = (t: number) => new THREE.Vector3(0.9 * t * t, t * 6, 0);
  for (let i = 0; i < 14; i++) {
    const a = curve(i / 14);
    const b = curve((i + 1) / 14);
    const r = 0.2 - 0.09 * (i / 14);
    p.add(
      new THREE.CylinderGeometry(r * 0.93, r * 1.06, a.distanceTo(b) * 1.04, 9),
      i % 2 ? '#8d6b45' : '#7a5a38',
      place((a.x + b.x) / 2, (a.y + b.y) / 2, 0, 0, 0, -Math.atan2(b.x - a.x, b.y - a.y)),
    );
  }
  const top = curve(1);
  // a frond: a bent rib with thin leaflets on both sides
  const verts: number[] = [];
  const rib = (t: number) => new THREE.Vector3(0, 0.75 * Math.sin(t * 1.9) - 1.7 * t * t, t * 2.9);
  for (let i = 1; i < 24; i++) {
    const t = i / 24;
    const a = rib(t);
    const b = rib(t + 0.024);
    const len = 0.95 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) + 0.08;
    for (const s of [-1, 1]) {
      const tipEnd = a.clone().add(new THREE.Vector3(s * len * 0.8, -len * 0.42, len * 0.55));
      verts.push(...a.toArray(), ...b.toArray(), ...tipEnd.toArray());
    }
  }
  const frond = new THREE.BufferGeometry();
  frond.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  frond.computeVertexNormals();
  for (let k = 0; k < 13; k++) {
    p.add(
      frond.clone(),
      (q, c) => c.set('#3a7a33').lerp(new THREE.Color('#a9bd4c'), smooth(0.4, 3, q.z) * 0.7),
      place(top.x, top.y, 0, (k % 3) * 0.24 - 0.2, (k / 13) * Math.PI * 2 + (k % 2) * 0.2, 0),
    );
  }
  for (let k = 0; k < 5; k++) p.add(new THREE.SphereGeometry(0.15, 10, 8), '#7d8f2f', place(top.x + Math.cos(k * 1.3) * 0.22, top.y - 0.2, Math.sin(k * 1.3) * 0.22));

  const spots: [number, number, number, number][] = [
    [-17.4, -42, 0.95, 3.0], [-20, -40.5, 1.1, 0.4], [25.6, -41.5, 1.0, 0.3], [28.6, -43.5, 0.85, 2.9], [-11.5, -41, 0.8, 0.9], [-30, -41, 1.15, 2.2], [40, -41, 1.1, 3.4],
  ];
  const m = new THREE.InstancedMesh(p.join(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), spots.length);
  spots.forEach(([x, z, s, r], i) => m.setMatrixAt(i, place(x, bank(x, z) - 0.1, z, 0, r, 0, s)));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

/** The national flag on its pole, moving a little in the wind. */
export class Flag {
  group = new THREE.Group();
  private cloth: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;

  constructor() {
    const pole = new Parts().rod(0.06, 0.045, 7.2, 0, 0, 0, '#f2f2ee', 12).box(0.9, 0.3, 0.9, 0, 0, 0, '#e6d3ad');
    pole.add(new THREE.SphereGeometry(0.1, 14, 10), '#fdb91c', place(0, 7.25, 0));
    const poleMesh = new THREE.Mesh(pole.join(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
    poleMesh.castShadow = true;

    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 320;
    const x = c.getContext('2d')!;
    ['#ff9933', '#ffffff', '#138808'].forEach((f, i) => {
      x.fillStyle = f;
      x.fillRect(0, (i * 320) / 3, 480, 320 / 3 + 1);
    });
    x.strokeStyle = x.fillStyle = '#000080';
    x.lineWidth = 5;
    x.beginPath();
    x.arc(240, 160, 44, 0, 7);
    x.stroke();
    x.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      x.beginPath();
      x.moveTo(240, 160);
      x.lineTo(240 + Math.cos((i * Math.PI) / 12) * 43, 160 + Math.sin((i * Math.PI) / 12) * 43);
      x.stroke();
    }
    x.beginPath();
    x.arc(240, 160, 8, 0, 7);
    x.fill();
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    this.cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6, 18, 8), new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.9 }));
    this.cloth.position.set(1.25, 6.25, 0);
    this.group.add(poleMesh, this.cloth);
    this.group.position.set(SCHOOL.x + 5.6, SCHOOL.y - 0.05, SCHOOL.z + 6.6);
  }

  wave(t: number) {
    const pos = this.cloth.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 1.2;
      pos.setZ(i, Math.sin(x * 2.6 - t * 3.2 + pos.getY(i) * 0.5) * 0.13 * Math.min(1, x));
    }
    pos.needsUpdate = true;
    this.cloth.geometry.computeVertexNormals();
  }
}
