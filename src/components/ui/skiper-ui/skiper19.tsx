import { motion, useScroll, useTransform } from 'framer-motion';
import React, { useRef } from 'react';

export function Skiper19() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pathLength = useTransform(scrollYProgress, [0.12, 0.88], [0.05, 1]);
  const opacity = useTransform(scrollYProgress, [0.08, 0.18, 0.82, 0.94], [0, 1, 1, 0]);
  const path = 'M90 36C250 36 430 66 430 170C430 272 105 224 90 330C76 432 260 478 430 478';
  return <section ref={ref} className="system-flow container" aria-labelledby="flow-title"><div className="system-flow-copy"><p className="label">SYSTEM FLOW / SCROLL TRACE</p><h2 id="flow-title">Follow the work from signal to shipped system.</h2><p>The same path connects the inputs, services, AI work, and deployment decisions behind a product.</p></div><motion.svg className="system-flow-line" viewBox="0 0 520 520" role="img" aria-label="Animated line connecting input, backend, AI pipeline, and deployment" style={{ opacity }} xmlns="http://www.w3.org/2000/svg"><path className="flow-track" d={path}/><motion.path className="flow-draw" pathLength={pathLength} d={path}/></motion.svg><div className="system-flow-nodes"><span><b>01</b> signal</span><span><b>02</b> backend</span><span><b>03</b> AI pipeline</span><span><b>04</b> ship</span></div></section>;
}
