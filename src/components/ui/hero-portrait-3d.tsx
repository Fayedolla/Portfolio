import React, { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

type HeroPortrait3DProps = {
  src?: string;
  alt?: string;
  caption?: string;
};

const SPRING_CONFIG = { stiffness: 150, damping: 18, mass: 0.55 };

export function HeroPortrait3D({
  src = './assets/ahmed-portrait-cutout.png',
  alt = 'Illustrated portrait of Ahmed Mohamed Fayed',
  caption = 'Ahmed Fayed · Backend & AI',
}: HeroPortrait3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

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

  return (
    <div ref={containerRef} className="hero-portrait-stage">
      {/* Stationary outer card & background frame */}
      <div className="hero-portrait-card">
        <div className="hero-portrait-backplate" aria-hidden="true" />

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
              d="M94 198 C94 205 90 209 83 209 C90 209 94 213 94 220 C94 213 98 209 105 209 C98 209 94 205 94 198 Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="86" cy="186" r="1.4" fill="currentColor" />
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
            <motion.img
              src={src}
              alt={alt}
              className="hero-portrait-img"
              draggable={false}
              loading="eager"
              decoding="async"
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
            />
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
