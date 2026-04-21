import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'

const BRAND = {
  bg: "#080C14",
  bgCard: "#0D121E",
  accent: "#00E5A0",
  accentBlue: "#00B4D8",
  text: "#E2E8F0",
  textMuted: "#64748B",
  border: "rgba(0,229,160,0.12)",
  gradient: "linear-gradient(135deg,#00E5A0,#00B4D8)",
}

// Données mock pour l'instant (avant Flutterwave)
const MOCK_STATS = {
  analyses: 12,
  credits: 850,
  creditsTotal: 1200,
  plan: "Abo Pack Découverte",
  avgScore: 64,
  joined: "18 avril 2026",
}

const MOCK_HISTORY = [
  { id: 1, date: "18 avr. 2026 03:49", score: 70, verdict: "Fortement IA", mots: 704, label: "Texte IA sur les technolo..." },
  { id: 2, date: "18 avr. 2026 03:43", score: 70, verdict: "Fortement IA", mots: 704, label: "L'intelligence artificielle..." },
  { id: 3, date: "18 avr. 2026 03:13", score: 0, verdict: "Probablement humain", mots: 72, label: "Franchement j'sais pas trop..." },
  { id: 4, date: "18 avr. 2026 03:12", score: 60, verdict: "Mixte / Suspect", mots: 62, label: "L'essor fulgurant des technolo..." },
  { id: 5, date: "18 avr. 2026 03:00", score: 36, verdict: "Mixte / Suspect", mots: 159, label: "L'intelligence artificielle tran..." },
]

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 16, padding: "24px 20px", flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: "0.78rem", color: BRAND.textMuted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
      <div style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "'Space Mono', monospace", color: color || BRAND.accent }}>{value}</div>
      {sub && <div style={{ fontSize: "0.78rem", color: BRAND.textMuted, marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function ScoreBadge({ score }) {
  const color = score > 60 ? "#EF4444" : score > 35 ? "#F59E0B" : "#00E5A0"
  const label = score > 60 ? "Fortement IA" : score > 35 ? "Mixte" : "Humain"
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 99, background: `${color}15`, border: `1px solid ${color}40`, color, fontSize: "0.75rem", fontWeight: 600 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block" }} />
      {label}
    </span>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate('/login')
      else setUser(data.user)
    })
  }, [navigate])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (!user) return null

  const creditsPercent = Math.round((MOCK_STATS.credits / MOCK_STATS.creditsTotal) * 100)
  const firstName = user.email?.split('@')[0] || 'Utilisateur'

  return (
    <>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .dash-card { animation: fadeIn 0.5s ease both; }
        .history-row:hover { background: rgba(0,229,160,0.04) !important; }
        .btn-logout:hover { background: rgba(239,68,68,0.08) !important; border-color: rgba(239,68,68,0.5) !important; }
      `}</style>

      <Navbar />

      <main style={{ minHeight: "100vh", background: BRAND.bg, color: BRAND.text, fontFamily: "'DM Sans', sans-serif", paddingTop: 100, paddingBottom: 60 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px" }}>

          {/* ── HEADER ── */}
          <div className="dash-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 4 }}>
                Bonjour, <span style={{ background: BRAND.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{firstName}</span> 👋
              </h1>
              <p style={{ color: BRAND.textMuted, fontSize: "0.88rem" }}>Membre depuis le {MOCK_STATS.joined} · {user.email}</p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <Link to="/detect" style={{ padding: "10px 24px", borderRadius: 10, background: BRAND.gradient, color: "#0A0E17", fontWeight: 700, fontSize: "0.88rem", textDecoration: "none" }}>
                + Nouvelle analyse
              </Link>
              <button onClick={handleLogout} className="btn-logout" style={{ padding: "10px 20px", borderRadius: 10, background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171", fontSize: "0.88rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                Déconnexion
              </button>
            </div>
          </div>

          {/* ── STATS ── */}
          <div className="dash-card" style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap", animationDelay: "0.1s" }}>
            <StatCard label="Analyses effectuées" value={MOCK_STATS.analyses} sub="ce mois-ci" />
            <StatCard label="Score IA moyen" value={`${MOCK_STATS.avgScore}/100`} sub="sur toutes vos analyses" color="#F59E0B" />
            <StatCard label="Crédits restants" value={MOCK_STATS.credits} sub={`/ ${MOCK_STATS.creditsTotal} crédits`} color={BRAND.accentBlue} />
            <StatCard label="Plan actif" value="Découverte" sub="3 780 FCFA/mois" color="#A78BFA" />
          </div>

          {/* ── CREDITS BAR ── */}
          <div className="dash-card" style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 16, padding: "20px 24px", marginBottom: 28, animationDelay: "0.15s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>Utilisation des crédits</span>
              <span style={{ fontSize: "0.88rem", color: BRAND.textMuted }}>{MOCK_STATS.credits} / {MOCK_STATS.creditsTotal}</span>
            </div>
            <div style={{ height: 8, background: "rgba(255,255,255,0.06)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${creditsPercent}%`, background: BRAND.gradient, borderRadius: 99, transition: "width 1s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
              <span style={{ fontSize: "0.78rem", color: BRAND.textMuted }}>{creditsPercent}% utilisés</span>
              <a href="/pricing" style={{ fontSize: "0.78rem", color: BRAND.accent, textDecoration: "none", fontWeight: 600 }}>Upgrader mon plan →</a>
            </div>
          </div>

          {/* ── HISTORIQUE ── */}
          <div className="dash-card" style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 16, overflow: "hidden", animationDelay: "0.2s" }}>
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${BRAND.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700 }}>Historique des analyses</h2>
              <span style={{ fontSize: "0.78rem", color: BRAND.textMuted }}>{MOCK_HISTORY.length} analyses</span>
            </div>

            {MOCK_HISTORY.map((item, i) => (
              <div key={item.id} className="history-row" style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 24px", borderBottom: i < MOCK_HISTORY.length - 1 ? `1px solid ${BRAND.border}` : "none", transition: "background 0.2s", cursor: "pointer" }}>
                {/* Score circle */}
                <div style={{ width: 44, height: 44, borderRadius: "50%", border: `2px solid ${item.score > 60 ? "#EF4444" : item.score > 35 ? "#F59E0B" : "#00E5A0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, fontFamily: "'Space Mono', monospace", color: item.score > 60 ? "#EF4444" : item.score > 35 ? "#F59E0B" : "#00E5A0" }}>{item.score}</span>
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</div>
                  <div style={{ fontSize: "0.78rem", color: BRAND.textMuted }}>{item.date} · {item.mots} mots</div>
                </div>
                {/* Badge */}
                <ScoreBadge score={item.score} />
              </div>
            ))}

            <div style={{ padding: "16px 24px", textAlign: "center" }}>
              <a href="/detect" style={{ fontSize: "0.85rem", color: BRAND.accent, textDecoration: "none", fontWeight: 600 }}>+ Lancer une nouvelle analyse</a>
            </div>
          </div>

        </div>
      </main>
    </>
  )
}
