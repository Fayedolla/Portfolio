import React from 'react';

/** SVG filter provider adapted from Skiper64's public gooey effect registry. */
export function SkiperGooeyFilterProvider() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="hero-portrait-gooey-filter-provider"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="SkiperGooeyFilter">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.4" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -7"
            result="SkiperGooeyFilter"
          />
          <feBlend in="SourceGraphic" in2="SkiperGooeyFilter" />
        </filter>
      </defs>
    </svg>
  );
}
