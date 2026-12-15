"use client";

// Inspired by Skiper UI (skiper-ui.com), original effect from comgio.ai

import { motion, useMotionValue, useReducedMotion, useScroll } from "framer-motion";
import type { MotionValue } from "framer-motion";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Source artwork (designed on a 1278-unit wide canvas)                */
/* ------------------------------------------------------------------ */

const strokePath = "M876.605 394.131C788.982 335.917 696.198 358.139 691.836 416.303C685.453 501.424 853.722 498.43 941.95 409.714C1016.1 335.156 1008.64 186.907 906.167 142.846C807.014 100.212 712.699 198.494 789.049 245.127C889.053 306.207 986.062 116.979 840.548 43.3233C743.932 -5.58141 678.027 57.1682 672.279 112.188C666.53 167.208 712.538 172.943 736.353 163.088C760.167 153.234 764.14 120.924 746.651 93.3868C717.461 47.4252 638.894 77.8642 601.018 116.979C568.164 150.908 557 201.079 576.467 246.924C593.342 286.664 630.24 310.55 671.68 302.614C756.114 286.446 729.747 206.546 681.86 186.442C630.54 164.898 492 209.318 495.026 287.644C496.837 334.494 518.402 366.466 582.455 367.287C680.013 368.538 771.538 299.456 898.634 292.434C1007.02 286.446 1192.67 309.384 1242.36 382.258C1266.99 418.39 1273.65 443.108 1247.75 474.477C1217.32 511.33 1149.4 511.259 1096.84 466.093C1044.29 420.928 1029.14 380.576 1033.97 324.172C1038.31 273.428 1069.55 228.986 1117.2 216.384C1152.2 207.128 1188.29 213.629 1194.45 245.127C1201.49 281.062 1132.22 280.104 1100.44 272.673C1065.32 264.464 1044.22 234.837 1032.77 201.413C1019.29 162.061 1029.71 131.126 1056.44 100.965C1086.19 67.4032 1143.96 54.5526 1175.78 86.1513C1207.02 117.17 1186.81 143.379 1156.22 166.691C1112.57 199.959 1052.57 186.238 999.784 155.164C957.312 130.164 899.171 63.7054 931.284 26.3214C952.068 2.12513 996.288 3.87363 1007.22 43.58C1018.15 83.2749 1003.56 122.644 975.969 163.376C948.377 204.107 907.272 255.122 913.558 321.045C919.727 385.734 990.968 497.068 1063.84 503.35C1111.46 507.456 1166.79 511.984 1175.68 464.527C1191.52 379.956 1101.26 334.985 1030.29 377.017C971.109 412.064 956.297 483.647 953.797 561.655C947.587 755.413 1197.56 941.828 936.039 1140.66C745.771 1285.32 321.926 950.737 134.536 1202.19C-6.68295 1391.68 -53.4837 1655.38 131.935 1760.5C478.381 1956.91 1124.19 1515 1201.28 1997.83C1273.66 2451.23 100.805 1864.7 303.794 2668.89";

const SOURCE_WIDTH = 1278;
/** Segments [0, LOOP_SEGMENTS) are the scribble loops around the intro; the rest is the long tail. */
const LOOP_SEGMENTS = 35;
/** How much of the loops is already drawn before the user scrolls (matches the original 1920px look). */
const INITIAL_LOOP_FRACTION = 0.88;
/** Where the drawing tip sits inside the viewport, as a fraction of its height. */
const TIP_VIEWPORT_POSITION = 0.6;

type Point = [number, number];
type Segment = [Point, Point, Point, Point];

function parseCubicPath(d: string): Segment[] {
  const n = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
  const segments: Segment[] = [];
  let start: Point = [n[0], n[1]];
  for (let i = 2; i + 5 < n.length; i += 6) {
    const end: Point = [n[i + 4], n[i + 5]];
    segments.push([start, [n[i], n[i + 1]], [n[i + 2], n[i + 3]], end]);
    start = end;
  }
  return segments;
}

const SEGMENTS = parseCubicPath(strokePath);
const LOOPS_END_Y = SEGMENTS[LOOP_SEGMENTS - 1][3][1];
const PATH_END_Y = SEGMENTS[SEGMENTS.length - 1][3][1];
const LOOP_BOUNDS = (() => {
  const xs = SEGMENTS.slice(0, LOOP_SEGMENTS).flatMap((s) => s.map((p) => p[0]));
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  return { minX, maxX, width: maxX - minX, centerX: (minX + maxX) / 2 };
})();

function cubicPoint(s: Segment, t: number): Point {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
  return [
    a * s[0][0] + b * s[1][0] + c * s[2][0] + e * s[3][0],
    a * s[0][1] + b * s[1][1] + c * s[2][1] + e * s[3][1],
  ];
}

function cubicLength(s: Segment, steps = 48): number {
  let length = 0;
  let prev = s[0];
  for (let i = 1; i <= steps; i++) {
    const p = cubicPoint(s, i / steps);
    length += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return length;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* ------------------------------------------------------------------ */
/* Layout: fit the artwork to the real page in pixel space             */
/* ------------------------------------------------------------------ */

type Metrics = { width: number; pageHeight: number; viewportHeight: number; introBottom: number };

type Layout = {
  width: number;
  height: number;
  d: string;
  strokeWidth: number;
  /** Piecewise-linear map from scrollY (px) to drawn path fraction (0..1). */
  scrollStops: number[];
  progressStops: number[];
};

function buildLayout({ width, pageHeight, viewportHeight, introBottom }: Metrics): Layout {
  const sx = width / SOURCE_WIDTH;

  // The loops keep their proportions (uniform scale). They grow a bit on narrow screens so they
  // stay readable, and never get taller than the intro section.
  const narrowBoost = 1 + 0.4 * clamp((1024 - width) / (1024 - 480), 0, 1);
  const maxLoopScale = (Math.max(introBottom, viewportHeight * 0.6) * 0.92) / LOOPS_END_Y;
  const loopScale = Math.max(0.05, Math.min(sx * narrowBoost, maxLoopScale));

  const pad = width * 0.04;
  const halfLoops = (LOOP_BOUNDS.width * loopScale) / 2;
  const loopCenterPx = halfLoops * 2 + pad * 2 >= width
    ? width / 2
    : clamp(LOOP_BOUNDS.centerX * sx, halfLoops + pad, width - halfLoops - pad);

  const loopPoint = ([x, y]: Point): Point => [(x - LOOP_BOUNDS.centerX) * loopScale + loopCenterPx, y * loopScale];

  // The tail is stretched vertically to reach the bottom of the page; horizontally it follows the width.
  const tailTop = LOOPS_END_Y * loopScale;
  const tailBottom = Math.max(pageHeight, tailTop + viewportHeight);
  const tailY = (y: number) => tailTop + ((y - LOOPS_END_Y) / (PATH_END_Y - LOOPS_END_Y)) * (tailBottom - tailTop);
  const tailPoint = ([x, y]: Point): Point => [x * sx, tailY(y)];

  const segments: Segment[] = SEGMENTS.map((s, i) => {
    if (i < LOOP_SEGMENTS) return s.map(loopPoint) as Segment;
    if (i === LOOP_SEGMENTS) {
      // Bridge segment: leave the loops with the loop transform so the curve stays smooth.
      const [p0, c1, c2, p1] = s;
      return [loopPoint(p0), [loopPoint(c1)[0], tailY(c1[1])], tailPoint(c2), tailPoint(p1)];
    }
    return s.map(tailPoint) as Segment;
  });

  const f = (v: number) => v.toFixed(2);
  const d = `M${f(segments[0][0][0])} ${f(segments[0][0][1])}` +
    segments.map(([, c1, c2, p]) => `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p[0])} ${f(p[1])}`).join("");

  // Cumulative lengths at each segment end.
  const cumulative: number[] = [];
  segments.reduce((sum, s) => {
    const next = sum + cubicLength(s);
    cumulative.push(next);
    return next;
  }, 0);
  const total = cumulative[cumulative.length - 1];

  // Scroll → length anchors: the tip reaches each tail joint when that joint is at
  // TIP_VIEWPORT_POSITION of the viewport. The tail joints only ever go down, so this is monotonic.
  const maxScroll = Math.max(0, pageHeight - viewportHeight);
  const scrollStops = [0];
  const lengthStops = [cumulative[LOOP_SEGMENTS - 1] * INITIAL_LOOP_FRACTION];
  for (let i = LOOP_SEGMENTS - 1; i < segments.length - 1; i++) {
    const scroll = segments[i][3][1] - viewportHeight * TIP_VIEWPORT_POSITION;
    if (scroll > scrollStops[scrollStops.length - 1] + 1 && scroll < maxScroll - 1 && cumulative[i] > lengthStops[lengthStops.length - 1]) {
      scrollStops.push(scroll);
      lengthStops.push(cumulative[i]);
    }
  }
  scrollStops.push(Math.max(maxScroll, scrollStops[scrollStops.length - 1] + 1));
  lengthStops.push(total);

  return {
    width,
    height: pageHeight,
    d,
    strokeWidth: clamp(20 * loopScale, 8, 36),
    scrollStops,
    progressStops: lengthStops.map((l) => l / total),
  };
}

function interpolate(value: number, input: number[], output: number[]): number {
  if (value <= input[0]) return output[0];
  for (let i = 1; i < input.length; i++) {
    if (value <= input[i]) {
      const t = (value - input[i - 1]) / (input[i] - input[i - 1]);
      return output[i - 1] + t * (output[i] - output[i - 1]);
    }
  }
  return output[output.length - 1];
}

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

type LinePathProps = {
  className?: string;
  layout: Layout;
  scrollY: MotionValue<number>;
  color?: string;
};

export function LinePath({ className = "", layout, scrollY, color = "#C2F84F" }: LinePathProps) {
  const prefersReducedMotion = useReducedMotion();
  const pathLength = useMotionValue(layout.progressStops[0]);

  useEffect(() => {
    const update = (y: number) => pathLength.set(interpolate(y, layout.scrollStops, layout.progressStops));
    update(scrollY.get());
    return scrollY.on("change", update);
  }, [layout, scrollY, pathLength]);

  return (
    <svg
      className={`pointer-events-none ${className}`.trim()}
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      fill="none"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <motion.path
        d={layout.d}
        stroke={color}
        strokeWidth={layout.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: prefersReducedMotion ? 1 : pathLength }}
      />
    </svg>
  );
}

export default function DemoSvgFollowScroll() {
  const { scrollY } = useScroll();
  const layerRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  const measure = useCallback(() => {
    const layer = layerRef.current;
    const intro = introRef.current;
    if (!layer) return;
    // Measure the in-flow content (the layer itself is absolutely positioned and doesn't count),
    // so the page can also shrink when the window gets bigger.
    const root = layer.parentElement;
    const pageHeight = root ? root.offsetTop + root.offsetHeight : document.documentElement.scrollHeight;
    const next: Metrics = {
      width: layer.clientWidth || document.documentElement.clientWidth,
      pageHeight,
      viewportHeight: window.innerHeight,
      introBottom: intro ? intro.getBoundingClientRect().bottom + window.scrollY : window.innerHeight,
    };
    setMetrics((prev) =>
      prev && Object.keys(next).every((k) => Math.abs(prev[k as keyof Metrics] - next[k as keyof Metrics]) < 1) ? prev : next,
    );
  }, []);

  useLayoutEffect(() => {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    if (layerRef.current?.parentElement) observer.observe(layerRef.current.parentElement);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [measure]);

  const layout = useMemo(() => (metrics ? buildLayout(metrics) : null), [metrics]);

  return (
    <>
      <section ref={introRef} className="skiper19-intro" aria-label="Portfolio introduction">
        <div className="skiper19-copy"><h1>Systems that<br/>follow the<br/><span>problem.</span></h1><p>Scroll down to follow the system</p></div>
      </section>
      <div ref={layerRef} className="skiper19-scroll-layer" style={{ height: layout?.height ?? "100vh" }} aria-hidden="true">
        {layout && <LinePath className="absolute inset-0" layout={layout} scrollY={scrollY} />}
      </div>
    </>
  );
}

/* Usage:
   import DemoSvgFollowScroll from "@/components/ui/skiper-ui/skiper19";
   <DemoSvgFollowScroll />

   Install: pnpm add framer-motion
*/
