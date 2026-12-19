import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { ScrollGesture } from './use-scroll-gesture';

type HeroPortraitMessageProps = {
  targetRef: RefObject<HTMLElement | null>;
  gesture: ScrollGesture;
  cycle: number;
  text: string;
};

type Position = { top: number; left: number; placement: 'above' | 'below' };

export function HeroPortraitMessage({ targetRef, gesture, cycle, text }: HeroPortraitMessageProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position>({ top: 16, left: 16, placement: 'above' });
  const visible = gesture !== 'idle' && text.length > 0;

  useLayoutEffect(() => {
    if (!visible) return;

    let frame = 0;
    const updatePosition = () => {
      frame = 0;
      const target = targetRef.current;
      const bubble = bubbleRef.current;
      if (!target || !bubble) return;

      const targetBounds = target.getBoundingClientRect();
      const bubbleBounds = bubble.getBoundingClientRect();
      const padding = 12;
      const headerBottom = document.querySelector<HTMLElement>('.site-header')?.getBoundingClientRect().bottom ?? 0;
      const safeTop = headerBottom > padding && headerBottom < window.innerHeight * 0.55
        ? headerBottom + padding
        : padding;
      const topMax = Math.max(safeTop, window.innerHeight - bubbleBounds.height - padding);
      const leftMax = Math.max(padding, window.innerWidth - bubbleBounds.width - padding);
      const aboveTop = targetBounds.top - bubbleBounds.height - padding;
      const placement = aboveTop >= safeTop ? 'above' : 'below';
      const tailDepth = 8;
      const preferredTop = placement === 'above' ? aboveTop : targetBounds.bottom + padding - tailDepth;

      const nextPosition = {
        top: Math.min(topMax, Math.max(safeTop, preferredTop)),
        left: Math.min(leftMax, Math.max(padding, targetBounds.right - bubbleBounds.width)),
        placement,
      };
      setPosition((current) =>
        Math.abs(current.top - nextPosition.top) < 1 &&
        Math.abs(current.left - nextPosition.left) < 1 &&
        current.placement === nextPosition.placement
          ? current
          : nextPosition,
      );
    };

    const schedulePositionUpdate = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener('scroll', schedulePositionUpdate, { passive: true, capture: true });
    window.addEventListener('resize', schedulePositionUpdate, { passive: true });

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedulePositionUpdate);
    if (observer) {
      if (targetRef.current) observer.observe(targetRef.current);
      if (bubbleRef.current) observer.observe(bubbleRef.current);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedulePositionUpdate, true);
      window.removeEventListener('resize', schedulePositionUpdate);
      observer?.disconnect();
    };
  }, [cycle, targetRef, text, visible]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          ref={bubbleRef}
          key={`${gesture}-${cycle}`}
          className={`hero-portrait-bubble hero-portrait-bubble--${gesture} hero-portrait-bubble--${position.placement}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, scale: 0.78, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.84, y: -6 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          style={{ top: position.top, left: position.left }}
        >
          <span className="hero-portrait-bubble-surface-group" aria-hidden="true">
            <span className="hero-portrait-bubble-surface" />
            <span className="hero-portrait-bubble-tail" />
          </span>
          <span className="hero-portrait-bubble-text">{text}</span>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
