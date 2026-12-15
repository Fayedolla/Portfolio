"use client";

/**
 * Skiper 30 Parallax_002 (Oliver parallax) — React + framer-motion + lenis
 * Inspired by and adapted from Skiper UI (skiper-ui.com/v1/skiper30)
 */

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import Lenis from "lenis";
import React, { useEffect, useMemo, useRef, useState } from "react";

const CARD_FILES = [
  "card-01.jpg",
  "card-02.jpg",
  "card-03.jpg",
  "card-04.jpg",
  "card-05.jpg",
  "card-06.jpg",
  "card-07.jpg",
  "card-08.jpg",
  "card-09.jpg",
  "card-10.jpg",
];

type Skiper30Props = {
  className?: string;
  label?: string;
  heading?: string;
};

export function Skiper30({
  className = "",
  label = "SNAPTALK FLASHCARDS",
  heading = "Scroll to explore the generated cards",
}: Skiper30Props) {
  const gallery = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [dimension, setDimension] = useState({ width: 0, height: 0 });
  const [useCssTimeline, setUseCssTimeline] = useState(false);

  const { scrollYProgress } = useScroll({
    target: gallery,
    offset: ["start end", "end start"],
  });

  const isMobile = dimension.width > 0 && dimension.width < 768;
  const { height } = dimension;

  // On browsers with CSS Scroll-Driven Animations, run the full Skiper 30 opposing-column speeds
  // 100% on the GPU compositor (zero main-thread scroll lag or card jitter/duplication on phones).
  // On fallback mobile browsers without view-timeline, keep JS parallax gentle so touch scroll stays crisp.
  const travel1 = height * (isMobile ? (useCssTimeline ? 1.65 : 0.65) : 2);
  const travel2 = height * (isMobile ? (useCssTimeline ? 2.6 : 1.05) : 3.3);
  const travel3 = height * 1.25;
  const travel4 = height * 3;

  const y = useTransform(scrollYProgress, [0, 1], [0, travel1]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, travel2]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, travel3]);
  const y4 = useTransform(scrollYProgress, [0, 1], [0, travel4]);

  useEffect(() => {
    setUseCssTimeline(
      typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("animation-timeline", "view()") &&
        CSS.supports("view-timeline-name", "--skiper30-gallery"),
    );

    const updateSize = (force = false) => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      // Ignore height-only resize events on mobile (URL bar show/hide) so scrolling never re-renders mid-swipe.
      setDimension((prev) => {
        if (!force && prev.width === nextWidth && nextWidth < 768) return prev;
        if (prev.width === nextWidth && prev.height === nextHeight) return prev;
        return { width: nextWidth, height: nextHeight };
      });
    };
    const onResize = () => updateSize(false);
    window.addEventListener("resize", onResize);
    updateSize(true);

    // Use Lenis smooth wheel inertia on fine-pointer desktop devices; let phones use native 120Hz touch momentum.
    const useLenis =
      !prefersReducedMotion &&
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;

    if (!useLenis) {
      return () => window.removeEventListener("resize", onResize);
    }

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
      window.removeEventListener("resize", onResize);
    };
  }, [prefersReducedMotion]);

  const images = useMemo(() => {
    const prefix =
      typeof window !== "undefined" && window.location.pathname.startsWith("/work/")
        ? "../assets/snaptalk"
        : "./assets/snaptalk";
    return CARD_FILES.map((file, idx) => ({
      src: `${prefix}/${file}`,
      alt: `SnapTalk generated flashcard ${idx + 1}`,
    }));
  }, []);

  const desktopColumns = [
    { items: [images[0], images[1], images[2], images[3], images[4]], y, travel: travel1, offsetClass: "-top-[45%]" },
    { items: [images[5], images[6], images[7], images[8], images[9]], y: y2, travel: travel2, offsetClass: "-top-[95%]" },
    { items: [images[2], images[8], images[0], images[6], images[1]], y: y3, travel: travel3, offsetClass: "-top-[45%]" },
    { items: [images[9], images[4], images[7], images[3], images[5]], y: y4, travel: travel4, offsetClass: "-top-[75%]" },
  ];

  const mobileColumns = [
    { items: [images[0], images[2], images[4], images[6], images[8], images[1], images[3]], y, travel: travel1, offsetClass: "-top-[45%]" },
    { items: [images[1], images[3], images[5], images[7], images[9], images[0], images[4]], y: y2, travel: travel2, offsetClass: "-top-[85%]" },
  ];

  const activeColumns = isMobile ? mobileColumns : desktopColumns;

  return (
    <section className={`w-full py-12 ${className}`.trim()} aria-label="SnapTalk flashcards gallery">
      <div className="container mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <p className="label !m-0">{label}</p>
        <span className="font-[var(--mono)] text-xs text-[var(--muted)]">{heading}</span>
      </div>

      <div
        ref={gallery}
        className="skiper30-gallery relative box-border flex h-[150vh] md:h-[175vh] w-full gap-[2.5vw] md:gap-[2vw] overflow-hidden border-y border-[var(--line)] bg-[var(--surface-strong)] p-[2.5vw] md:p-[2vw]"
        style={{ contain: "layout style paint" }}
      >
        {activeColumns.map((col, colIndex) => (
          <Column
            key={colIndex}
            items={col.items}
            y={prefersReducedMotion || useCssTimeline ? undefined : col.y}
            cssTravel={prefersReducedMotion || !useCssTimeline ? undefined : col.travel}
            offsetClass={prefersReducedMotion ? "top-0" : col.offsetClass}
          />
        ))}
      </div>
    </section>
  );
}

type ColumnProps = {
  items: { src: string; alt: string }[];
  y?: MotionValue<number>;
  cssTravel?: number;
  offsetClass: string;
};

const Column = ({ items, y, cssTravel, offsetClass }: ColumnProps) => {
  const isGpuCss = typeof cssTravel === "number";

  return (
    <motion.div
      className={`relative flex h-full flex-1 min-w-0 flex-col gap-[2.5vw] md:gap-[2vw] will-change-transform ${offsetClass} ${
        isGpuCss ? "skiper30-col-gpu" : ""
      }`.trim()}
      style={{
        ...(y ? { y } : {}),
        ...(isGpuCss ? ({ "--skiper30-travel": `${cssTravel}px` } as React.CSSProperties) : {}),
        backfaceVisibility: "hidden",
      }}
    >
      {items.map((item, i) => (
        <div
          key={`${item.src}-${i}`}
          className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] md:shadow-sm"
        >
          <img
            src={item.src}
            alt={item.alt}
            width={600}
            height={800}
            loading="eager"
            decoding="async"
            className="pointer-events-none h-full w-full object-cover"
          />
        </div>
      ))}
    </motion.div>
  );
};

export default Skiper30;
