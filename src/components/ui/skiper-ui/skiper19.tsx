import { motion, useScroll, useTransform } from 'framer-motion';
import React from 'react';

export function Skiper19() {
  const { scrollYProgress } = useScroll();
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const path = 'M80 0C12 120 92 180 24 310C-20 395 88 470 42 610C8 710 93 810 25 940C-16 1020 92 1105 34 1240C-5 1335 94 1410 30 1540C-18 1640 92 1735 28 1870C-8 1960 88 2070 35 2200C-4 2300 95 2420 20 2550C-20 2640 91 2760 36 2880C0 2970 90 3100 25 3240C-15 3340 90 3460 30 3600C-8 3690 95 3820 42 4000';
  return <div className="page-scribble" aria-hidden="true"><svg viewBox="0 0 100 4000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path className="scribble-track" d={path}/><motion.path className="scribble-draw" pathLength={pathLength} d={path}/></svg></div>;
}
