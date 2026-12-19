import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';

export type ScrollGesture = 'idle' | 'hello' | 'bye' | 'welcome-again' | 'bye-again';

type Options = {
  helloStart?: number;
  byeStart?: number;
  belowStart?: number;
  holdMs?: number;
};

/**
 * Fires a 'hello' gesture when the target scrolls into view (from above or below),
 * and a 'bye' gesture when the user keeps scrolling past it.
 * Each gesture lasts `holdMs`, then returns to 'idle'.
 */
export function useScrollGesture(
  target: RefObject<HTMLElement | null>,
  { helloStart = 0.16, byeStart = 0.58, belowStart = 0.96, holdMs = 2200 }: Options = {},
) {
  const [gesture, setGesture] = useState<ScrollGesture>('idle');
  const [cycle, setCycle] = useState(0);
  const zoneRef = useRef<'above' | 'hello' | 'bye' | 'below'>('above');
  const hasEnteredRef = useRef(false);
  const hasLeftRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const trigger = useCallback(
    (next: Exclude<ScrollGesture, 'idle'>) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setGesture(next);
      setCycle((c) => c + 1);
      timerRef.current = window.setTimeout(() => {
        setGesture('idle');
        timerRef.current = null;
      }, holdMs);
    },
    [holdMs],
  );

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const zone = p < helloStart ? 'above' : p < byeStart ? 'hello' : p < belowStart ? 'bye' : 'below';
    const prev = zoneRef.current;
    if (zone === prev) return;
    zoneRef.current = zone;
    if (zone === 'hello') {
      trigger(hasEnteredRef.current ? 'welcome-again' : 'hello');
      hasEnteredRef.current = true;
    } else if ((zone === 'bye' || zone === 'below') && prev === 'hello') {
      trigger(hasLeftRef.current ? 'bye-again' : 'bye');
      hasLeftRef.current = true;
    } else if (zone === 'above' && prev === 'hello' && hasLeftRef.current) {
      trigger('bye-again');
    }
  });

  return { gesture, cycle };
}
