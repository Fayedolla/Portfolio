import React, { useEffect, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useScrollGesture } from './use-scroll-gesture';

type HeroPortrait3DProps = {
  restSrc?: string;
  waveBaseSrc?: string;
  waveArmSrc?: string;
  alt?: string;
  caption?: string;
};

/**
 * Editable portrait animation config.
 * Tweak angles, pivot, timing, scroll thresholds or messages here.
 */
export const PORTRAIT_3D_RIG = {
  cursor: {
    spring: { stiffness: 150, damping: 18, mass: 0.55 },
    maxRotateY: 20,
    maxRotateX: 14,
    maxShiftX: 16,
    maxShiftY: 10,
  },
  arm: {
    // Whole arm (hand + forearm, one piece) swings from the elbow below the frame
    pivot: '8% 100%',
    // Pose while the arm is coming up / going down
    loweredRotate: -4,
    loweredY: 70,
    // Keep the hand turned inward so the enlarged portrait frame does not crop its left edge.
    // The smaller back-and-forth motion still reads as a wave without pushing the fingers out of frame.
    waveAngles: [10, 16, 10, 16, 10, 14, 10],
    waveDurationSec: 1.4,
  },
  timing: {
    // Raise -> wave -> lower: total time the arm stays up
    gestureHoldMs: 2200,
    poseFadeSec: 0.22,
  },
  scrollZones: {
    helloStart: 0.16,
    byeStart: 0.58,
    belowStart: 0.96,
  },
  messages: {
    hello: "Hi, I'm Ahmed Fayed",
    bye: 'Bye bye!',
    welcomeAgain: 'Welcome again!',
    byeAgain: 'Bye again!',
  },
} as const;

export function HeroPortrait3D({
  restSrc = './assets/ahmed-portrait-cutout.png',
  waveBaseSrc = './assets/ahmed-wave-base.png',
  waveArmSrc = './assets/ahmed-wave-arm.png',
  alt = 'Illustrated portrait of Ahmed Mohamed Fayed',
  caption = 'Ahmed Fayed · Backend & AI',
}: HeroPortrait3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { gesture, cycle } = useScrollGesture(containerRef, {
    ...PORTRAIT_3D_RIG.scrollZones,
    holdMs: PORTRAIT_3D_RIG.timing.gestureHoldMs,
  });

  // Cursor tracking: the whole portrait tilts in 3D inside the stationary frame
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, PORTRAIT_3D_RIG.cursor.spring);
  const smoothY = useSpring(rawY, PORTRAIT_3D_RIG.cursor.spring);
  const { maxRotateX, maxRotateY, maxShiftX, maxShiftY } = PORTRAIT_3D_RIG.cursor;
  const rotateY = useTransform(smoothX, [-1, 1], [-maxRotateY, maxRotateY]);
  const rotateX = useTransform(smoothY, [-1, 1], [maxRotateX, -maxRotateX]);
  const subjectX = useTransform(smoothX, [-1, 1], [-maxShiftX, maxShiftX]);
  const subjectY = useTransform(smoothY, [-1, 1], [-maxShiftY, maxShiftY]);
  const shadowX = useTransform(smoothX, [-1, 1], [18, -18]);
  const shadowY = useTransform(smoothY, [-1, 1], [12, -8]);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const radiusX = Math.max(window.innerWidth * 0.5, rect.width * 1.35);
      const radiusY = Math.max(window.innerHeight * 0.5, rect.height * 1.35);
      rawX.set(Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / radiusX)));
      rawY.set(Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / radiusY)));
    };
    const resetPose = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', resetPose);
    window.addEventListener('blur', resetPose);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', resetPose);
      window.removeEventListener('blur', resetPose);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  const isWaving = !prefersReducedMotion && gesture !== 'idle';
  const { arm, timing } = PORTRAIT_3D_RIG;
  const bubbleText =
    gesture === 'hello'
      ? PORTRAIT_3D_RIG.messages.hello
      : gesture === 'bye'
        ? PORTRAIT_3D_RIG.messages.bye
        : gesture === 'welcome-again'
          ? PORTRAIT_3D_RIG.messages.welcomeAgain
          : gesture === 'bye-again'
            ? PORTRAIT_3D_RIG.messages.byeAgain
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
          <svg
            className="hero-portrait-sparkles"
            viewBox="0 0 400 400"
            fill="none"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M96 76 C96 86 91 91 81 91 C91 91 96 96 96 106 C96 96 101 91 111 91 C101 91 96 86 96 76 Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="80" cy="116" r="1.8" fill="currentColor" />
            <path d="M306 132 V146 M299 139 H313" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M326 218 V232 M319 225 H333" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>

          <div className="hero-portrait-subject-stage">
            {!prefersReducedMotion && (
              <motion.div className="hero-portrait-shadow" aria-hidden="true" style={{ x: shadowX, y: shadowY }} />
            )}

            <motion.div
              className="hero-portrait-rig"
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: subjectX, y: subjectY, rotateX, rotateY, scale: 1.07 }
              }
            >
              {/* Resting pose (arms down). Fully hidden while waving so no old shoulder shows */}
              <motion.img
                src={restSrc}
                alt={alt}
                className="hero-portrait-img hero-portrait-layer"
                draggable={false}
                loading="eager"
                decoding="async"
                initial={false}
                animate={{ opacity: isWaving ? 0 : 1 }}
                transition={{ duration: timing.poseFadeSec, ease: 'easeOut' }}
              />

              {/* Waving pose: body from the waving drawing + the whole arm as one piece */}
              <motion.div
                className="hero-portrait-layer hero-portrait-wave-group"
                aria-hidden="true"
                initial={false}
                animate={{ opacity: isWaving ? 1 : 0 }}
                transition={{ duration: timing.poseFadeSec, ease: 'easeOut' }}
              >
                <img
                  src={waveBaseSrc}
                  alt=""
                  className="hero-portrait-img hero-portrait-layer"
                  draggable={false}
                  loading="eager"
                  decoding="async"
                />
                {/* Raise / lower the arm */}
                <motion.div
                  className="hero-portrait-layer"
                  style={{ transformOrigin: arm.pivot }}
                  initial={false}
                  animate={
                    isWaving
                      ? { rotate: 0, y: 0 }
                      : { rotate: arm.loweredRotate, y: arm.loweredY }
                  }
                  transition={{ type: 'spring', stiffness: 190, damping: 18 }}
                >
                  {/* Wave the whole arm from the elbow */}
                  <motion.img
                    key={`arm-${cycle}`}
                    src={waveArmSrc}
                    alt=""
                    className="hero-portrait-img hero-portrait-layer hero-portrait-wave-arm"
                    style={{ transformOrigin: arm.pivot }}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    animate={isWaving ? { rotate: [...arm.waveAngles] } : { rotate: 0 }}
                    transition={{ duration: arm.waveDurationSec, delay: 0.2, ease: 'easeInOut' }}
                  />
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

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
