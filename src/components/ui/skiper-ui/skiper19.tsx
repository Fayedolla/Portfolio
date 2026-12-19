"use client";

// Inspired by Skiper UI (skiper-ui.com), original effect from comgio.ai

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from "framer-motion";
import type { MotionValue } from "framer-motion";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Source artwork (designed on a 1278-unit wide canvas)                */
/* ------------------------------------------------------------------ */

const strokePath = "M876.605 394.131C788.982 335.917 696.198 358.139 691.836 416.303C685.453 501.424 853.722 498.43 941.95 409.714C1016.1 335.156 1008.64 186.907 906.167 142.846C807.014 100.212 712.699 198.494 789.049 245.127C889.053 306.207 986.062 116.979 840.548 43.3233C743.932 -5.58141 678.027 57.1682 672.279 112.188C666.53 167.208 712.538 172.943 736.353 163.088C760.167 153.234 764.14 120.924 746.651 93.3868C717.461 47.4252 638.894 77.8642 601.018 116.979C568.164 150.908 557 201.079 576.467 246.924C593.342 286.664 630.24 310.55 671.68 302.614C756.114 286.446 729.747 206.546 681.86 186.442C630.54 164.898 492 209.318 495.026 287.644C496.837 334.494 518.402 366.466 582.455 367.287C680.013 368.538 771.538 299.456 898.634 292.434C1007.02 286.446 1192.67 309.384 1242.36 382.258C1266.99 418.39 1273.65 443.108 1247.75 474.477C1217.32 511.33 1149.4 511.259 1096.84 466.093C1044.29 420.928 1029.14 380.576 1033.97 324.172C1038.31 273.428 1069.55 228.986 1117.2 216.384C1152.2 207.128 1188.29 213.629 1194.45 245.127C1201.49 281.062 1132.22 280.104 1100.44 272.673C1065.32 264.464 1044.22 234.837 1032.77 201.413C1019.29 162.061 1029.71 131.126 1056.44 100.965C1086.19 67.4032 1143.96 54.5526 1175.78 86.1513C1207.02 117.17 1186.81 143.379 1156.22 166.691C1112.57 199.959 1052.57 186.238 999.784 155.164C957.312 130.164 899.171 63.7054 931.284 26.3214C952.068 2.12513 996.288 3.87363 1007.22 43.58C1018.15 83.2749 1003.56 122.644 975.969 163.376C948.377 204.107 907.272 255.122 913.558 321.045C919.727 385.734 990.968 497.068 1063.84 503.35C1111.46 507.456 1166.79 511.984 1175.68 464.527C1191.52 379.956 1101.26 334.985 1030.29 377.017C971.109 412.064 956.297 483.647 953.797 561.655C947.587 755.413 1197.56 941.828 936.039 1140.66C745.771 1285.32 321.926 950.737 134.536 1202.19C-6.68295 1391.68 -53.4837 1655.38 131.935 1760.5C478.381 1956.91 1124.19 1515 1201.28 1997.83C1273.66 2451.23 100.805 1864.7 303.794 2668.89";

const SOURCE_WIDTH = 1278;
/** Segments [0, LOOP_SEGMENTS) are the scribble loops around the intro; the rest is the long tail. */
const LOOP_SEGMENTS = 35;
/** How much of the loops is already drawn before the user scrolls. */
const INITIAL_LOOP_FRACTION = 0.88;
/** Where the drawing tip rides inside the viewport while following the scroll (fraction of its height). */
const TIP_VIEWPORT_POSITION = 0.52;
/** Resolution of the scroll -> progress lookup table, in px of scroll. */
const TABLE_STEP = 4;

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

function cubicPoint(s: Segment, t: number): Point {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
  return [
    a * s[0][0] + b * s[1][0] + c * s[2][0] + e * s[3][0],
    a * s[0][1] + b * s[1][1] + c * s[2][1] + e * s[3][1],
  ];
}

const SEGMENTS = parseCubicPath(strokePath);
const LOOPS_END_Y = SEGMENTS[LOOP_SEGMENTS - 1][3][1];
const PATH_END_Y = SEGMENTS[SEGMENTS.length - 1][3][1];

const LOOP_BOUNDS = (() => {
  const points = SEGMENTS.slice(0, LOOP_SEGMENTS).flat();
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  return { minX, maxX, width: maxX - minX, centerX: (minX + maxX) / 2, minY: Math.min(...ys) };
})();

const TAIL_X_BOUNDS = (() => {
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = LOOP_SEGMENTS; i < SEGMENTS.length; i++) {
    for (let j = 0; j <= 40; j++) {
      const [x] = cubicPoint(SEGMENTS[i], j / 40);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  return { minX, maxX, width: maxX - minX };
})();

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  if (edge1 <= edge0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * On tall narrow screens (phones/tablets), stretching the 5 desktop tail segments vertically
 * flattens them into nearly straight vertical lines. Generate a fluid, asymmetric, knot-free
 * Catmull-Rom ribbon of sweeping hand-drawn curves paced naturally to the screen width.
 */
function buildOrganicMobileTail(start: Point, width: number, tailBottom: number, edgePad: number): Segment[] {
  const left = edgePad;
  const right = Math.max(left + 1, width - edgePad);
  const spanX = right - left;
  const clampX = (x: number) => clamp(x, left, right);

  // Asymmetric [xFraction, verticalSpacingFactor] pairs so the curve flows organically
  // without repeating like a mechanical wave or forming tight knots.
  const rhythm: [number, number][] = [
    [0.84, 0.92],
    [0.18, 1.24],
    [0.72, 0.88],
    [0.14, 1.18],
    [0.88, 1.32],
    [0.32, 0.94],
    [0.80, 1.14],
    [0.16, 1.28],
    [0.74, 0.98],
    [0.24, 1.20],
    [0.86, 1.04],
    [0.20, 1.16],
  ];

  const baseStepY = clamp(width * 1.05, 360, 540);
  const points: Point[] = [start];
  let y = start[1];
  let idx = 0;

  while (y + baseStepY * 1.15 < tailBottom) {
    const [xFrac, dyFactor] = rhythm[idx % rhythm.length];
    y += baseStepY * dyFactor;
    if (y > tailBottom - baseStepY * 0.55) break;
    points.push([left + spanX * xFrac, y]);
    idx++;
  }

  // Final point hits the exact bottom edge of the page.
  const lastX = points[points.length - 1][0];
  const endX = lastX > width * 0.5 ? left + spanX * 0.3 : left + spanX * 0.66;
  points.push([endX, tailBottom]);

  // Convert waypoints to C1-smooth cubic Bézier segments (Catmull-Rom spline).
  // Phantom start point sits directly above `start` so the tail leaves the intro loops smoothly downward.
  const out: Segment[] = [];
  const tension = 1 / 5.5;
  for (let i = 0; i < points.length - 1; i++) {
    const p0: Point = i === 0 ? [start[0], start[1] - baseStepY * 0.6] : points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3: Point = i + 2 < points.length
      ? points[i + 2]
      : [p2[0] + (p2[0] - p1[0]) * 0.3, p2[1] + (p2[1] - p1[1]) * 0.6];

    const c1: Point = [
      clampX(p1[0] + (p2[0] - p0[0]) * tension),
      p1[1] + (p2[1] - p0[1]) * tension,
    ];
    const c2: Point = [
      clampX(p2[0] - (p3[0] - p1[0]) * tension),
      p2[1] - (p3[1] - p1[1]) * tension,
    ];
    out.push([p1, c1, c2, p2]);
  }

  return out;
}

/* ------------------------------------------------------------------ */
/* Layout: fit the artwork to the real page in pixel space             */
/* ------------------------------------------------------------------ */

type Metrics = {
  width: number;
  pageHeight: number;
  viewportHeight: number;
  headerBottom: number;
  introBottom: number;
};

type Layout = {
  width: number;
  height: number;
  maxScroll: number;
  d: string;
  strokeWidth: number;
  totalLength: number;
  /** progressTable[i] = drawn path fraction (0..1) when scrollY = i * TABLE_STEP. */
  progressTable: Float32Array;
};

function buildLayout({ width, pageHeight, viewportHeight, headerBottom, introBottom }: Metrics): Layout {
  const sx = width / SOURCE_WIDTH;
  const maxScroll = Math.max(0, pageHeight - viewportHeight);

  // --- Loops: placed below the header, uniformly scaled so they keep their shape. --------------
  const loopsTop = headerBottom + clamp(viewportHeight * 0.035, 18, 44);
  const loopsHeightSource = LOOPS_END_Y - LOOP_BOUNDS.minY;
  const narrowBoost = 1 + 0.4 * clamp((1024 - width) / (1024 - 480), 0, 1);
  const availableHeight = Math.max(introBottom - loopsTop, viewportHeight * 0.35);
  const loopScale = Math.max(0.05, Math.min(sx * narrowBoost, (availableHeight * 0.92) / loopsHeightSource));
  const strokeWidth = clamp(20 * loopScale, 8, 36);

  const pad = Math.max(width * 0.04, strokeWidth * 0.75);
  const halfLoops = (LOOP_BOUNDS.width * loopScale) / 2;
  const loopCenterPx = halfLoops * 2 + pad * 2 >= width
    ? width / 2
    : clamp(LOOP_BOUNDS.centerX * sx, halfLoops + pad, width - halfLoops - pad);
  const loopPoint = ([x, y]: Point): Point => [
    (x - LOOP_BOUNDS.centerX) * loopScale + loopCenterPx,
    loopsTop + (y - LOOP_BOUNDS.minY) * loopScale,
  ];

  // --- Tail: kept inside [edgePad, width - edgePad] horizontally, reaching the very bottom. ---
  const tailStart = loopPoint(SEGMENTS[LOOP_SEGMENTS - 1][3]);
  const tailTop = tailStart[1];
  const tailBottom = Math.max(pageHeight, tailTop + viewportHeight * 0.5);
  const edgePad = Math.max(strokeWidth * 0.85, width * 0.035);

  const loopSegments: Segment[] = SEGMENTS.slice(0, LOOP_SEGMENTS).map((s) => s.map(loopPoint) as Segment);

  const useOrganicMobileTail = width < 768 || (tailBottom - tailTop) / Math.max(1, width) > 6.5;
  let tailSegments: Segment[];
  if (useOrganicMobileTail) {
    tailSegments = buildOrganicMobileTail(tailStart, width, tailBottom, edgePad);
  } else {
    const tailX = (x: number) => {
      const t = (x - TAIL_X_BOUNDS.minX) / TAIL_X_BOUNDS.width;
      return edgePad + t * Math.max(1, width - edgePad * 2);
    };
    const tailY = (y: number) => tailTop + ((y - LOOPS_END_Y) / (PATH_END_Y - LOOPS_END_Y)) * (tailBottom - tailTop);
    const tailPoint = ([x, y]: Point): Point => [tailX(x), tailY(y)];
    tailSegments = SEGMENTS.slice(LOOP_SEGMENTS).map((s, idx) => {
      if (idx === 0) {
        const [p0, c1, c2, p1] = s;
        return [loopPoint(p0), [loopPoint(c1)[0], tailY(c1[1])], tailPoint(c2), tailPoint(p1)];
      }
      return s.map(tailPoint) as Segment;
    });
  }

  const segments: Segment[] = [...loopSegments, ...tailSegments];

  const f = (v: number) => v.toFixed(2);
  const d = `M${f(segments[0][0][0])} ${f(segments[0][0][1])}` +
    segments.map(([, c1, c2, p]) => `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p[0])} ${f(p[1])}`).join("");

  // --- Sample the path: arc length + deepest Y reached so far. ---------------------------------
  const lengths: number[] = [0];
  const depths: number[] = [segments[0][0][1]];
  let loopsLength = 0;
  let prev = segments[0][0];
  segments.forEach((s, i) => {
    const steps = i < LOOP_SEGMENTS ? 24 : 120;
    for (let j = 1; j <= steps; j++) {
      const p = cubicPoint(s, j / steps);
      lengths.push(lengths[lengths.length - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
      depths.push(Math.max(depths[depths.length - 1], p[1]));
      prev = p;
    }
    if (i === LOOP_SEGMENTS - 1) loopsLength = lengths[lengths.length - 1];
  });
  const total = lengths[lengths.length - 1];
  const startLength = loopsLength * INITIAL_LOOP_FRACTION;

  // --- Build a smooth, scroll-paced lookup table. ----------------------------------------------
  // Finish the remaining scribble loops over the first short scroll, then keep the drawing tip
  // tracking the viewport smoothly from tailTop all the way to the bottom edge (tailBottom).
  const loopsScroll = Math.min(viewportHeight * 0.22, maxScroll * 0.15);
  const tailScrollSpan = Math.max(1, maxScroll - loopsScroll);

  const startVpY = tailTop - loopsScroll;
  const midVpY = viewportHeight * TIP_VIEWPORT_POSITION;
  const endVpY = tailBottom - maxScroll;

  const count = Math.max(2, Math.ceil(maxScroll / TABLE_STEP) + 1);
  const table = new Float64Array(count);
  if (maxScroll <= 0) {
    table.fill(total);
  } else {
    let k = 0;
    let prevDepth = tailTop;
    for (let i = 0; i < count; i++) {
      const scroll = Math.min(i * TABLE_STEP, maxScroll);
      if (scroll <= loopsScroll && loopsScroll > 0) {
        table[i] = startLength + (loopsLength - startLength) * (scroll / loopsScroll);
        continue;
      }
      const p = clamp((scroll - loopsScroll) / tailScrollSpan, 0, 1);
      // Ease viewport offset from startVpY -> midVpY -> endVpY so the tip stays centered while scrolling
      // and reaches the very bottom edge at scrollY = maxScroll.
      const enter = smoothstep(0, 0.2, p);
      const exit = smoothstep(0.8, 1, p);
      const vpY = startVpY + (midVpY - startVpY) * enter + (endVpY - midVpY) * exit;
      const depth = Math.max(prevDepth, clamp(scroll + vpY, tailTop, tailBottom));
      prevDepth = depth;

      while (k < depths.length - 1 && depths[k] < depth) k++;
      const d0 = depths[Math.max(0, k - 1)], d1 = depths[k];
      const l0 = lengths[Math.max(0, k - 1)], l1 = lengths[k];
      table[i] = Math.max(loopsLength, d1 > d0 ? l0 + ((depth - d0) / (d1 - d0)) * (l1 - l0) : l1);
    }
    table[count - 1] = total;

    // Symmetric moving average whose window tapers cleanly to 0 at both ends so the curve
    // never lags behind near the bottom of the page.
    const maxRadius = Math.max(2, Math.round((viewportHeight * 0.14) / TABLE_STEP));
    const smoothPass = (src: Float64Array) => {
      const prefix = new Float64Array(count + 1);
      for (let i = 0; i < count; i++) prefix[i + 1] = prefix[i] + src[i];
      const out = new Float64Array(count);
      for (let i = 0; i < count; i++) {
        const r = Math.min(maxRadius, i, count - 1 - i);
        out[i] = (prefix[i + r + 1] - prefix[i - r]) / (2 * r + 1);
      }
      out[0] = src[0];
      out[count - 1] = total;
      for (let i = 1; i < count; i++) if (out[i] < out[i - 1]) out[i] = out[i - 1];
      return out;
    };
    table.set(smoothPass(smoothPass(table)));
  }

  return {
    width,
    height: pageHeight,
    maxScroll,
    d,
    strokeWidth,
    totalLength: total,
    progressTable: Float32Array.from(table, (l) => clamp(l / total, 0, 1)),
  };
}

function progressAt(table: Float32Array, scroll: number): number {
  const x = Math.max(0, scroll) / TABLE_STEP;
  const i = Math.floor(x);
  if (i >= table.length - 1) return table[table.length - 1];
  return table[i] + (x - i) * (table[i + 1] - table[i]);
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
  const pathRef = useRef<SVGPathElement>(null);
  const [measuredLength, setMeasuredLength] = useState(layout.totalLength);

  // Use the browser's exact SVG path length for stroke-dashoffset so Chromium never renders
  // a detached end-cap dot at the tip near progress = 1.
  useLayoutEffect(() => {
    const len = pathRef.current?.getTotalLength();
    setMeasuredLength(len && Number.isFinite(len) ? len : layout.totalLength);
  }, [layout.d, layout.totalLength]);

  const offsetTarget = useMotionValue(measuredLength * (1 - progressAt(layout.progressTable, scrollY.get())));
  // Smooth, responsive spring: removes discrete wheel notches without lagging behind the scroll.
  const strokeDashoffset = useSpring(offsetTarget, { stiffness: 320, damping: 38, mass: 0.6, restDelta: 0.5 });

  useEffect(() => {
    const update = (y: number) => {
      if (y >= layout.maxScroll - 2) {
        offsetTarget.set(0);
        return;
      }
      const progress = progressAt(layout.progressTable, y);
      offsetTarget.set(progress >= 0.999 ? 0 : measuredLength * (1 - progress));
    };
    update(scrollY.get());
    return scrollY.on("change", update);
  }, [layout, scrollY, offsetTarget, measuredLength]);

  // Add a small buffer to the gap so the dash never wraps around.
  const dashArray = `${measuredLength} ${measuredLength + 16}`;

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
        ref={pathRef}
        d={layout.d}
        stroke={color}
        strokeWidth={layout.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={prefersReducedMotion ? undefined : dashArray}
        style={prefersReducedMotion ? undefined : { strokeDashoffset }}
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
    // Measure the true bottom of the page content without depending on the scroll layer itself,
    // so the page can also shrink when the window gets wider.
    const root = layer.parentElement;
    const footer = document.querySelector(".site-footer");
    const rootHeight = root ? root.offsetTop + root.offsetHeight : 0;
    const footerBottom = footer ? footer.getBoundingClientRect().bottom + window.scrollY : 0;
    const pageHeight = Math.max(rootHeight, footerBottom, document.body.offsetHeight);
    const header = document.querySelector(".site-header");
    // The sticky header starts at the top of the page; use its height, not its scroll-shifted position.
    const headerBottom = header ? header.offsetHeight : 0;
    const next: Metrics = {
      width: layer.clientWidth || document.documentElement.clientWidth,
      pageHeight,
      viewportHeight: window.innerHeight,
      headerBottom,
      introBottom: intro ? intro.getBoundingClientRect().bottom + window.scrollY : window.innerHeight,
    };
    setMetrics((prev) =>
      prev && (Object.keys(next) as (keyof Metrics)[]).every((k) => Math.abs(prev[k] - next[k]) < 1) ? prev : next,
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
