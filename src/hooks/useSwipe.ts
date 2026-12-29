import { useRef, useState, type PointerEvent } from 'react';

interface SwipeHandlers {
  offsetX: number;
  isDragging: boolean;
  pointerHandlers: {
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: PointerEvent<HTMLElement>) => void;
    onPointerUp: (e: PointerEvent<HTMLElement>) => void;
    onPointerCancel: () => void;
  };
}

/**
 * 1:1 finger-tracking horizontal swipe hook that preserves vertical scroll (pan-y).
 */
export function useSwipe(
  onSwipeRight: () => void,
  onSwipeLeft: () => void,
  threshold = 72,
): SwipeHandlers {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const lockedAxis = useRef<'x' | 'y' | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    startX.current = e.clientX;
    startY.current = e.clientY;
    lockedAxis.current = null;
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (startX.current === null || startY.current === null) return;
    const dx = e.clientX - startX.current;
    const dy = e.clientY - startY.current;

    if (lockedAxis.current === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        lockedAxis.current = 'y';
        return;
      }
      lockedAxis.current = 'x';
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture unsupported.
      }
    }

    if (lockedAxis.current === 'x') {
      // Soft rubber-band resistance beyond +/- 96px.
      const clamped =
        Math.abs(dx) > 96
          ? Math.sign(dx) * (96 + (Math.abs(dx) - 96) * 0.25)
          : dx;
      setOffsetX(clamped);
    }
  };

  const finish = () => {
    if (lockedAxis.current === 'x') {
      if (offsetX >= threshold) onSwipeRight();
      else if (offsetX <= -threshold) onSwipeLeft();
    }
    startX.current = null;
    startY.current = null;
    lockedAxis.current = null;
    setIsDragging(false);
    setOffsetX(0);
  };

  return {
    offsetX,
    isDragging,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finish,
      onPointerCancel: finish,
    },
  };
}
