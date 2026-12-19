import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

type HeroPortrait3DProps = {
  restSrc?: string;
  waveBodySrc?: string;
  waveHandSrc?: string;
  alt?: string;
  caption?: string;
};

type GesturePhase = 'idle' | 'hello' | 'bye';

const SPRING_CONFIG = { stiffness: 150, damping: 18, mass: 0.55 };

export function HeroPortrait3D({
  restSrc = './assets/ahmed-portrait-cutout.png',
  waveBodySrc = './assets/ahmed-wave-body.png',
  waveHandSrc = './assets/ahmed-wave-hand.png',
  alt = 'Illustrated portrait of Ahmed Mohamed Fayed',
  caption = 'Ahmed Fayed · Backend & AI',
}: HeroPortrait3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<GesturePhase>('idle');

  // Normalized cursor offset relative to portrait center: [-1, 1]
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, SPRING_CONFIG);
  const smoothY = useSpring(rawY, SPRING_CONFIG);

  // ONLY the subject (portrait cutout) turns and moves in 3D inside the still background
  const rotateY = useTransform(smoothX, [-1, 1], [-20, 20]);
  const rotateX = useTransform(smoothY, [-1, 1], [14, -14]);
  const subjectX = useTransform(smoothX, [-1, 1], [-16, 16]);
  const subjectY = useTransform(smoothY, [-1, 1], [-10, 10]);

  // Separate ambient shadow behind the cutout (avoids Chromium filter blur on 3D-transformed img)
  const shadowX = useTransform(smoothX, [-1, 1], [18, -18]);
  const shadowY = useTransform(smoothY, [-1, 1], [12, -8]);

  // Scroll-driven greeting ("Hi, I'm Ahmed Fayed") when entering and farewell ("Bye bye!") when leaving
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (progress < 0.14) {
      setPhase((prev) => (prev === 'idle' ? prev : 'idle'));
    } else if (progress < 0.62) {
      setPhase((prev) => (prev === 'hello' ? prev : 'hello'));
    } else if (progress <= 0.98) {
      setPhase((prev) => (prev === 'bye' ? prev : 'bye'));
    } else {
      setPhase((prev) => (prev === 'idle' ? prev : 'idle'));
    }
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const radiusX = Math.max(window.innerWidth * 0.5, rect.width * 1.35);
      const radiusY = Math.max(window.innerHeight * 0.5, rect.height * 1.35);

      const nx = Math.max(-1, Math.min(1, (event.clientX - centerX) / radiusX));
      const ny = Math.max(-1, Math.min(1, (event.clientY - centerY) / radiusY));

      rawX.set(nx);
      rawY.set(ny);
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

  const isWaving = !prefersReducedMotion && (phase === 'hello' || phase === 'bye');
  const bubbleText =
    phase === 'hello'
      ? "Hi, I'm Ahmed Fayed"
      : phase === 'bye'
        ? 'Bye bye!'
        : '';

  return (
    <div ref={containerRef} className="hero-portrait-stage">
      {/* Stationary outer card & background frame */}
      <div className="hero-portrait-card">
        <div className="hero-portrait-backplate" aria-hidden="true" />

        {/* Speech bubble next to Ahmed */}
        <AnimatePresence mode="wait">
          {phase !== 'idle' && (
            <motion.div
              key={phase}
              className={`hero-portrait-bubble hero-portrait-bubble--${phase}`}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.78, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.82, y: -6 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            >
              <span className="hero-portrait-bubble-text">{bubbleText}</span>
              <span className="hero-portrait-bubble-tail" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="hero-portrait-frame">
          {/* Stationary background sparkles matching the illustration style */}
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
            <path
              d="M306 132 V146 M299 139 H313"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M326 218 V232 M319 225 H333"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          {/* 3D perspective stage strictly for the moving cutout portrait */}
          <div className="hero-portrait-subject-stage">
            {!prefersReducedMotion && (
              <motion.div
                className="hero-portrait-shadow"
                aria-hidden="true"
                style={{ x: shadowX, y: shadowY }}
              />
            )}

            <motion.div
              className="hero-portrait-rig"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      x: subjectX,
                      y: subjectY,
                      rotateX,
                      rotateY,
                      scale: 1.07,
                    }
              }
            >
              {/* Resting arms-down pose */}
              <motion.img
                src={restSrc}
                alt={alt}
                className="hero-portrait-img hero-portrait-layer"
                draggable={false}
                loading="eager"
                decoding="async"
                animate={{ opacity: isWaving ? 0 : 1 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              />

              {/* Waving pose: real illustrated hand pivoting behind the sleeve cuff */}
              <motion.div
                className="hero-portrait-wave-group"
                aria-hidden={!isWaving}
                initial={false}
                animate={{ opacity: isWaving ? 1 : 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <motion.img
                  key={phase}
                  src={waveHandSrc}
                  alt=""
                  className="hero-portrait-img hero-portrait-layer hero-portrait-wave-hand"
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  animate={
                    phase === 'hello'
                      ? { rotate: [0, -14, 15, -12, 13, -7, 0] }
                      : phase === 'bye'
                        ? { rotate: [0, -16, 17, -15, 16, -11, 13, 0] }
                        : { rotate: 0 }
                  }
                  transition={
                    phase === 'bye'
                      ? {
                          duration: 1.45,
                          repeat: Infinity,
                          repeatDelay: 0.2,
                          ease: 'easeInOut',
                        }
                      : {
                          duration: 1.35,
                          ease: 'easeInOut',
                        }
                  }
                />
                <img
                  src={waveBodySrc}
                  alt=""
                  className="hero-portrait-img hero-portrait-layer hero-portrait-wave-body"
                  draggable={false}
                  loading="eager"
                  decoding="async"
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Stationary blueprint corner ticks */}
          <span className="hero-portrait-corner hero-portrait-corner-tl" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-tr" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-bl" aria-hidden="true" />
          <span className="hero-portrait-corner hero-portrait-corner-br" aria-hidden="true" />
        </div>

        {/* Stationary caption badge */}
        <div className="hero-portrait-caption">
          <span className="status-dot" aria-hidden="true" />
          <span>{caption}</span>
        </div>
      </div>
    </div>
  );
}
