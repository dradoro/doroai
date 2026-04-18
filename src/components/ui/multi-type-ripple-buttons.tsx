import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  rippleColor?: string;
  duration?: number;
  children: React.ReactNode;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function RippleButton({
  rippleColor = "rgba(255,255,255,0.35)",
  duration = 600,
  className,
  children,
  onClick,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  const addRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = nextId.current++;

    setRipples((prev) => [...prev, { id, x, y, size }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, duration);

    onClick?.(e);
  };

  return (
    <button
      {...props}
      onClick={addRipple}
      className={cn("relative overflow-hidden", className)}
    >
      {children}
      {ripples.map(({ id, x, y, size }) => (
        <span
          key={id}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: "50%",
            background: rippleColor,
            transform: "scale(0)",
            animation: `ripple-expand ${duration}ms ease-out forwards`,
            pointerEvents: "none",
          }}
        />
      ))}
    </button>
  );
}
