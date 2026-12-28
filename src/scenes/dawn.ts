import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { free, mix, seeded, smooth } from './geo';
import { Lotuses, pads, type Flower } from './lotus';
import type { Model } from './View';
import { Flag, SCHOOL, ghat, ground, palms, school, trees } from './village';

const SKY = {
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }`,
  fragmentShader: `
    varying vec3 vDir; uniform vec3 uSun, uTop, uMid, uLow, uDisc; uniform float uSize, uGlow;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ return n(p)*.5 + n(p*2.1+3.)*.28 + n(p*4.3+7.)*.15 + n(p*8.7)*.07; }
    void main(){
      vec3 d = normalize(vDir); float e = max(d.y, 0.);
      vec3 c = mix(uLow, uMid, smoothstep(0., .2, e)); c = mix(c, uTop, smoothstep(.16, .62, e));
      float a = acos(clamp(dot(d, normalize(uSun)), -1., 1.));
      c += uDisc * uGlow * (.55 * exp(-a * 5.) + .35 * exp(-a * 14.));
      vec2 q = d.xz / (d.y + .22); float cl = smoothstep(.52, .82, fbm(q * vec2(.9, 2.6) + 4.)) * smoothstep(.03, .2, e);
      c = mix(c, mix(uLow, vec3(1.), .55), cl * .42);
      c = mix(c, uDisc * 1.3, smoothstep(uSize, uSize * .965, a));
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

const WATER = {
  name: 'Pond',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uTime: { value: 0 }, uDeep: { value: new THREE.Color('#164a35') }, uHaze: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uLight: { value: new THREE.Color() },
  },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vW;
    void main(){ vUv4 = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec3 uDeep, uHaze, uSun, uLight; varying vec4 vUv4; varying vec3 vW;
    vec2 slope(vec2 p){
      vec2 g = vec2(0.); float a = 1., f = 1.1, t = uTime;
      for (int i = 0; i < 6; i++) { float r = float(i) * 2.13 + .4; vec2 d = vec2(cos(r), sin(r)); g += d * a * cos(dot(p, d) * f + t * (.7 + .25 * float(i))); a *= .72; f *= 1.78; }
      return g;
    }
    void main(){
      float dist = length(cameraPosition - vW);
      vec2 g = slope(vW.xz) * .02;
      vec3 nrm = normalize(vec3(-g.x, 1., -g.y)); vec3 v = normalize(cameraPosition - vW);
      vec2 uv = vUv4.xy / vUv4.w; uv += g * vec2(.55, 1.5) * (1. / (1. + dist * .05));
      vec3 r = texture2D(tDiffuse, clamp(uv, .002, .998)).rgb;
      float f = mix(.3, 1., pow(1. - max(dot(nrm, v), 0.), 2.2));
      vec3 c = mix(uDeep, r, f);
      float s = pow(max(dot(reflect(-v, nrm), normalize(uSun)), 0.), 420.); c += uLight * s * 1.1;
      c = mix(c, uHaze, smoothstep(34., 130., dist) * .6);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Colours of the sky: first light, sunrise, early light, morning. */
const HOURS = [
  { top: '#e9a24a', mid: '#fbb84a', low: '#ffd98c', disc: '#fff3cf', sun: '#ffb45a', fill: '#ffd9a0', ground: '#8a6a3a' },
  { top: '#f6bd5c', mid: '#ffcb62', low: '#ffe7ae', disc: '#fff6d8', sun: '#ffd08a', fill: '#ffe6ba', ground: '#8d7a45' },
  { top: '#f7d59a', mid: '#ffe3ae', low: '#fff2d0', disc: '#fffaf0', sun: '#ffe0ae', fill: '#fff0d4', ground: '#93895a' },
  { top: '#79bfe8', mid: '#c3e2ec', low: '#fdf2d6', disc: '#fffbe9', sun: '#fff1d2', fill: '#e6f1f2', ground: '#8f9a5a' },
].map((h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, new THREE.Color(v)])) as Record<'top' | 'mid' | 'low' | 'disc' | 'sun' | 'fill' | 'ground', THREE.Color>);

/** Camera path. The second half flies over the lotus and across the pond. */
const SHOTS = [
  { at: 0, pos: [0, 1.3, 8.6], look: [0, 2.12, 0] },
  { at: 0.42, pos: [0, 1.5, 6.6], look: [0, 1.92, 0] },
  { at: 0.72, pos: [4.5, 4.2, -5], look: [11, 3.4, -40] },
  { at: 1, pos: [12.4, 3.1, -18], look: [SCHOOL.x, 6.4, SCHOOL.z] },
];

export function makeDawn(small: boolean): Model {
  const root = new THREE.Group();
  const rnd = seeded(11);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(180, 48, 32),
    new THREE.ShaderMaterial({
      ...SKY, side: THREE.BackSide, depthWrite: false,
      uniforms: { uSun: { value: new THREE.Vector3() }, uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uDisc: { value: new THREE.Color() }, uSize: { value: 0.15 }, uGlow: { value: 0.3 } },
    }),
  );
  sky.renderOrder = -1;

  const flowers: Flower[] = [
    { x: 0, z: 0, s: 1, turn: 0.26, from: 0.34, to: 1 },
    { x: -3.6, z: -1.6, s: 0.72, turn: 1, from: 0.2, to: 0.95 },
    { x: 3.7, z: -3.2, s: 0.74, turn: 2, from: 0.45, to: 1 },
    { x: -2.6, z: -8, s: 0.75, turn: 0.4, from: 0.1, to: 0.9 },
    { x: 7.4, z: -9.5, s: 0.85, turn: 1.4, from: 0.3, to: 1 },
    { x: -8.5, z: -9.5, s: 0.9, turn: 0.9, from: 0.3, to: 0.9 },
    { x: 8.6, z: -23.5, s: 0.95, turn: 0.1, from: 0.2, to: 1 },
    { x: 17.2, z: -24.6, s: 0.9, turn: 0.7, from: 0.2, to: 0.95 },
    { x: 12.2, z: -28, s: 0.8, turn: 1.7, from: 0.2, to: 0.8 },
  ];
  const lotuses = new Lotuses(flowers);

  const leaves = [{ x: 1.0, z: 0.85, s: 0.85, turn: 0.5 }, { x: -1.35, z: 0.3, s: 0.95, turn: 3.6 }, { x: 0.5, z: -1.4, s: 0.8, turn: 1.7 }];
  for (const f of flowers.slice(1)) leaves.push({ x: f.x + 0.5, z: f.z + 0.4, s: 0.9 * f.s + 0.2, turn: rnd() * 6 }, { x: f.x - 0.9, z: f.z - 0.2, s: 0.8 * f.s + 0.1, turn: rnd() * 6 });
  for (let tries = 0; tries < 2500 && leaves.length < 120; tries++) {
    const l = { x: -16 + rnd() * 42, z: -29 + rnd() * 32, s: 0.4 + rnd() * 0.65, turn: rnd() * 6 };
    const lane = Math.abs(l.x) < 0.9 || Math.abs(l.x - 13) < 1.2; // leave some open water for the light
    if (!lane && leaves.every((o) => Math.hypot(o.x - l.x, o.z - l.z) > (o.s + l.s) * 1.02)) leaves.push(l);
  }

  const water = new Reflector(new THREE.PlaneGeometry(260, 200), {
    shader: WATER, textureWidth: small ? 384 : 1024, textureHeight: small ? 384 : 768, clipBias: 0.002, multisample: small ? 0 : 4,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.z = -40;
  const wet = (water.material as THREE.ShaderMaterial).uniforms;

  const flag = new Flag();
  root.add(sky, water, ground(), school(), ghat(), trees(), palms(), flag.group, lotuses.group, pads(leaves));

  const fill = new THREE.HemisphereLight('#fff', '#777', 1);
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  const front = new THREE.DirectionalLight('#fff4de', 1);
  front.position.set(-3, 5, 8);
  root.add(fill, sun, sun.target, front);

  const fog = new THREE.Fog('#fff', 34, 135);
  const u = sky.material.uniforms;
  const sunDir = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const a = new THREE.Vector3();

  return {
    root,
    start(_, scene) {
      scene.fog = fog;
    },
    update(p, time, camera, aspect) {
      // hour of the day
      const h = smooth(0, 0.45, p) + smooth(0.45, 0.68, p) + smooth(0.68, 0.95, p);
      const i = Math.min(HOURS.length - 2, Math.floor(h));
      const f = h - i;
      const col = (k: keyof (typeof HOURS)[number], out: THREE.Color) => out.copy(HOURS[i][k]).lerp(HOURS[i + 1][k], f);
      col('top', u.uTop.value);
      col('mid', u.uMid.value);
      col('low', u.uLow.value);
      col('disc', u.uDisc.value);
      col('sun', sun.color);
      col('fill', fill.color);
      col('ground', fill.groundColor);
      fog.color.copy(u.uLow.value);
      wet.uHaze.value.copy(u.uLow.value);
      wet.uLight.value.copy(u.uDisc.value);

      // the sun, straight behind the big lotus, then up and to the left
      const up = mix(mix(0.03, 0.15, smooth(0, 0.42, p)), 0.95, smooth(0.45, 1, p));
      const side = mix(0, -0.75, smooth(0.45, 1, p));
      sunDir.set(Math.sin(side) * Math.cos(up), Math.sin(up), -Math.cos(side) * Math.cos(up));
      u.uSun.value.copy(sunDir);
      u.uSize.value = mix(0.125, 0.07, smooth(0.45, 0.8, p));
      u.uGlow.value = mix(0.3, 0.16, smooth(0.4, 0.9, p));
      wet.uSun.value.copy(sunDir);

      // The light that throws shadows moves round to the front, so the school is seen in morning light.
      const far = smooth(0.45, 0.72, p);
      a.set(sunDir.x * 14, 6.5 + sunDir.y * 8, sunDir.z * 14).lerp(new THREE.Vector3(-13, 14, 13), far);
      sun.target.position.set(mix(0, SCHOOL.x, far), 0, mix(-1, -41, far));
      sun.position.copy(sun.target.position).add(a);
      sun.intensity = mix(2.6, 3.1, far);
      const s = mix(5, 21, far);
      const cam = sun.shadow.camera;
      cam.left = cam.bottom = -s;
      cam.right = cam.top = s;
      cam.near = 0.5;
      cam.far = 60;
      cam.updateProjectionMatrix();
      fill.intensity = mix(2.3, 1.7, far);
      front.intensity = mix(2.0, 0.6, far);
      lotuses.light.value = mix(0.34, 0.2, far);

      lotuses.open(smooth(0, 0.4, p));
      flag.wave(time);
      wet.uTime.value = time;

      // camera
      let k = 0;
      while (k < SHOTS.length - 2 && p > SHOTS[k + 1].at) k++;
      const t = smooth(SHOTS[k].at, SHOTS[k + 1].at, p);
      pos.fromArray(SHOTS[k].pos).lerp(a.fromArray(SHOTS[k + 1].pos), t);
      look.fromArray(SHOTS[k].look).lerp(a.fromArray(SHOTS[k + 1].look), t);
      // Tall screens stand further back and look higher, which leaves the top for the words.
      const tall = smooth(1.25, 0.5, aspect);
      const back = 1 + tall * mix(0.5, 0.62, smooth(0.5, 1, p));
      pos.sub(look).multiplyScalar(back).add(look);
      pos.y = Math.max(0.75, pos.y);
      look.y += tall * mix(0.75, 2.2, smooth(0.5, 1, p));
      pos.x += Math.sin(time * 0.25) * 0.03;
      camera.position.copy(pos);
      camera.near = 0.1;
      camera.far = 260;
      camera.fov = mix(36, 44, tall);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    },
    dispose() {
      water.dispose();
      free(root);
    },
  };
}
