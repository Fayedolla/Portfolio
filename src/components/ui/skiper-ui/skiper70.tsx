"use client";

// Inspired by Skiper UI (skiper-ui.com / skiper70), original effect from nvg8.io

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import React, { Children, isValidElement, useRef } from "react";

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

export type TextBoxRevealProps = {
  children: React.ReactNode;
  /** Word (or list of words) to highlight with special styling. */
  highlight?: string | string[];
  highlightTextClass?: string;
  highlightBgClass?: string;
  className?: string;
  /** Framer Motion useScroll offset tuple. Defaults to revealing as the block enters and centers. */
  scrollOffset?: ScrollOffset;
};

type Token =
  | { kind: "word"; text: string; index: number }
  | { kind: "br"; key: string };

function tokenizeChildren(children: React.ReactNode): { tokens: Token[]; wordCount: number } {
  const tokens: Token[] = [];
  let wordIndex = 0;
  let brIndex = 0;

  const walk = (node: React.ReactNode) => {
    Children.forEach(node, (child) => {
      if (typeof child === "string" || typeof child === "number") {
        const words = String(child).trim().split(/\s+/).filter(Boolean);
        for (const text of words) {
          tokens.push({ kind: "word", text, index: wordIndex++ });
        }
      } else if (isValidElement<{ children?: React.ReactNode }>(child)) {
        if (child.type === "br") {
          tokens.push({ kind: "br", key: `br-${brIndex++}` });
        } else if (child.props?.children) {
          walk(child.props.children);
        }
      }
    });
  };

  walk(children);
  return { tokens, wordCount: wordIndex };
}

function isHighlightedWord(word: string, highlight?: string | string[]): boolean {
  if (!highlight) return false;
  const clean = word.replace(/^[^\p{L}\p{N}-]+|[^\p{L}\p{N}-]+$/gu, "").toLowerCase();
  if (!clean) return false;
  const targets = Array.isArray(highlight) ? highlight : [highlight];
  return targets.some((h) => h.trim().toLowerCase() === clean);
}

type WordProps = {
  text: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlighted: boolean;
  highlightTextClass: string;
  highlightBgClass: string;
};

function RevealWord({
  text,
  progress,
  range,
  highlighted,
  highlightTextClass,
  highlightBgClass,
}: WordProps) {
  const [start, end] = range;
  const mid = start + (end - start) * 0.45;

  // Signature box-to-word transition: subtle placeholder box -> active reveal pill -> crisp text.
  const boxOpacity = useTransform(progress, [0, start, mid, end], [0.38, 0.42, 0.92, 0]);
  const boxScaleX = useTransform(progress, [start, mid, end], [1, 1.03, 0.92]);
  const textOpacity = useTransform(progress, [start, mid, end], [0, 0.25, 1]);

  return (
    <span className="relative inline-block mr-[0.28em] mb-[0.14em] align-baseline">
      <motion.span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-[0.14em] inset-y-[0.06em] rounded-[0.35em] ${
          highlighted ? highlightBgClass : "bg-[var(--line)]"
        }`}
        style={{ opacity: boxOpacity, scaleX: boxScaleX, transformOrigin: "left center" }}
      />
      <motion.span
        className={`relative z-10 inline-block ${highlighted ? highlightTextClass : ""}`}
        style={{ opacity: textOpacity }}
      >
        {text}
      </motion.span>
    </span>
  );
}

export function TextBoxReveal({
  children,
  highlight,
  highlightTextClass = "text-[var(--accent)] font-semibold",
  highlightBgClass = "bg-[var(--accent)]",
  className = "",
  scrollOffset = ["start 0.9", "center 0.45"],
}: TextBoxRevealProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: scrollOffset,
  });

  const { tokens, wordCount } = tokenizeChildren(children);

  if (prefersReducedMotion) {
    return (
      <p ref={containerRef} className={className}>
        {tokens.map((token) => {
          if (token.kind === "br") return <br key={token.key} />;
          const highlighted = isHighlightedWord(token.text, highlight);
          return (
            <span
              key={token.index}
              className={`inline-block mr-[0.28em] ${highlighted ? highlightTextClass : ""}`}
            >
              {token.text}
            </span>
          );
        })}
      </p>
    );
  }

  // Spread each word's reveal window sequentially across [0, 1] with a slight overlap for fluidity.
  const step = wordCount > 0 ? 1 / wordCount : 1;

  return (
    <p ref={containerRef} className={className}>
      {tokens.map((token) => {
        if (token.kind === "br") return <br key={token.key} />;
        const start = token.index * step * 0.85;
        const end = Math.min(1, start + Math.max(step * 1.8, 0.12));
        return (
          <RevealWord
            key={token.index}
            text={token.text}
            progress={scrollYProgress}
            range={[start, end]}
            highlighted={isHighlightedWord(token.text, highlight)}
            highlightTextClass={highlightTextClass}
            highlightBgClass={highlightBgClass}
          />
        );
      })}
    </p>
  );
}

export default TextBoxReveal;
