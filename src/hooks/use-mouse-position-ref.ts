import { useEffect, useRef } from "react";

export interface MousePosition {
  x: number;
  y: number;
}

/**
 * Returns a ref whose `.current` always holds the latest mouse position
 * relative to the viewport. Uses a ref (not state) so that mouse moves
 * never trigger re-renders.
 */
export function useMousePositionRef(containerRef?: React.RefObject<HTMLElement | null>) {
  const positionRef = useRef<MousePosition>({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef?.current) {
        const rect = containerRef.current.getBoundingClientRect();
        positionRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      } else {
        positionRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, [containerRef]);

  return positionRef;
}
