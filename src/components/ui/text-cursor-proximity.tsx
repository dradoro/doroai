import React, { useRef, useCallback, useEffect, CSSProperties } from "react";
import { animate } from "motion";
import { useMousePositionRef } from "@/hooks/use-mouse-position-ref";

type Falloff = "linear" | "gaussian" | "exponential";

interface StyleInterpolation {
  from: string;
  to: string;
}

interface TextCursorProximityProps {
  /** The text to render — each character animates independently */
  label: string;
  /** CSS class applied to the outer wrapper */
  className?: string;
  /** Styles applied to the outer wrapper */
  style?: CSSProperties;
  /** Proximity radius in px — beyond this distance chars are at rest */
  radius?: number;
  /**
   * Falloff curve for the proximity influence:
   * - "linear"      → influence = 1 − d/r
   * - "gaussian"    → influence = e^(−d²/2σ²)  (σ = r/2)
   * - "exponential" → influence = (1 − d/r)²
   */
  falloff?: Falloff;
  /** `color` interpolation: { from: "#fff", to: "#00E5A0" } */
  color?: StyleInterpolation;
  /** `textShadow` interpolation */
  textShadow?: StyleInterpolation;
  /** `transform` interpolation e.g. { from: "scale(1)", to: "scale(1.15)" } */
  transform?: StyleInterpolation;
  /** Optional ref to a container element; mouse coords are relative to it */
  containerRef?: React.RefObject<HTMLElement | null>;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Parses a hex/rgb/rgba colour into [r, g, b, a] floats */
function parseColor(c: string): [number, number, number, number] {
  if (c.startsWith("#")) {
    const h = c.slice(1);
    const len = h.length;
    if (len === 3) {
      return [
        parseInt(h[0] + h[0], 16),
        parseInt(h[1] + h[1], 16),
        parseInt(h[2] + h[2], 16),
        255,
      ];
    }
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      255,
    ];
  }
  const m = c.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255, 255];
  return [m[0] ?? 255, m[1] ?? 255, m[2] ?? 255, (m[3] ?? 1) * (c.includes("rgba") ? 255 : 1)];
}

function lerpColor(from: string, to: string, t: number): string {
  const a = parseColor(from);
  const b = parseColor(to);
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return `rgb(${r},${g},${bl})`;
}

/** Computes proximity influence in [0, 1] given distance and radius */
function influence(distance: number, radius: number, falloff: Falloff): number {
  if (distance >= radius) return 0;
  const ratio = distance / radius;
  switch (falloff) {
    case "linear":
      return 1 - ratio;
    case "exponential":
      return (1 - ratio) ** 2;
    case "gaussian": {
      const sigma = radius / 2;
      return Math.exp(-(distance ** 2) / (2 * sigma ** 2));
    }
  }
}

export function TextCursorProximity({
  label,
  className,
  style,
  radius = 120,
  falloff = "gaussian",
  color,
  textShadow,
  transform,
  containerRef,
}: TextCursorProximityProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mouseRef = useMousePositionRef(containerRef);
  const rafRef = useRef<number>(0);
  // Track last influence per char to skip unchanged frames
  const lastInfluence = useRef<number[]>([]);

  const chars = Array.from(label);

  const tick = useCallback(() => {
    const mouse = mouseRef.current;

    chars.forEach((_, i) => {
      const el = charRefs.current[i];
      if (!el) return;

      const rect = el.getBoundingClientRect();

      // Centre of the character relative to viewport
      let cx = rect.left + rect.width / 2;
      let cy = rect.top + rect.height / 2;

      // If containerRef provided, mouse is already relative to container,
      // so we need char coords relative to container too
      if (containerRef?.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        cx -= containerRect.left;
        cy -= containerRect.top;
      }

      const dx = mouse.x - cx;
      const dy = mouse.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const inf = influence(dist, radius, falloff);

      // Skip update if influence hasn't changed meaningfully
      if (Math.abs((lastInfluence.current[i] ?? -1) - inf) < 0.005) return;
      lastInfluence.current[i] = inf;

      const styles: Record<string, string> = {};

      if (color) {
        styles.color = inf > 0 ? lerpColor(color.from, color.to, inf) : color.from;
      }
      if (textShadow) {
        styles.textShadow = inf > 0.01 ? textShadow.to : textShadow.from;
        // For smooth shadow opacity, blend the glow intensity
        if (inf > 0 && inf < 1) {
          // scale the shadow blur proportionally
          const shadowMatch = textShadow.to.match(/0 0 (\d+)px (.+)/);
          if (shadowMatch) {
            const blur = parseFloat(shadowMatch[1]) * inf;
            styles.textShadow = `0 0 ${blur.toFixed(1)}px ${shadowMatch[2]}`;
          }
        }
      }
      if (transform) {
        if (inf > 0) {
          const fromScale = parseFloat(transform.from.match(/scale\(([\d.]+)\)/)?.[1] ?? "1");
          const toScale = parseFloat(transform.to.match(/scale\(([\d.]+)\)/)?.[1] ?? "1");
          const s = lerp(fromScale, toScale, inf);
          styles.transform = `scale(${s.toFixed(4)})`;
        } else {
          styles.transform = transform.from;
        }
      }

      Object.assign(el.style, styles);
    });

    rafRef.current = requestAnimationFrame(tick);
  }, [chars.length, radius, falloff, color, textShadow, transform, containerRef]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);

  return (
    <span ref={wrapperRef} className={className} style={{ display: "inline", ...style }}>
      {chars.map((char, i) => (
        <span
          key={i}
          ref={(el) => { charRefs.current[i] = el; }}
          style={{
            display: "inline-block",
            color: color?.from,
            willChange: "color, text-shadow, transform",
            transition: "color 0.05s, text-shadow 0.05s, transform 0.05s",
            whiteSpace: char === " " ? "pre" : undefined,
          }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}
