import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { RippleButton } from "./multi-type-ripple-buttons";

export interface PricingPlan {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  cta: string;
  isPopular?: boolean;
  accent?: string;
  onSelect?: () => void;
}

interface AnimatedGlassyPricingProps {
  plans: PricingPlan[];
  className?: string;
}

function PricingCard({ plan, index }: { plan: PricingPlan; index: number }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const accent = plan.accent ?? "#00E5A0";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({ x: dy * -8, y: dx * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHovered(false);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: hovered
          ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-6px)`
          : "perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: hovered
          ? "transform 0.1s ease-out"
          : "transform 0.5s cubic-bezier(.16,1,.3,1)",
        animationDelay: `${index * 120}ms`,
      }}
      className="pricing-glass-card relative flex flex-col rounded-2xl h-full"
    >
      {/* Glassmorphism background */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          background: plan.isPopular
            ? `linear-gradient(135deg, rgba(0,229,160,0.10) 0%, rgba(0,180,216,0.06) 100%)`
            : "rgba(17,24,39,0.65)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: plan.isPopular
            ? `1px solid rgba(0,229,160,0.35)`
            : "1px solid rgba(30,41,59,0.8)",
        }}
      />

      {/* Animated gradient orb behind popular card */}
      {plan.isPopular && (
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
          aria-hidden
        >
          <div
            className="pricing-orb absolute"
            style={{
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(0,229,160,0.18) 0%, transparent 70%)`,
              top: -80,
              right: -60,
            }}
          />
          <div
            className="pricing-orb-slow absolute"
            style={{
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(0,180,216,0.12) 0%, transparent 70%)`,
              bottom: -60,
              left: -40,
            }}
          />
        </div>
      )}

      {/* Shine streak on hover */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
        style={{
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.3s",
        }}
        aria-hidden
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full p-8">
        {/* Popular badge */}
        {plan.isPopular && (
          <div
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1 rounded-full text-xs font-bold whitespace-nowrap"
            style={{
              background: "linear-gradient(135deg, #00E5A0 0%, #00B4D8 100%)",
              color: "#0A0E17",
              boxShadow: "0 4px 20px rgba(0,229,160,0.4)",
            }}
          >
            ✦ Le plus populaire
          </div>
        )}

        {/* Plan name */}
        <div className="mb-6">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: accent }}
          >
            {plan.name}
          </p>
          {plan.description && (
            <p className="text-sm" style={{ color: "#94A3B8" }}>
              {plan.description}
            </p>
          )}
        </div>

        {/* Price */}
        <div className="mb-8 flex items-end gap-1">
          <span
            className="font-bold leading-none"
            style={{
              fontSize: "3rem",
              fontFamily: "'Space Mono', monospace",
              background: plan.isPopular
                ? "linear-gradient(135deg, #00E5A0 0%, #00B4D8 100%)"
                : "#E2E8F0",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {plan.price}
          </span>
          <span className="pb-2 text-sm" style={{ color: "#64748B" }}>
            {plan.period ?? "/mois"}
          </span>
        </div>

        {/* Divider */}
        <div
          className="mb-6 h-px"
          style={{
            background: plan.isPopular
              ? "linear-gradient(90deg, transparent, rgba(0,229,160,0.3), transparent)"
              : "rgba(30,41,59,0.8)",
          }}
        />

        {/* Features */}
        <ul className="flex flex-col gap-3 mb-8 flex-1">
          {plan.features.map((feat, i) => (
            <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "#CBD5E1" }}>
              <span
                className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center"
                style={{
                  background: `rgba(0,229,160,0.12)`,
                  border: `1px solid rgba(0,229,160,0.25)`,
                }}
              >
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4L3.5 6L6.5 2" stroke="#00E5A0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              {feat}
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        <RippleButton
          onClick={plan.onSelect}
          rippleColor={
            plan.isPopular ? "rgba(255,255,255,0.25)" : "rgba(0,229,160,0.2)"
          }
          className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
          style={
            plan.isPopular
              ? {
                  background: "linear-gradient(135deg, #00E5A0 0%, #00B4D8 100%)",
                  color: "#0A0E17",
                  boxShadow: hovered
                    ? "0 8px 32px rgba(0,229,160,0.45)"
                    : "0 4px 16px rgba(0,229,160,0.25)",
                }
              : {
                  background: "rgba(30,41,59,0.8)",
                  color: "#E2E8F0",
                  border: "1px solid rgba(30,41,59,1)",
                }
          }
        >
          {plan.cta}
        </RippleButton>
      </div>
    </div>
  );
}

export function AnimatedGlassyPricing({
  plans,
  className,
}: AnimatedGlassyPricingProps) {
  return (
    <div
      className={cn(
        "grid gap-6 w-full",
        plans.length === 3
          ? "grid-cols-1 md:grid-cols-3"
          : "grid-cols-1 md:grid-cols-2",
        className
      )}
    >
      {plans.map((plan, i) => (
        <PricingCard key={plan.name} plan={plan} index={i} />
      ))}
    </div>
  );
}
