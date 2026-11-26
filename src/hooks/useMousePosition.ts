import { useState, useEffect, RefObject } from "react";

export interface MousePosition {
  /** Absolute X within the element (px). -1000 when outside. */
  x: number;
  /** Absolute Y within the element (px). -1000 when outside. */
  y: number;
  /** Normalized X relative to element center, range -1 to 1 */
  relX: number;
  /** Normalized Y relative to element center, range -1 to 1 */
  relY: number;
}

/**
 * Tracks mouse position within a DOM element (or the window if no ref provided).
 * Resets to neutral on mouseleave.
 */
export function useMousePosition(
  ref?: RefObject<HTMLElement | null>
): MousePosition {
  const [pos, setPos] = useState<MousePosition>({
    x: -1000,
    y: -1000,
    relX: 0,
    relY: 0,
  });

  useEffect(() => {
    const el = ref?.current ?? null;

    const onMove = (e: MouseEvent) => {
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setPos({
          x,
          y,
          relX: (x - rect.width / 2) / (rect.width / 2),
          relY: (y - rect.height / 2) / (rect.height / 2),
        });
      } else {
        setPos({
          x: e.clientX,
          y: e.clientY,
          relX: (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2),
          relY: (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2),
        });
      }
    };

    const onLeave = () => {
      setPos({ x: -1000, y: -1000, relX: 0, relY: 0 });
    };

    const target: EventTarget = el ?? window;
    target.addEventListener("mousemove", onMove as EventListener);
    if (el) el.addEventListener("mouseleave", onLeave);

    return () => {
      target.removeEventListener("mousemove", onMove as EventListener);
      if (el) el.removeEventListener("mouseleave", onLeave);
    };
  }, [ref]);

  return pos;
}
