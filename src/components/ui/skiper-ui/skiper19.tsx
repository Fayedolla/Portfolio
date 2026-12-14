import { motion, useScroll, useTransform } from 'framer-motion';
import React, { useRef } from 'react';

export function Skiper19() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const pathLength = useTransform(scrollYProgress, [0, 0.9], [0.08, 1]);
  const path = 'M760 40C560 100 760 170 560 235C350 300 720 345 470 425C220 505 510 575 250 675C80 740 330 835 170 980';
  return <section ref={ref} className="stroke-stage" aria-labelledby="stroke-title"><div className="stroke-sticky"><div className="stroke-copy"><h2 id="stroke-title">Systems that<br/><span>follow the problem.</span></h2><p>Backend infrastructure and AI pipelines, shaped by the work they need to do.</p></div><svg className="stroke-art" viewBox="0 0 1000 1000" role="img" aria-label="A lime stroke drawing behind the portfolio introduction" xmlns="http://www.w3.org/2000/svg"><path className="stroke-track" d={path}/><motion.path className="stroke-draw" pathLength={pathLength} d={path}/></svg><p className="stroke-prompt">Scroll to follow the system ↓</p></div></section>;
}
