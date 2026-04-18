import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, Icons } from '../brand'
import Navbar from '../components/Navbar'
import { TextCursorProximity } from '../components/ui/text-cursor-proximity'
import Aurora from '../components/ui/aurora'

// ─── HELPERS ───
function AnimatedNumber({ target, suffix = "", duration = 1500 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const s = Date.now()
        const tick = () => {
          const p = Math.min((Date.now() - s) / duration, 1)
          setVal(Math.floor((1 - Math.pow(1 - p, 3)) * target))
          if (p < 1) requestAnimationFrame(tick)
        }
        tick()
      }
    }, { threshold: 0.5 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [target, duration])
  return <span ref={ref}>{val.toLocaleString("fr-FR")}{suffix}</span>
}

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null)
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true) }, { threshold: 0.15 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div ref={ref} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? "translateY(0)" : "translateY(32px)",
      transition: `opacity 0.7s ${delay}s cubic-bezier(.16,1,.3,1), transform 0.7s ${delay}s cubic-bezier(.16,1,.3,1)`,
    }}>{children}</div>
  )
}

function TypingEffect({ text }) {
  const [displayed, setDisplayed] = useState("")
  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      setDisplayed(text.slice(0, i + 1))
      i++
      if (i >= text.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [text])
  return <span>{displayed}<span style={{ opacity: displayed.length < text.length ? 1 : 0, borderRight: "2px solid #00E5A0", marginLeft: 1, animation: "blink 1s step-end infinite" }}>&nbsp;</span></span>
}

function ScoreRing({ score }) {
  const r = 38, circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score > 80 ? "#EF4444" : score > 50 ? "#F59E0B" : "#00E5A0"
  return (
    <div style={{ position: "relative", width: 100, height: 100, flexShrink: 0 }}>
      <svg width="100" height="100" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.16,1,.3,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: "1.3rem", color }}>{score}%</span>
        <span style={{ fontSize: "0.6rem", color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>IA</span>
      </div>
    </div>
  )
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: `1px solid ${BRAND.border}`, padding: "20px 0" }}>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "none", border: "none", color: BRAND.text, fontSize: "1.05rem",
        fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer", textAlign: "left", padding: 0,
      }}>
        {q}
        <span style={{ transform: open ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.3s", flexShrink: 0, marginLeft: 16, color: BRAND.accent }}>
          <Icons.ChevronDown />
        </span>
      </button>
      <div style={{ maxHeight: open ? 400 : 0, overflow: "hidden", transition: "max-height 0.4s cubic-bezier(.16,1,.3,1)" }}>
        <p style={{ color: BRAND.textMuted, marginTop: 12, lineHeight: 1.7, fontSize: "0.95rem" }}>{a}</p>
      </div>
    </div>
  )
}

// ─── PAGE ───
export default function Landing() {
  const [billingAnnual, setBillingAnnual] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const heroRef = useRef(null)

  const steps = [
    { icon: <Icons.Upload />, title: "Importez votre texte", desc: "Collez votre contenu ou importez via URL. PDF, Word, texte brut — tout passe." },
    { icon: <Icons.Cpu />, title: "Analyse algorithmique", desc: "Notre IA scanne chaque phrase, chaque pattern. Score de détection précis en quelques secondes." },
    { icon: <Icons.BarChart />, title: "Résultats détaillés", desc: "Score global, analyse par paragraphe, probabilité IA vs humain, interprétation claire." },
  ]

  const features = [
    { icon: <Icons.Eye />, title: "Détection IA", desc: "Identifie les textes générés par ChatGPT, Gemini, Claude et tous les LLMs du marché." },
    { icon: <Icons.Search />, title: "Analyse approfondie", desc: "Distingue la rédaction humaine, offshore, IA bien promptée vs IA brute." },
    { icon: <Icons.Shield />, title: "Anti-plagiat", desc: "Scan de plagiat intégré. Détecte le contenu dupliqué avant qu'il ne cause des dégâts." },
    { icon: <Icons.FileText />, title: "Analyse de documents", desc: "Upload PDF, Word, OpenOffice. Analyse page par page avec score détaillé." },
    { icon: <Icons.Target />, title: "Interprétation", desc: "Pas juste un score. Une interprétation basée sur des milliers d'analyses." },
    { icon: <Icons.Code />, title: "API disponible", desc: "Intégrez la détection dans vos outils. API REST documentée et prête à l'emploi." },
  ]

  const audiences = [
    { icon: <Icons.GraduationCap />, title: "Éducation", desc: "Vérifiez l'authenticité des travaux étudiants. Luttez contre la triche IA tout en encourageant un apprentissage éthique.", tags: ["Anti-triche", "Intégrité académique", "Gain de temps"] },
    { icon: <Icons.Target />, title: "SEO & Éditeurs", desc: "Publiez du contenu 100% humain pour éviter les pénalités Google. Vérifiez vos rédacteurs.", tags: ["Anti-pénalité", "Qualité contenu", "ROI rédactionnel"] },
    { icon: <Icons.BookOpen />, title: "Édition & Presse", desc: "Protégez vos droits d'auteur. Assurez-vous que les manuscrits soumis sont des œuvres authentiques.", tags: ["Droits d'auteur", "Authenticité", "Réputation"] },
    { icon: <Icons.Briefcase />, title: "Ressources Humaines", desc: "Détectez les CV et lettres de motivation générés par IA. Évaluez les compétences réelles.", tags: ["Recrutement", "Vérification", "Marque employeur"] },
  ]

  const plans = billingAnnual
    ? [
        { name: "Gratuit",  price: "0",       period: " FCFA/mois", sub: "Gratuit pour toujours", popular: false, features: ["5 analyses / jour", "Détection basique", "Résultats en 3s", "Interface web"] },
        { name: "Pro",      price: "13 900",  period: " FCFA/mois", sub: "facturé 166 800 FCFA/an (-21%)", popular: true,  features: ["Analyses illimitées", "Détection avancée GPT / Claude / Gemini", "Accès API REST", "Analyse PDF & Word", "Historique complet"] },
        { name: "Agence",   price: "47 900",  period: " FCFA/mois", sub: "facturé 574 800 FCFA/an (-20%)", popular: false, features: ["Multi-utilisateurs", "Rapports détaillés & exports", "Support prioritaire 24/7", "White-label", "Intégration SSO"] },
      ]
    : [
        { name: "Gratuit",  price: "0",       period: " FCFA/mois", sub: "", popular: false, features: ["5 analyses / jour", "Détection basique", "Résultats en 3s", "Interface web"] },
        { name: "Pro",      price: "17 900",  period: " FCFA/mois", sub: "", popular: true,  features: ["Analyses illimitées", "Détection avancée GPT / Claude / Gemini", "Accès API REST", "Analyse PDF & Word", "Historique complet"] },
        { name: "Agence",   price: "59 900",  period: " FCFA/mois", sub: "", popular: false, features: ["Multi-utilisateurs", "Rapports détaillés & exports", "Support prioritaire 24/7", "White-label", "Intégration SSO"] },
      ]

  const faqs = [
    { q: "Y a-t-il une version d'essai gratuite ?", a: "Pas de version gratuite en raison des coûts serveur, mais notre pack Découverte à 5 900 FCFA/mois vous permet de tester l'outil en profondeur." },
    { q: "Comment fonctionne le système de crédits ?", a: "1 crédit = 10 mots analysés. Un texte de 1000 mots consomme 100 crédits. Les crédits se renouvellent selon votre forfait." },
    { q: "Quelles IA sont détectées ?", a: "ChatGPT (GPT-3.5/4/4o), Claude, Gemini, Mistral, LLaMA et tous les principaux LLMs. Modèle mis à jour en continu." },
    { q: "L'outil fonctionne-t-il en d'autres langues ?", a: "Optimisé pour le français. Support anglais et espagnol en beta." },
    { q: "Comment interpréter les résultats ?", a: "Score global (0-100), verdict par paragraphe, et interprétation basée sur des milliers de scans. Plus c'est haut, plus c'est IA." },
    { q: "Les crédits expirent-ils ?", a: "Packs prépayés = à vie. Abonnements = renouvellement à chaque période de facturation." },
  ]

  const testimonials = [
    { name: "Aminata D.", role: "Directrice éditoriale", text: "On a découvert que 40% des textes livrés par un prestataire étaient du pur ChatGPT. L'outil nous a fait économiser des milliers d'euros.", rating: 5 },
    { name: "Marc T.", role: "Consultant SEO", text: "Indispensable dans mon workflow. Je vérifie chaque contenu avant publication. La détection est bluffante.", rating: 5 },
    { name: "Sophie L.", role: "Professeure de lettres", text: "Mes étudiants savent que je vérifie. Ça a changé la dynamique en classe. Moins de triche, plus d'efforts.", rating: 5 },
  ]

  return (
    <>
      <Navbar />

      {/* ═══ HERO ═══ */}
      <section ref={heroRef} style={{ position: "relative", paddingTop: 110, paddingBottom: 120, overflow: "hidden", minHeight: "100vh", display: "flex", alignItems: "center", background: "#080C14" }}>
        {/* Aurora WebGL background */}
        <Aurora
          colorStops={["#00E5A0", "#47226a", "#00E5A0"]}
          blend={0.81}
          amplitude={1.2}
          speed={0.5}
        />
        {/* Subtle dot grid on top of aurora */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(148,163,184,0.07) 1px, transparent 1px)", backgroundSize: "32px 32px", pointerEvents: "none" }} />
        {/* Bottom fade into page */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 180, background: "linear-gradient(to bottom, transparent, #0A0E17)", pointerEvents: "none" }} />

        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div className="hero-layout" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>

            {/* ── Left: Copy ── */}
            <div>
              <Reveal>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px 6px 8px", borderRadius: 50, border: `1px solid rgba(0,229,160,0.25)`, background: "rgba(0,229,160,0.04)", marginBottom: 28 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: BRAND.gradient, fontSize: "0.7rem" }}>🇸🇳</span>
                  <span style={{ fontSize: "0.8rem", color: BRAND.accent, fontWeight: 600 }}>Made in Sénégal</span>
                  <span style={{ width: 1, height: 14, background: BRAND.border }} />
                  <span style={{ fontSize: "0.8rem", color: BRAND.textMuted }}>Précision 98.7%</span>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <h1 className="hero-title" style={{ fontSize: "3.6rem", fontWeight: 700, lineHeight: 1.12, marginBottom: 24, letterSpacing: "-0.02em", display: "block" }}>
                  <TextCursorProximity
                    label="Détectez l'IA"
                    containerRef={heroRef}
                    radius={120}
                    falloff="gaussian"
                    color={{ from: "#FFFFFF", to: "#00E5A0" }}
                    textShadow={{ from: "none", to: "0 0 20px #00E5A0" }}
                    transform={{ from: "scale(1)", to: "scale(1.15)" }}
                    style={{ display: "block" }}
                  />
                  <span style={{ position: "relative", display: "block" }}>
                    <TextCursorProximity
                      label="avant tout le monde"
                      containerRef={heroRef}
                      radius={120}
                      falloff="gaussian"
                      color={{ from: "#FFFFFF", to: "#00E5A0" }}
                      textShadow={{ from: "none", to: "0 0 20px #00E5A0" }}
                      transform={{ from: "scale(1)", to: "scale(1.15)" }}
                    />
                    <svg style={{ position: "absolute", bottom: -4, left: 0, width: "100%" }} height="3" viewBox="0 0 200 3" preserveAspectRatio="none">
                      <path d="M0 1.5 Q50 0 100 1.5 Q150 3 200 1.5" stroke="url(#ul)" strokeWidth="2" fill="none"/>
                      <defs><linearGradient id="ul" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#00E5A0"/><stop offset="100%" stopColor="#00B4D8"/></linearGradient></defs>
                    </svg>
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={0.2}>
                <p style={{ fontSize: "1.15rem", color: BRAND.textMuted, maxWidth: 480, lineHeight: 1.75, marginBottom: 40 }}>
                  ChatGPT, Claude, Gemini — notre algorithme identifie chaque texte IA en quelques secondes. Résultats précis, interprétation claire.
                </p>
              </Reveal>

              <Reveal delay={0.3}>
                <div className="hero-buttons" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 48 }}>
                  <Link to="/detect" className="btn-primary" style={{ fontSize: "1rem", padding: "16px 36px", borderRadius: 10 }}>
                    Scanner un texte →
                  </Link>
                  <a href="#pricing" className="btn-outline" style={{ borderRadius: 10 }}>Voir les tarifs</a>
                </div>
              </Reveal>

              <Reveal delay={0.4}>
                <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: -8 }}>
                    {["A","B","C","D"].map((l, i) => (
                      <div key={l} style={{ width: 32, height: 32, borderRadius: "50%", background: `hsl(${i * 60 + 140},60%,40%)`, border: "2px solid #0A0E17", marginLeft: i > 0 ? -10 : 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, color: "white" }}>{l}</div>
                    ))}
                  </div>
                  <div>
                    <div style={{ display: "flex", gap: 2, marginBottom: 2 }}>{Array.from({length:5}).map((_,i)=><Icons.Star key={i}/>)}</div>
                    <span style={{ fontSize: "0.8rem", color: BRAND.textMuted }}>15 000+ professionnels nous font confiance</span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* ── Right: Live detection mockup ── */}
            <Reveal delay={0.25}>
              <div style={{ position: "relative" }}>
                {/* Glow behind card */}
                <div style={{ position: "absolute", inset: -30, background: "radial-gradient(ellipse, rgba(0,229,160,0.08) 0%, transparent 70%)", borderRadius: 32, pointerEvents: "none" }} />

                <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 20, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.5)" }}>
                  {/* Window chrome */}
                  <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BRAND.border}`, display: "flex", alignItems: "center", gap: 8, background: "rgba(17,24,39,0.8)" }}>
                    {["#FF5F57","#FFBD2E","#28CA41"].map((c,i) => <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />)}
                    <div style={{ flex: 1, textAlign: "center", fontSize: "0.78rem", color: BRAND.textMuted, fontFamily: "'Space Mono', monospace" }}>doroai — analyse en cours</div>
                  </div>

                  <div style={{ padding: 28 }}>
                    {/* Input block */}
                    <div style={{ background: "rgba(10,14,23,0.6)", border: `1px solid ${BRAND.border}`, borderRadius: 10, padding: 16, marginBottom: 20, fontSize: "0.82rem", color: BRAND.textMuted, lineHeight: 1.6, fontFamily: "'Space Mono', monospace", minHeight: 80 }}>
                      <TypingEffect text="Dans ce monde en constante évolution, l'intelligence artificielle transforme notre façon de travailler et de communiquer..." />
                    </div>

                    {/* Score ring + verdict */}
                    <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 20 }}>
                      <ScoreRing score={94} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 4 }}>Texte IA détecté</div>
                        <div style={{ fontSize: "0.82rem", color: BRAND.textMuted, lineHeight: 1.5 }}>Probabilité très élevée<br/>Modèle : GPT-4o</div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 8, padding: "4px 10px", borderRadius: 50, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>
                          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#EF4444" }} />
                          <span style={{ fontSize: "0.75rem", color: "#EF4444", fontWeight: 600 }}>IA — 94%</span>
                        </div>
                      </div>
                    </div>

                    {/* Paragraph breakdown */}
                    <div style={{ fontSize: "0.78rem", color: BRAND.textMuted, marginBottom: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Analyse par paragraphe</div>
                    {[
                      { label: "§1", pct: 94, color: "#EF4444" },
                      { label: "§2", pct: 61, color: "#F59E0B" },
                      { label: "§3", pct: 88, color: "#EF4444" },
                    ].map((bar) => (
                      <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <span style={{ width: 20, fontSize: "0.75rem", color: BRAND.textMuted, fontFamily: "'Space Mono', monospace" }}>{bar.label}</span>
                        <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                          <div style={{ width: `${bar.pct}%`, height: "100%", borderRadius: 3, background: bar.color, opacity: 0.8 }} />
                        </div>
                        <span style={{ width: 32, fontSize: "0.75rem", color: bar.color, fontWeight: 600, textAlign: "right" }}>{bar.pct}%</span>
                      </div>
                    ))}

                    <div style={{ marginTop: 20, padding: "12px 16px", borderRadius: 10, background: "rgba(0,229,160,0.05)", border: "1px solid rgba(0,229,160,0.15)", display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ color: BRAND.accent }}><Icons.Zap /></span>
                      <span style={{ fontSize: "0.82rem", color: BRAND.textMuted }}>Analyse complète en <strong style={{ color: BRAND.text }}>1.8s</strong> · 250 mots · 25 crédits</span>
                    </div>
                  </div>
                </div>

                {/* Floating badge */}
                <div style={{ position: "absolute", top: -16, right: -16, background: BRAND.gradient, borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 24px rgba(0,229,160,0.3)" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0A0E17", animation: "pulse 2s infinite" }} />
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0A0E17" }}>En direct</span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* ── Stats bar ── */}
          <Reveal delay={0.5}>
            <div style={{ marginTop: 80, paddingTop: 48, borderTop: `1px solid ${BRAND.border}` }}>
              <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 32, maxWidth: 900 }}>
                {[
                  { n: 98, suffix: ".7%", label: "Précision" },
                  { n: 2, suffix: "M+", label: "Textes analysés" },
                  { n: 15, suffix: "K+", label: "Utilisateurs" },
                  { n: 3, suffix: "s", label: "Temps moyen" },
                ].map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(0,229,160,0.06)", border: `1px solid rgba(0,229,160,0.15)`, flexShrink: 0 }} />
                    <div>
                      <div className="stat-number" style={{ fontSize: "1.8rem" }}><AnimatedNumber target={s.n} suffix={s.suffix} /></div>
                      <div style={{ color: BRAND.textMuted, fontSize: "0.8rem" }}>{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how" style={{ padding: "100px 0" }}>
        <div className="container">
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Comment ça marche</p>
              <h2 style={{ fontSize: "2.5rem", fontWeight: 700 }}>3 étapes. Résultat immédiat.</h2>
            </div>
          </Reveal>
          <div className="steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div style={{ textAlign: "center", padding: 32 }}>
                  <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(0,229,160,0.08)", border: "1px solid rgba(0,229,160,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: BRAND.accent, position: "relative" }}>
                    {step.icon}
                    <span style={{ position: "absolute", top: -4, right: -4, width: 24, height: 24, borderRadius: "50%", background: BRAND.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: BRAND.bg, fontFamily: "'Space Mono', monospace" }}>{i + 1}</span>
                  </div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ color: BRAND.textMuted, lineHeight: 1.7, fontSize: "0.95rem" }}>{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" style={{ padding: "100px 0", background: "linear-gradient(180deg, transparent, rgba(17,24,39,0.5))" }}>
        <div className="container">
          <Reveal><div style={{ textAlign: "center", marginBottom: 64 }}>
            <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Fonctionnalités</p>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 700 }}>Tout ce qu'il faut pour détecter l'IA</h2>
          </div></Reveal>
          <div className="features-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {features.map((f, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="feature-card">
                  <div style={{ color: BRAND.accent, marginBottom: 16 }}>{f.icon}</div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
                  <p style={{ color: BRAND.textMuted, lineHeight: 1.7, fontSize: "0.9rem" }}>{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section style={{ padding: "80px 0" }}>
        <div className="container">
          <Reveal><div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Témoignages</p>
            <h2 style={{ fontSize: "2rem", fontWeight: 700 }}>Ils nous font confiance</h2>
          </div></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 16, padding: 28 }}>
                  <div style={{ display: "flex", gap: 2, marginBottom: 16 }}>{Array.from({ length: t.rating }).map((_, j) => <Icons.Star key={j} />)}</div>
                  <p style={{ color: BRAND.textMuted, lineHeight: 1.7, fontSize: "0.95rem", marginBottom: 20, fontStyle: "italic" }}>"{t.text}"</p>
                  <div><div style={{ fontWeight: 600 }}>{t.name}</div><div style={{ color: BRAND.textMuted, fontSize: "0.82rem" }}>{t.role}</div></div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ AUDIENCE TABS ═══ */}
      <section id="audience" style={{ padding: "100px 0", background: "linear-gradient(180deg, transparent, rgba(17,24,39,0.5))" }}>
        <div className="container">
          <Reveal><div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Pour qui ?</p>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 700 }}>Adapté à vos besoins</h2>
          </div></Reveal>
          <Reveal delay={0.1}>
            <div className="tabs-row" style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 48, flexWrap: "wrap" }}>
              {audiences.map((a, i) => (
                <button key={i} className={`tab-btn ${activeTab === i ? "active" : ""}`} onClick={() => setActiveTab(i)}>{a.title}</button>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
              <div style={{ color: BRAND.accent, display: "flex", justifyContent: "center", marginBottom: 20 }}>{audiences[activeTab].icon}</div>
              <h3 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 16 }}>{audiences[activeTab].title}</h3>
              <p style={{ color: BRAND.textMuted, lineHeight: 1.8, fontSize: "1.05rem", marginBottom: 24 }}>{audiences[activeTab].desc}</p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                {audiences[activeTab].tags.map((tag, j) => (
                  <span key={j} style={{ padding: "6px 16px", borderRadius: 50, background: "rgba(0,229,160,0.08)", border: "1px solid rgba(0,229,160,0.2)", color: BRAND.accent, fontSize: "0.82rem", fontWeight: 500 }}>{tag}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" style={{ padding: "100px 0" }}>
        <div className="container">
          <Reveal><div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Tarifs</p>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 700 }}>Choisissez votre forfait</h2>
          </div></Reveal>
          <Reveal delay={0.1}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 48 }}>
              <span style={{ color: !billingAnnual ? BRAND.text : BRAND.textMuted, fontWeight: 500, fontSize: "0.95rem" }}>Mensuel</span>
              <div className={`toggle-track ${billingAnnual ? "active" : ""}`} onClick={() => setBillingAnnual(!billingAnnual)}>
                <div className="toggle-thumb" />
              </div>
              <span style={{ color: billingAnnual ? BRAND.text : BRAND.textMuted, fontWeight: 500, fontSize: "0.95rem" }}>
                Annuel <span style={{ color: BRAND.accent, fontWeight: 700, fontSize: "0.82rem" }}>-20%</span>
              </span>
            </div>
          </Reveal>
          <div className="pricing-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {plans.map((plan, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className={`pricing-card ${plan.popular ? "popular" : ""}`}>
                  {plan.popular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", padding: "4px 20px", borderRadius: 50, background: BRAND.gradient, color: BRAND.bg, fontSize: "0.75rem", fontWeight: 700 }}>Le plus populaire</div>}
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 4 }}>{plan.name}</h3>
                  <div style={{ marginBottom: 8, marginTop: 16 }}>
                    <span style={{ fontSize: "2.2rem", fontWeight: 700, fontFamily: "'Space Mono', monospace" }}>{plan.price}</span>
                    <span style={{ color: BRAND.textMuted, fontSize: "0.8rem" }}>{plan.period}</span>
                  </div>
                  {plan.sub && <p style={{ color: BRAND.textMuted, fontSize: "0.8rem", marginBottom: 8 }}>{plan.sub}</p>}
                  <Link to="/detect" className="btn-primary" style={{ display: "block", width: "100%", textAlign: "center", marginTop: 20, marginBottom: 24 }}>
                    {plan.name === "Gratuit" ? "Commencer gratuitement" : plan.name === "Pro" ? "Passer au Pro" : "Contacter l'équipe"}
                  </Link>
                  <div style={{ borderTop: `1px solid ${BRAND.border}`, paddingTop: 20 }}>
                    {plan.features.map((feat, j) => (
                      <div key={j} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, color: BRAND.textMuted, fontSize: "0.85rem" }}>
                        <span style={{ color: BRAND.accent }}><Icons.Check /></span>{feat}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" style={{ padding: "100px 0", background: "linear-gradient(180deg, transparent, rgba(17,24,39,0.5))" }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <Reveal><div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: BRAND.accent, fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>FAQ</p>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 700 }}>Questions fréquentes</h2>
          </div></Reveal>
          <Reveal delay={0.1}><div>{faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} />)}</div></Reveal>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section style={{ padding: "100px 0" }}>
        <div className="container">
          <Reveal>
            <div style={{ textAlign: "center", padding: "64px 40px", borderRadius: 24, background: "linear-gradient(135deg, rgba(0,229,160,0.08) 0%, rgba(0,180,216,0.08) 100%)", border: "1px solid rgba(0,229,160,0.15)" }}>
              <h2 style={{ fontSize: "2.2rem", fontWeight: 700, marginBottom: 16 }}>Prêt à voir à travers les lignes ?</h2>
              <p style={{ color: BRAND.textMuted, fontSize: "1.1rem", maxWidth: 500, margin: "0 auto 32px" }}>Rejoignez 15 000+ professionnels qui vérifient leurs contenus.</p>
              <Link to="/detect" className="btn-primary" style={{ fontSize: "1.05rem", padding: "16px 48px" }}>Scanner votre texte</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ borderTop: `1px solid ${BRAND.border}`, padding: "48px 0" }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: BRAND.gradient, display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Eye /></div>
            <span style={{ fontWeight: 700, fontFamily: "'Space Mono', monospace" }}>doroai</span>
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {["Mentions légales", "CGV", "Blog", "Contact"].map((l) => (
              <a key={l} href="#" className="nav-link" style={{ fontSize: "0.85rem" }}>{l}</a>
            ))}
          </div>
          <p style={{ color: BRAND.textMuted, fontSize: "0.8rem" }}>© 2026 doroai</p>
        </div>
      </footer>
    </>
  )
}
