'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';

/** Scroll position of a scene, 0 to 1, and a way to ask for a new frame. */
export type Drive = { p: number; wake: () => void };

export type Model = {
  root: THREE.Object3D;
  /** Called once, when the renderer exists. */
  start(gl: THREE.WebGLRenderer, scene: THREE.Scene): void;
  update(p: number, time: number, camera: THREE.PerspectiveCamera, aspect: number): void;
  dispose(): void;
};

type Props = { make: (small: boolean) => Model; drive: RefObject<Drive>; onReady: () => void; clear?: boolean };

export function View({ make, drive, onReady, clear = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Phones with less power draw only while the page moves; others also show the water moving.
  const [small] = useState(() => navigator.hardwareConcurrency <= 4 || (navigator as { deviceMemory?: number }).deviceMemory! <= 4);
  const [calm, setCalm] = useState(small);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows="percentage"
        frameloop={!visible ? 'never' : calm ? 'demand' : 'always'}
        dpr={small ? [1, 1.25] : [1, 1.75]}
        gl={{ antialias: true, alpha: clear, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
        style={{ pointerEvents: 'none' }}
      >
        <Play make={make} drive={drive} onReady={onReady} small={small} onSlow={() => setCalm(true)} />
      </Canvas>
    </div>
  );
}

function Play({ make, drive, onReady, small, onSlow }: Props & { small: boolean; onSlow: () => void }) {
  const { gl, scene, invalidate, setDpr } = useThree();
  const model = useMemo(() => make(small), [make, small]);
  const seen = useRef({ frames: 0, slow: 0, time: 0 });

  useEffect(() => {
    model.start(gl, scene);
    drive.current.wake = () => invalidate();
    invalidate();
    return () => {
      drive.current.wake = () => {};
      model.dispose();
    };
  }, [model, gl, scene, invalidate, drive]);

  useFrame((state, delta) => {
    const s = seen.current;
    s.time += Math.min(delta, 0.05);
    model.update(drive.current.p, s.time, state.camera as THREE.PerspectiveCamera, state.size.width / state.size.height);
    s.frames++;
    if (s.frames < 3) invalidate();
    if (s.frames === 3) onReady();
    // Too slow for this device: fewer pixels, and still water.
    if (s.frames > 20 && s.frames < 140 && delta > 0.034 && delta < 0.4 && ++s.slow === 45) {
      setDpr(1);
      onSlow();
    }
  });

  return <primitive object={model.root} />;
}
