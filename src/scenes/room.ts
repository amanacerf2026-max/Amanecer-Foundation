import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Parts, clamp01, free, mix, place, smooth } from './geo';
import type { Model } from './View';

const C = {
  wall: '#fff3d8', trim: '#ffffff', green: '#1c6e3e', deep: '#0b3a20', wood: '#b9793f', dark: '#7b4a22', pale: '#e9cf9f',
  amber: '#fdb91c', orange: '#f5822a', metal: '#c9d0cc', black: '#24302a', white: '#fbfbf8', blue: '#2f6f9f', red: '#c8402c',
};
const W = 8;
const D = 6;
const H = 3.3;
const BEAM = 1.35; // the pipe that carries the fans and the projector

type Way = 'drop' | 'grow' | 'slide';
type Piece = { o: THREE.Object3D; step: number; order: number; way: Way; y: number; x: number; ry: number };

const rounded = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));

/** Parts with soft edges. */
class Soft extends Parts {
  soft(w: number, h: number, d: number, x: number, y: number, z: number, colour: string, r = 0.04, ry = 0, rx = 0, rz = 0) {
    return this.add(rounded(w, h, d, r), colour, place(x, y + h / 2, z, rx, ry, rz));
  }
}

function chalkboard() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1f4d38';
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,255,255,${0.006 + (i % 5) * 0.003})`;
    g.beginPath();
    g.ellipse((i * 379) % 1024, (i * 211) % 512, 60 + (i % 7) * 22, 16 + (i % 4) * 9, i, 0, 7);
    g.fill();
  }
  g.strokeStyle = '#f7f3e4';
  g.lineWidth = 7;
  g.lineCap = g.lineJoin = 'round';
  // a triangle with its height
  g.beginPath();
  g.moveTo(110, 390);
  g.lineTo(390, 390);
  g.lineTo(260, 130);
  g.closePath();
  g.stroke();
  g.setLineDash([12, 16]);
  g.beginPath();
  g.moveTo(260, 140);
  g.lineTo(260, 385);
  g.stroke();
  g.setLineDash([]);
  // a rising sun
  g.strokeStyle = '#ffd36b';
  g.beginPath();
  g.arc(730, 350, 92, Math.PI, 0);
  g.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    g.beginPath();
    g.moveTo(730 + Math.cos(a) * 122, 350 + Math.sin(a) * 122);
    g.lineTo(730 + Math.cos(a) * 172, 350 + Math.sin(a) * 172);
    g.stroke();
  }
  g.strokeStyle = '#f7f3e4';
  g.beginPath();
  g.moveTo(530, 352);
  g.lineTo(930, 352);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function football() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  // Dark patches at the twelve corners of an icosahedron.
  const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < ico.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(ico, i).normalize();
    if (!pts.some((p) => p.distanceTo(v) < 0.1)) pts.push(v);
  }
  const img = g.createImageData(512, 256);
  const v = new THREE.Vector3();
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 512; x++) {
      const th = (y / 255) * Math.PI;
      const ph = (x / 511) * Math.PI * 2;
      v.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      const ds = pts.map((p) => p.angleTo(v)).sort((a, b) => a - b);
      const dark = ds[0] < 0.34 || ds[1] - ds[0] < 0.035;
      img.data.set(dark ? [38, 48, 42, 255] : [250, 250, 246, 255], (y * 512 + x) * 4);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeRoom(small: boolean): Model {
  const root = new THREE.Group();
  const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const satin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05 });
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.75 });
  const pieces: Piece[] = [];

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material = matte) => {
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    return o;
  };
  const put = (step: number, order: number, way: Way, o: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = ry;
    pieces.push({ o, step, order, way, y, x, ry });
    root.add(o);
    return o;
  };

  // ---- The empty plot: a floor on a slab, always there
  const base = new Soft().soft(11, 0.36, 8.6, 0.5, -0.46, 0.4, '#e7e9e4', 0.16);
  base.box(W, 0.1, D, 0, -0.1, 0, '#e7d3ab');
  for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) base.box(0.97, 0.02, 0.97, -3.5 + i, 0, -2.5 + k, (i + k) % 2 ? '#bf7c58' : '#cb8a65');
  root.add(mesh(base.join()));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#0b3a20', opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.47;
  floor.receiveShadow = true;
  root.add(floor);

  // ---- 1 Buildings
  const back = new Parts();
  const bz = -D / 2 - 0.09;
  back.box(W + 0.36, H, 0.18, 0, 0, bz, C.wall).box(W + 0.4, 0.9, 0.2, 0, 0, bz, C.green).box(W + 0.42, 0.05, 0.24, 0, 0.9, bz, C.trim).box(W + 0.46, 0.12, 0.3, 0, H, bz, C.trim);
  put(0, 0, 'grow', mesh(back.join()));

  const left = new Parts();
  const lx = -W / 2 - 0.09;
  // a wall with two window openings
  left.box(0.18, 1.2, D, lx, 0, 0, C.wall).box(0.18, H - 2.5, D, lx, 2.5, 0, C.wall);
  for (const [z, d] of [[-2.55, 0.9], [0, 1.0], [2.55, 0.9]]) left.box(0.18, 1.3, d, lx, 1.2, z, C.wall);
  left.box(0.2, 0.9, D + 0.02, lx, 0, 0, C.green).box(0.24, 0.05, D + 0.04, lx, 0.9, 0, C.trim).box(0.3, 0.12, D + 0.2, lx, H, 0, C.trim);
  put(0, 0.6, 'grow', mesh(left.join()));

  const windows = new Soft();
  for (const z of [-1.3, 1.3]) {
    windows.box(0.26, 0.08, 1.72, lx, 1.16, z, C.trim).box(0.22, 0.07, 1.6, lx, 2.46, z, C.dark);
    for (const s of [-0.8, 0, 0.8]) windows.box(0.2, 1.3, 0.07, lx, 1.2, z + s, C.dark);
    for (let b = -3; b <= 3; b++) if (b) windows.rod(0.018, 0.018, 1.3, lx, 1.2, z + b * 0.2, C.metal, 8);
    for (const s of [-1, 1]) windows.soft(0.05, 1.26, 0.74, lx - 0.36, 1.22, z + s * 1.08, C.green, 0.02, s * 1.0);
  }
  put(0, 1.4, 'drop', mesh(windows.join()));

  const ramp = new Parts();
  const wedge = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.7, 0), new THREE.Vector2(0, 0.12)]);
  ramp.add(new THREE.ExtrudeGeometry(wedge, { depth: 1.35, bevelEnabled: false }), '#cdbf9d', place(4, -0.1, 1.62));
  for (const z of [1.66, 2.92]) {
    for (const x of [4.15, 4.9, 5.6]) ramp.rod(0.03, 0.03, 0.78, x, -0.1, z, C.green, 10);
    ramp.add(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 12), C.green, place(4.88, 0.68, z, 0, 0, Math.PI / 2));
  }
  put(0, 2.2, 'slide', mesh(ramp.join()));

  const shelf = new Soft();
  shelf.box(0.06, 1.9, 0.42, -0.72, 0, 0, C.wood).box(0.06, 1.9, 0.42, 0.72, 0, 0, C.wood).box(1.44, 1.9, 0.04, 0, 0, -0.2, C.dark);
  for (let i = 0; i < 5; i++) shelf.box(1.44, 0.05, 0.42, 0, i * 0.46, 0, C.wood);
  const spine = [C.orange, C.green, C.amber, C.blue, C.pale, C.red, C.deep];
  for (let r = 0; r < 4; r++) for (let x = -0.62, i = r * 3; x < 0.56; i++) {
    const w = 0.055 + ((i * 7) % 4) * 0.014;
    if ((i + r) % 9 !== 7) shelf.soft(w, 0.27 + ((i * 5) % 4) * 0.025, 0.26, x + w / 2, 0.05 + r * 0.46, 0.02, spine[(i * 3 + r) % 7], 0.01);
    x += w + 0.008;
  }
  put(0, 2.8, 'drop', mesh(shelf.join()), 3.1, 0.02, -2.72);

  // ---- 2 Electrical
  const beam = new Parts().box(W, 0.1, 0.1, 0, H - 0.1, BEAM, C.green).rod(0.055, 0.055, H, W / 2 - 0.08, 0, BEAM, C.green, 16).rod(0.13, 0.13, 0.06, W / 2 - 0.08, 0, BEAM, C.green, 20);
  put(1, 0, 'grow', mesh(beam.join()));

  const fans: THREE.Object3D[] = [];
  for (const x of [-1.7, 1.7]) {
    const fan = new THREE.Group();
    const stem = new Parts().rod(0.025, 0.025, 0.42, 0, -0.42, 0, C.white, 10).rod(0.08, 0.05, 0.08, 0, -0.08, 0, C.white, 16);
    fan.add(mesh(stem.join(), satin));
    const rotor = new Soft().rod(0.15, 0.17, 0.12, 0, -0.52, 0, C.white, 24).rod(0.06, 0.1, 0.05, 0, -0.57, 0, C.amber, 20);
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3;
      rotor.add(rounded(0.86, 0.018, 0.19, 0.008), C.white, new THREE.Matrix4().makeRotationY(a).multiply(place(0.58, -0.46, 0, 0.16)));
    }
    const r = mesh(rotor.join(), satin);
    fan.add(r);
    fans.push(r);
    put(1, 0.9 + (x > 0 ? 0.5 : 0), 'drop', fan, x, H - 0.1, BEAM);
  }

  const tube = new THREE.Group();
  tube.add(mesh(new Soft().soft(1.7, 0.09, 0.09, 0, 0, 0, C.white, 0.02).join()));
  const lamp = new THREE.MeshStandardMaterial({ color: '#fffdf2', emissive: '#fff3cf', emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.5, 6, 12).rotateZ(Math.PI / 2), lamp);
  bulb.position.set(0, 0.03, 0.08);
  tube.add(bulb);
  put(1, 1.8, 'drop', tube, 2.75, 2.65, -2.93);

  const solar = new THREE.Group();
  const frame = new Parts();
  for (const x of [-0.6, 0.6]) frame.rod(0.03, 0.03, 0.5, x, 0, 0.32, C.metal, 8).rod(0.03, 0.03, 1.0, x, 0, -0.38, C.metal, 8);
  solar.add(mesh(frame.join(), metal));
  const panel = new Soft().soft(1.6, 0.06, 1.1, 0, 0, 0, C.metal, 0.02);
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) panel.box(0.235, 0.01, 0.235, -0.625 + i * 0.25, 0.057, -0.375 + k * 0.25, '#173a5c');
  const pm = mesh(panel.join(), satin);
  pm.position.set(0, 0.74, 0);
  pm.rotation.x = 0.6;
  solar.add(pm);
  put(1, 2.4, 'drop', solar, 5.1, -0.1, -1.5, 0.25);

  // ---- 3 Classroom
  const board = new THREE.Group();
  board.add(mesh(new Soft().soft(3.3, 1.62, 0.07, 0, 0, 0, C.wood, 0.03).soft(3.0, 0.05, 0.14, 0, -0.03, 0.08, C.wood, 0.015).soft(0.12, 0.03, 0.03, -0.6, 0.02, 0.11, C.white, 0.01).soft(0.2, 0.05, 0.08, 0.7, 0.02, 0.11, C.dark, 0.01).join()));
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.42), new THREE.MeshStandardMaterial({ map: chalkboard(), roughness: 0.9 }));
  slate.position.set(0, 0.81, 0.037);
  slate.receiveShadow = true;
  board.add(slate);
  put(2, 0, 'drop', board, -0.9, 1.12, -2.95);

  const desk = new Soft();
  desk.soft(1.7, 0.06, 0.5, 0, 0.72, 0, C.wood, 0.02).soft(1.6, 0.04, 0.4, 0, 0.5, 0, C.pale, 0.015).soft(1.7, 0.06, 0.34, 0, 0.42, 0.62, C.wood, 0.02);
  for (const x of [-0.74, 0.74]) desk.box(0.06, 0.72, 0.06, x, 0, -0.18, C.green).box(0.06, 0.72, 0.06, x, 0, 0.18, C.green).box(0.06, 0.42, 0.06, x, 0, 0.74, C.green).box(0.06, 0.06, 0.9, x, 0.1, 0.28, C.green);
  const deskGeo = desk.join();
  const rows: [number, number][] = [[-2.3, -0.55], [0, -0.55], [-2.3, 1.15], [0, 1.15]];
  rows.forEach(([x, z], i) => put(2, 0.6 + i * 0.35, 'drop', mesh(deskGeo), x, 0.02, z));
  rows.forEach(([x, z], i) => {
    const b = new Soft();
    b.soft(0.34, 0.05, 0.25, -0.4, 0, 0, spine[i], 0.012, 0.2).soft(0.32, 0.045, 0.24, -0.4, 0.05, 0, spine[i + 2], 0.012, -0.1);
    b.soft(0.19, 0.014, 0.25, 0.22, 0, 0.02, C.white, 0.004, 0.1).soft(0.19, 0.014, 0.25, 0.415, 0, 0, C.white, 0.004, 0.1).soft(0.012, 0.012, 0.17, 0.62, 0, 0, C.orange, 0.004, 0.5);
    put(2, 2.1 + i * 0.2, 'drop', mesh(b.join()), x, 0.8, z);
  });

  const table = new Soft().soft(1.6, 0.07, 0.75, 0, 0.8, 0, C.wood, 0.02).soft(1.44, 0.44, 0.04, 0, 0.36, 0.3, C.dark, 0.01);
  for (const x of [-0.7, 0.7]) for (const z of [-0.3, 0.3]) table.box(0.07, 0.8, 0.07, x, 0, z, C.dark);
  put(2, 1.9, 'drop', mesh(table.join()), 2.5, 0.02, -1.5);

  const globe = new THREE.Group();
  const stand = new Parts().rod(0.13, 0.1, 0.03, 0, 0, 0, C.dark, 24).rod(0.018, 0.018, 0.1, 0, 0.03, 0, C.amber, 8);
  stand.add(new THREE.TorusGeometry(0.19, 0.012, 8, 32, Math.PI * 1.1), C.amber, place(0, 0.29, 0, 0, 0, -Math.PI * 0.6));
  globe.add(mesh(stand.join(), satin));
  const ball = new THREE.SphereGeometry(0.165, 36, 24);
  const land = (v: THREE.Vector3, c: THREE.Color) => {
    const n = Math.sin(v.x * 21 + 1) * Math.sin(v.y * 17 + 2) + Math.sin(v.z * 19 + v.x * 11) * 0.8;
    c.set(n > 0.35 ? '#6fa04a' : '#3f86b5');
  };
  const gm = mesh(new Parts().add(ball, land).join(), satin);
  gm.position.y = 0.29;
  globe.add(gm);
  put(2, 3, 'drop', globe, 3.05, 0.89, -1.55);

  // ---- 4 Digital
  const pc = new THREE.Group();
  pc.add(mesh(new Soft().soft(0.72, 0.46, 0.04, 0, 0.16, 0, C.black, 0.02).soft(0.06, 0.18, 0.04, 0, 0.01, -0.04, C.metal, 0.01).soft(0.28, 0.02, 0.18, 0, 0, -0.03, C.metal, 0.01).soft(0.56, 0.02, 0.18, 0, 0, 0.3, C.white, 0.008).soft(0.07, 0.03, 0.11, 0.38, 0, 0.3, C.white, 0.012).join(), satin));
  const screen = document.createElement('canvas');
  screen.width = 256;
  screen.height = 160;
  const sg = screen.getContext('2d')!;
  const grd = sg.createLinearGradient(0, 0, 0, 160);
  grd.addColorStop(0, '#fdb91c');
  grd.addColorStop(1, '#ffeec4');
  sg.fillStyle = grd;
  sg.fillRect(0, 0, 256, 160);
  sg.fillStyle = '#fff8e2';
  sg.beginPath();
  sg.arc(128, 112, 38, 0, 7);
  sg.fill();
  sg.fillStyle = '#186537';
  sg.fillRect(0, 112, 256, 48);
  const sm = new THREE.CanvasTexture(screen);
  sm.colorSpace = THREE.SRGBColorSpace;
  const lit = new THREE.MeshBasicMaterial({ map: sm });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.4), lit);
  face.position.set(0, 0.39, 0.0215);
  pc.add(face);
  put(3, 0, 'drop', pc, 2.35, 0.89, -1.55, 0.12);

  const projector = new THREE.Group();
  projector.add(mesh(new Soft().rod(0.025, 0.025, 0.3, 0, -0.3, 0, C.metal, 8).soft(0.5, 0.16, 0.38, 0, -0.46, 0, C.white, 0.04).join(), satin));
  projector.add(mesh(new Parts().add(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20), C.black, place(0.1, -0.38, -0.2, Math.PI / 2)).join(), satin));
  put(3, 0.7, 'drop', projector, 0, H - 0.1, BEAM);

  const printer = new Soft().soft(0.62, 0.3, 0.46, 0, 0, 0, C.white, 0.05).soft(0.46, 0.03, 0.3, 0, 0.3, -0.04, C.black, 0.01).soft(0.36, 0.012, 0.3, 0, 0.09, 0.32, C.white, 0.004).soft(0.4, 0.04, 0.02, 0, 0.1, 0.225, C.black, 0.008);
  const cabinet = new Soft().soft(0.8, 0.66, 0.56, 0, 0, 0, C.green, 0.03).soft(0.36, 0.56, 0.02, -0.19, 0.05, 0.28, '#23804a', 0.01).soft(0.36, 0.56, 0.02, 0.19, 0.05, 0.28, '#23804a', 0.01);
  const print = new THREE.Group();
  print.add(mesh(cabinet.join()));
  const pr = mesh(printer.join(), satin);
  pr.position.y = 0.66;
  print.add(pr);
  put(3, 1.3, 'drop', print, 1.55, 0.02, -2.68);

  rows.forEach(([x, z], i) => {
    const tab = new THREE.Group();
    tab.add(mesh(new Soft().soft(0.36, 0.018, 0.26, 0, 0, 0, C.black, 0.008).join(), satin));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22).rotateX(-Math.PI / 2), lit);
    s.position.y = 0.0195;
    tab.add(s);
    put(3, 1.9 + i * 0.25, 'drop', tab, x + 0.0, 0.8, z - 0.05, -0.08);
  });

  // ---- 5 Sports
  const footballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 40, 28), new THREE.MeshStandardMaterial({ map: football(), roughness: 0.45 }));
  footballMesh.castShadow = true;
  put(4, 0, 'drop', footballMesh, 2.2, 0.28, 1.9);

  const stumps = new Soft().soft(0.62, 0.06, 0.2, 0, 0, 0, C.dark, 0.02);
  for (const x of [-0.17, 0, 0.17]) stumps.rod(0.03, 0.028, 0.95, x, 0.06, 0, C.pale, 12);
  stumps.soft(0.2, 0.03, 0.03, -0.09, 1.01, 0, C.orange, 0.01).soft(0.2, 0.03, 0.03, 0.09, 1.01, 0, C.orange, 0.01);
  put(4, 0.8, 'drop', mesh(stumps.join()), 3.1, 0.02, 0.75, -0.3);

  const bat = new Soft().soft(0.17, 0.72, 0.07, 0, 0, 0, '#ecd29b', 0.03).rod(0.026, 0.03, 0.34, 0, 0.7, 0, C.green, 12);
  const bm = mesh(bat.join());
  const batG = new THREE.Group();
  bm.rotation.z = 0.2;
  bm.rotation.x = -0.1;
  batG.add(bm);
  put(4, 1.2, 'drop', batG, 3.6, 0.03, 0.95, -0.3);
  const cb = mesh(new Parts().add(new THREE.SphereGeometry(0.075, 20, 16), C.red).join(), satin);
  put(4, 1.6, 'drop', cb, 2.75, 0.095, 1.35);

  // a carrom board on a low stool
  const carrom = new Soft().soft(1.2, 0.09, 1.2, 0, 0.42, 0, C.dark, 0.03).soft(1.04, 0.02, 1.04, 0, 0.497, 0, '#f0d6a2', 0.008).soft(0.6, 0.42, 0.6, 0, 0, 0, C.wood, 0.03);
  for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) carrom.rod(0.06, 0.06, 0.004, x, 0.516, z, C.black, 20);
  carrom.add(new THREE.TorusGeometry(0.17, 0.008, 6, 40), C.red, place(0, 0.518, 0, Math.PI / 2));
  for (let k = 0; k < 13; k++) {
    const r = k === 0 ? 0 : k < 7 ? 0.075 : 0.145;
    const a = (k * Math.PI) / 3 + (k > 6 ? 0.5 : 0);
    carrom.rod(0.034, 0.034, 0.02, Math.cos(a) * r, 0.517, Math.sin(a) * r, k === 0 ? C.red : k % 2 ? C.black : '#fff6de', 18);
  }
  carrom.rod(0.05, 0.05, 0.022, 0.06, 0.517, 0.36, C.amber, 22);
  put(4, 2, 'drop', mesh(carrom.join()), 1.9, -0.1, 3.75, 0.2);

  // ---- 6 Health and safety
  const aid = new Soft().soft(0.62, 0.5, 0.2, 0, 0, 0, C.white, 0.04).soft(0.3, 0.09, 0.02, 0, 0.205, 0.1, C.green, 0.01).soft(0.09, 0.3, 0.02, 0, 0.1, 0.1, C.green, 0.01);
  put(5, 0, 'drop', mesh(aid.join(), satin), 1.55, 1.75, -2.88);

  const filter = new Soft().soft(0.46, 0.7, 0.26, 0, 0, 0, C.white, 0.06).soft(0.34, 0.26, 0.02, 0, 0.36, 0.13, '#8fc3d8', 0.01).soft(0.3, 0.02, 0.18, 0, 0.02, 0.18, C.metal, 0.01).rod(0.022, 0.022, 0.05, 0, 0.18, 0.17, C.blue, 12);
  filter.rod(0.045, 0.055, 0.12, 0, 0.04, 0.2, '#dff0f5', 18);
  const fm = mesh(filter.join(), satin);
  const fg = new THREE.Group();
  fg.add(fm);
  put(5, 0.8, 'drop', fg, -3.86, 1.45, 0, Math.PI / 2);

  const chair = new Soft();
  chair.soft(0.56, 0.07, 0.54, 0, 0.5, 0, C.black, 0.03).soft(0.56, 0.56, 0.06, 0, 0.58, -0.28, C.black, 0.03, 0, -0.1);
  chair.soft(0.2, 0.025, 0.16, -0.14, 0.12, 0.56, C.black, 0.01).soft(0.2, 0.025, 0.16, 0.14, 0.12, 0.56, C.black, 0.01);
  const tubes = new Parts();
  for (const s of [-1, 1]) {
    const x = s * 0.34;
    chair.add(new THREE.TorusGeometry(0.34, 0.03, 10, 44), C.black, place(x, 0.37, -0.1, 0, Math.PI / 2));
    tubes.add(new THREE.TorusGeometry(0.28, 0.012, 8, 40), C.metal, place(x + s * 0.06, 0.37, -0.1, 0, Math.PI / 2));
    for (let k = 0; k < 6; k++) tubes.add(new THREE.CylinderGeometry(0.006, 0.006, 0.64, 6), C.metal, place(x, 0.37, -0.1, (k * Math.PI) / 6));
    chair.add(new THREE.TorusGeometry(0.09, 0.025, 10, 24), C.black, place(s * 0.26, 0.115, 0.4, 0, Math.PI / 2));
    chair.soft(0.07, 0.05, 0.42, x * 0.88, 0.76, 0.02, C.green, 0.02);
    tubes.rod(0.018, 0.018, 0.66, x * 0.88, 0.5, -0.3, C.metal, 10).rod(0.018, 0.018, 0.4, x * 0.8, 0.13, 0.42, C.metal, 10);
    tubes.add(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), C.metal, place(x * 0.88, 1.14, -0.38, Math.PI / 2));
  }
  const wheel = new THREE.Group();
  wheel.add(mesh(chair.join()), mesh(tubes.join(), metal));
  put(5, 1.5, 'slide', wheel, 4.95, -0.04, 3.55, 0.7);

  // ---- Light
  const key = new THREE.DirectionalLight('#fff0d2', 3.1);
  key.position.set(5.5, 10, 7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 6;
  const tubeLight = new THREE.PointLight('#fff0c8', 0, 9, 1.6);
  tubeLight.position.set(1.4, 2.5, -1.6);
  root.add(key, tubeLight, new THREE.HemisphereLight('#ffffff', '#d9c6a4', 0.3));

  let env: THREE.WebGLRenderTarget | undefined;
  const look = new THREE.Vector3();
  // Where the camera turns during each step: angle, height, what it looks at.
  const VIEWS = [
    [0.72, 0.52, 0, 0.9, 0], [0.6, 0.44, 0.5, 1.2, -0.3], [0.46, 0.5, -0.2, 0.95, -0.1], [0.4, 0.48, 0.6, 0.95, -0.4], [0.52, 0.56, 0.9, 0.7, 0.6], [0.68, 0.5, 0.4, 0.9, 0.2],
  ];

  return {
    root,
    start(gl, scene) {
      const pmrem = new THREE.PMREMGenerator(gl);
      env = pmrem.fromScene(new RoomEnvironment(), 0.04);
      pmrem.dispose();
      scene.environment = env.texture;
      scene.environmentIntensity = 0.42;
    },
    update(p, time, camera, aspect) {
      const at = p * 6;
      for (const k of pieces) {
        // Each step has a length of 1; its things arrive in the first two thirds of it.
        const t = clamp01((at - k.step - 0.04 - k.order * 0.11) / 0.3);
        const e = 1 - (1 - t) ** 3;
        k.o.visible = t > 0;
        if (k.way === 'drop') {
          k.o.position.y = k.y + (1 - e) * 1.5;
          k.o.scale.setScalar(mix(0.4, 1, e) + Math.sin(e * Math.PI) * 0.05);
          k.o.rotation.y = k.ry + (1 - e) * 0.5;
        } else if (k.way === 'grow') k.o.scale.y = Math.max(0.001, e);
        else {
          k.o.position.x = k.x + (1 - e) * 2.2;
          k.o.scale.setScalar(mix(0.6, 1, e));
        }
      }
      footballMesh.rotation.set(1.1 * at, 0.4, 0.5 * at);
      const on = smooth(1.35, 1.7, at);
      lamp.emissiveIntensity = on * 1.6;
      tubeLight.intensity = on * 7;
      fans.forEach((f, i) => (f.rotation.y = at * 9 + time * 5 * on + i));

      const v = Math.min(5, Math.max(0, at - 0.45));
      const i = Math.min(4, Math.floor(v));
      const f = smooth(0.25, 1, v - i);
      const [turn, height, lx0, ly, lz] = VIEWS[i].map((n, k) => mix(n, VIEWS[i + 1][k], f));
      const tall = smooth(1.1, 0.6, aspect);
      look.set(lx0 * 0.6 + 0.4, ly - 0.25, lz * 0.6 + 0.45);
      camera.fov = 26;
      // Far enough for the whole plot, on wide and on tall screens.
      const dist = Math.max(26, mix(29, 25.5, tall) / Math.max(0.5, aspect));
      const rise = height + tall * 0.2;
      camera.position.set(look.x + Math.sin(turn) * Math.cos(rise) * dist, look.y + Math.sin(rise) * dist, look.z + Math.cos(turn) * Math.cos(rise) * dist);
      camera.near = 1;
      camera.far = 80;
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    },
    dispose() {
      env?.dispose();
      free(root);
    },
  };
}
