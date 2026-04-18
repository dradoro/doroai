import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
}

interface NavbarProps {
  items: NavItem[];
}

// ─── Tubelight indicator ──────────────────────────────────────────────────────

function TubelightNav({ items }: { items: NavItem[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const el = itemRefs.current[activeIdx];
    if (!el) return;
    const parent = el.parentElement!;
    const parentRect = parent.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    setIndicatorStyle({
      left: rect.left - parentRect.left,
      width: rect.width,
    });
  }, [activeIdx]);

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 4 }}>
      {/* Sliding pill indicator */}
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          height: "100%",
          borderRadius: 9999,
          pointerEvents: "none",
          background: "rgba(0,229,160,0.10)",
          boxShadow: "0 0 14px 2px rgba(0,229,160,0.18)",
        }}
        animate={{ left: indicatorStyle.left, width: indicatorStyle.width }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
      />

      {items.map((item, i) => {
        const isActive = activeIdx === i;
        const isHash = item.href.startsWith("#") || item.href.includes("#");
        const commonProps = {
          ref: (el: HTMLAnchorElement | null) => { itemRefs.current[i] = el; },
          onClick: () => setActiveIdx(i),
          style: {
            position: "relative" as const,
            zIndex: 10,
            padding: "7px 14px",
            borderRadius: 9999,
            fontSize: "0.82rem",
            fontWeight: 500,
            whiteSpace: "nowrap" as const,
            textDecoration: "none",
            color: isActive ? "#00E5A0" : "#94A3B8",
            transition: "color 0.2s",
          },
          onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement>) => {
            if (!isActive) e.currentTarget.style.color = "#E2E8F0";
          },
          onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement>) => {
            if (!isActive) e.currentTarget.style.color = "#94A3B8";
          },
        };

        return isHash ? (
          <a key={item.href} href={item.href} {...commonProps}>{item.label}</a>
        ) : (
          <Link key={item.href} to={item.href} {...commonProps}>{item.label}</Link>
        );
      })}
    </div>
  );
}

// ─── Mobile menu ──────────────────────────────────────────────────────────────

function MobileMenu({
  items,
  open,
  onClose,
}: {
  items: NavItem[];
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "calc(100vw - 32px)",
            maxWidth: 420,
            background: "rgba(13,18,30,0.97)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(0,229,160,0.13)",
            borderRadius: 16,
            padding: "16px",
            zIndex: 200,
            boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          }}
        >
          <nav style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 14 }}>
            {items.map((item) => {
              const isHash = item.href.startsWith("#") || item.href.includes("#");
              const cls = {
                display: "block",
                padding: "11px 14px",
                borderRadius: 10,
                fontSize: "0.92rem",
                fontWeight: 500,
                color: "#94A3B8",
                transition: "background 0.15s, color 0.15s",
                cursor: "pointer",
              } as React.CSSProperties;

              return isHash ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  style={cls}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.07)"; (e.currentTarget as HTMLElement).style.color = "#E2E8F0"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#94A3B8"; }}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  style={cls}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(0,229,160,0.07)"; (e.currentTarget as HTMLElement).style.color = "#E2E8F0"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#94A3B8"; }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 12, borderTop: "1px solid rgba(30,41,59,0.8)" }}>
            <Link
              to="/login"
              onClick={onClose}
              style={{
                display: "block", textAlign: "center", padding: "11px",
                borderRadius: 10, fontSize: "0.9rem", fontWeight: 600,
                color: "#00E5A0", border: "1px solid rgba(0,229,160,0.3)",
                background: "rgba(0,229,160,0.06)",
              }}
            >
              Se connecter
            </Link>
            <Link
              to="/detect"
              onClick={onClose}
              style={{
                display: "block", textAlign: "center", padding: "11px",
                borderRadius: 10, fontSize: "0.9rem", fontWeight: 700,
                background: "linear-gradient(135deg,#00E5A0,#00B4D8)",
                color: "#0A0E17",
              }}
            >
              Détecter l'IA
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navItems: NavItem[] = isHome
    ? [
        { label: "Comment ça marche", href: "#how" },
        { label: "Fonctionnalités", href: "#features" },
        { label: "Pour qui ?", href: "#audience" },
        { label: "Tarifs", href: "#pricing" },
        { label: "FAQ", href: "#faq" },
      ]
    : [
        { label: "Accueil", href: "/" },
        { label: "Tarifs", href: "/#pricing" },
        { label: "FAQ", href: "/#faq" },
      ];

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: "flex",
        justifyContent: "center",
        padding: "14px 16px 0",
        pointerEvents: "none",
      }}
    >
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{
          pointerEvents: "auto",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          width: "100%",
          maxWidth: 1160,
          height: 56,
          padding: "0 12px 0 16px",
          borderRadius: 9999,
          background: scrolled
            ? "rgba(10,14,23,0.92)"
            : "rgba(10,14,23,0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: scrolled
            ? "1px solid rgba(0,229,160,0.18)"
            : "1px solid rgba(30,41,59,0.7)",
          boxShadow: scrolled
            ? "0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,229,160,0.06) inset"
            : "0 4px 16px rgba(0,0,0,0.2)",
          transition: "background 0.3s, border-color 0.3s, box-shadow 0.3s",
        }}
      >
        {/* ── Logo ── */}
        <Link
          to="/"
          style={{
            display: "flex", alignItems: "center", gap: 9,
            flexShrink: 0, textDecoration: "none",
          }}
        >
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "linear-gradient(135deg,#00E5A0,#00B4D8)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,229,160,0.28)",
          }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#0A0E17" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <span style={{
            fontFamily: "'Space Mono',monospace", fontWeight: 700,
            fontSize: "1rem", color: "#E2E8F0", letterSpacing: "0.01em",
          }}>
            doroai
          </span>
        </Link>

        {/* ── Desktop tubelight nav ── */}
        <div className="desktop-nav" style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <TubelightNav items={navItems} />
        </div>

        {/* ── CTA buttons ── */}
        <div
          className="desktop-nav"
          style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}
        >
          <Link
            to="/login"
            style={{
              padding: "8px 16px", borderRadius: 9999, fontSize: "0.82rem",
              fontWeight: 600, color: "#94A3B8", textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "#E2E8F0")}
            onMouseLeave={e => (e.currentTarget.style.color = "#94A3B8")}
          >
            Se connecter
          </Link>
          <Link
            to="/detect"
            style={{
              padding: "8px 20px", borderRadius: 9999, fontSize: "0.82rem",
              fontWeight: 700, color: "#0A0E17", textDecoration: "none",
              background: "linear-gradient(135deg,#00E5A0,#00B4D8)",
              boxShadow: "0 4px 14px rgba(0,229,160,0.28)",
              transition: "box-shadow 0.2s, opacity 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,229,160,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,229,160,0.28)"; }}
          >
            Détecter l'IA
          </Link>
        </div>

        {/* ── Mobile hamburger ── */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(o => !o)}
          style={{
            display: "none", alignItems: "center", justifyContent: "center",
            width: 36, height: 36, borderRadius: 9999,
            background: mobileOpen ? "rgba(0,229,160,0.1)" : "transparent",
            border: "1px solid rgba(30,41,59,0.8)",
            cursor: "pointer", color: "#E2E8F0",
            transition: "background 0.2s",
          }}
          aria-label={mobileOpen ? "Fermer" : "Menu"}
        >
          <motion.div
            animate={{ rotate: mobileOpen ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            {mobileOpen ? (
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            ) : (
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            )}
          </motion.div>
        </button>

        {/* ── Mobile dropdown ── */}
        <MobileMenu items={navItems} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      </motion.nav>
    </div>
  );
}
