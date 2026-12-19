import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, useAnimations, useGLTF } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { useScrollGesture, type ScrollGesture } from './use-scroll-gesture';

/**
 * Editable config for the rigged 3D avatar (.glb).
 * Works out of the box with Mixamo-rigged characters.
 */
export const AVATAR_3D_CONFIG = {
  modelUrl: './models/ahmed.glb',
  // Animation clip names inside the .glb (case-insensitive "contains" match)
  clips: {
    idle: 'idle',
    wave: 'wave',
  },
  // Bone names used for cursor look-at (Mixamo defaults)
  bones: {
    head: 'mixamorigHead',
    neck: 'mixamorigNeck',
    spine: 'mixamorigSpine2',
  },
  // Max look rotation in radians, split across head / neck / spine
  look: { yaw: 0.7, pitch: 0.35, headShare: 0.55, neckShare: 0.3, spineShare: 0.15, smoothing: 6 },
  camera: { position: [0, 1.45, 2.4] as [number, number, number], fov: 30, target: [0, 1.35, 0] as [number, number, number] },
  model: { scale: 1, position: [0, 0, 0] as [number, number, number] },
  crossFadeSec: 0.35,
  messages: {
    hello: "Hi, I'm Ahmed Fayed",
    bye: 'Bye bye!',
    welcomeAgain: 'Welcome again!',
    byeAgain: 'Bye again!',
  },
};

const pointer = { x: 0, y: 0 };

function findClip(names: string[], wanted: string) {
  const w = wanted.toLowerCase();
  return names.find((n) => n.toLowerCase().includes(w));
}

function AvatarModel({ gesture, cycle }: { gesture: ScrollGesture; cycle: number }) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(AVATAR_3D_CONFIG.modelUrl);
  const { actions, names } = useAnimations(animations, group);

  const bones = useMemo(() => {
    const get = (n: string) => scene.getObjectByName(n) as THREE.Bone | undefined;
    return {
      head: get(AVATAR_3D_CONFIG.bones.head),
      neck: get(AVATAR_3D_CONFIG.bones.neck),
      spine: get(AVATAR_3D_CONFIG.bones.spine),
    };
  }, [scene]);

  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.frustumCulled = false;
      }
    });
  }, [scene]);

  const idleName = findClip(names, AVATAR_3D_CONFIG.clips.idle);
  const waveName = findClip(names, AVATAR_3D_CONFIG.clips.wave) ?? (names.length === 1 ? names[0] : undefined);

  // Idle loop
  useEffect(() => {
    const idle = idleName ? actions[idleName] : undefined;
    idle?.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(AVATAR_3D_CONFIG.crossFadeSec).play();
    return () => {
      idle?.fadeOut(AVATAR_3D_CONFIG.crossFadeSec);
    };
  }, [actions, idleName]);

  // Wave on each scroll gesture, then blend back to idle
  useEffect(() => {
    if (gesture === 'idle' || !waveName) return;
    const wave = actions[waveName];
    const idle = idleName ? actions[idleName] : undefined;
    if (!wave) return;
    wave.reset().setLoop(THREE.LoopOnce, 1);
    wave.clampWhenFinished = false;
    if (idle) wave.crossFadeFrom(idle, AVATAR_3D_CONFIG.crossFadeSec, true);
    wave.play();
    const mixer = wave.getMixer();
    const onDone = (e: { action: THREE.AnimationAction }) => {
      if (e.action !== wave) return;
      if (idle) idle.reset().play().crossFadeFrom(wave, AVATAR_3D_CONFIG.crossFadeSec, true);
    };
    mixer.addEventListener('finished', onDone);
    return () => mixer.removeEventListener('finished', onDone);
  }, [cycle, gesture, actions, waveName, idleName]);

  // Cursor look-at applied on top of the animation (after mixer update)
  const look = useRef({ x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-AVATAR_3D_CONFIG.look.smoothing * dt);
    look.current.x += (pointer.x - look.current.x) * k;
    look.current.y += (pointer.y - look.current.y) * k;
    const { yaw, pitch, headShare, neckShare, spineShare } = AVATAR_3D_CONFIG.look;
    const yawR = look.current.x * yaw;
    const pitchR = look.current.y * pitch;
    const apply = (b: THREE.Bone | undefined, share: number) => {
      if (!b) return;
      b.rotation.y += yawR * share;
      b.rotation.x += pitchR * share;
    };
    apply(bones.spine, spineShare);
    apply(bones.neck, neckShare);
    apply(bones.head, headShare);
    // No bones found (unrigged model): rotate the whole model instead
    if (!bones.head && group.current) {
      group.current.rotation.y = yawR * 0.6;
      group.current.rotation.x = pitchR * 0.3;
    }
  }, 1);

  return (
    <group ref={group} position={AVATAR_3D_CONFIG.model.position} scale={AVATAR_3D_CONFIG.model.scale}>
      <primitive object={scene} />
    </group>
  );
}

export default function Avatar3D({ caption = 'Ahmed Fayed · Backend & AI' }: { caption?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { gesture, cycle } = useScrollGesture(containerRef);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.35;
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.5)));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.5)));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const bubbleText =
    gesture === 'hello'
      ? AVATAR_3D_CONFIG.messages.hello
      : gesture === 'bye'
        ? AVATAR_3D_CONFIG.messages.bye
        : gesture === 'welcome-again'
          ? AVATAR_3D_CONFIG.messages.welcomeAgain
          : gesture === 'bye-again'
            ? AVATAR_3D_CONFIG.messages.byeAgain
            : '';

  return (
    <div ref={containerRef} className="hero-portrait-stage">
      <div className="hero-portrait-card">
        <div className="hero-portrait-backplate" aria-hidden="true" />

        <AnimatePresence mode="wait">
          {gesture !== 'idle' && (
            <motion.div
              key={`${gesture}-${cycle}`}
              className={`hero-portrait-bubble hero-portrait-bubble--${gesture}`}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.78, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.84, y: -6 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            >
              <span className="hero-portrait-bubble-text">{bubbleText}</span>
              <span className="hero-portrait-bubble-tail" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="hero-portrait-frame">
          <Canvas
            className="hero-avatar-canvas"
            shadows
            dpr={[1, 2]}
            camera={{ position: AVATAR_3D_CONFIG.camera.position, fov: AVATAR_3D_CONFIG.camera.fov }}
            onCreated={({ camera }) => camera.lookAt(...AVATAR_3D_CONFIG.camera.target)}
          >
            <hemisphereLight args={['#fffdf9', '#c9c4bd', 0.9]} />
            <directionalLight position={[2, 4, 3]} intensity={1.6} castShadow />
            <directionalLight position={[-3, 2, -2]} intensity={0.5} />
            <Suspense fallback={null}>
              <AvatarModel gesture={gesture} cycle={cycle} />
            </Suspense>
            <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={4} blur={2.4} far={2} />
          </Canvas>

          <span className="hero-portrait-corner hero-portrait-corner-tl" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-tr" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-bl" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-br" aria-hidden="true" />
        </div>

        <div className="hero-portrait-caption">
          <span className="status-dot" aria-hidden="true" />
          <span>{caption}</span>
        </div>
      </div>
    </div>
  );
}
