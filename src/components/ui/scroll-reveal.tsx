"use client";

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import React from "react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, amount: "some" as const, margin: "0px 0px -56px 0px" };

const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.03,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: EASE,
    },
  },
};

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article";
};

export function Reveal({
  children,
  className = "",
  id,
  delay = 0,
  y = 26,
  as = "div",
}: RevealProps) {
  const Component = as === "section" ? motion.section : as === "article" ? motion.article : motion.div;
  return (
    <Component
      id={id}
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </Component>
  );
}

type RevealStaggerProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
  as?: "div" | "section";
};

export function RevealStagger({
  children,
  className = "",
  id,
  as = "div",
}: RevealStaggerProps) {
  const Component = as === "section" ? motion.section : motion.div;
  return (
    <Component
      id={id}
      className={className}
      variants={staggerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
    >
      {children}
    </Component>
  );
}

type RevealItemProps = {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article";
};

export function RevealItem({ children, className = "", as = "div" }: RevealItemProps) {
  const Component = as === "article" ? motion.article : motion.div;
  return (
    <Component className={className} variants={itemVariants}>
      {children}
    </Component>
  );
}
