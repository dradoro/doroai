import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, Icons } from '../brand'
import Navbar from '../components/Navbar'
import { jsPDF } from 'jspdf'
import { extractTextFromFile } from '../utils/extractText'
import { detectAI } from '../utils/detectAI'

// ─── PDF REPORT GENERATOR ───
function generatePDFReport(result, text, wordCount) {
  const doc = new jsPDF('p', 'mm', 'a4')
  const W = 210
  const margin = 20
  const contentW = W - margin * 2
  let y = 0

  const colors = {
    bg: [10, 14, 23],
    accent: [0, 229, 160],
    accentBlue: [0, 180, 216],
    text: [226, 232, 240],
    muted: [148, 163, 184],
    red: [239, 68, 68],
    yellow: [245, 158, 11],
    green: [0, 229, 160],
    cardBg: [17, 24, 39],
    border: [30, 41, 59],
  }

  const scoreColor = result.score > 60 ? colors.red : result.score > 35 ? colors.yellow : colors.green
  const verdict = result.score > 60 ? "Fortement IA" : result.score > 35 ? "Mixte / Suspect" : "Probablement humain"
  const now = new Date()
  const dateStr = now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const reportId = `DOR-${Date.now().toString(36).toUpperCase()}`

  // ─── FULL PAGE BACKGROUND ───
  doc.setFillColor(...colors.bg)
  doc.rect(0, 0, W, 297, 'F')

  // ─── HEADER BAR ───
  doc.setFillColor(...colors.cardBg)
  doc.rect(0, 0, W, 42, 'F')

  // Accent gradient line top
  const gradSteps = 50
  for (let i = 0; i < gradSteps; i++) {
    const ratio = i / gradSteps
    const r = Math.round(colors.accent[0] + (colors.accentBlue[0] - colors.accent[0]) * ratio)
    const g = Math.round(colors.accent[1] + (colors.accentBlue[1] - colors.accent[1]) * ratio)
    const b = Math.round(colors.accent[2] + (colors.accentBlue[2] - colors.accent[2]) * ratio)
    doc.setFillColor(r, g, b)
    doc.rect((W / gradSteps) * i, 0, W / gradSteps + 0.5, 3, 'F')
  }

  // Logo circle
  doc.setFillColor(...colors.accent)
  doc.circle(margin + 8, 22, 8, 'F')
  doc.setFillColor(...colors.bg)
  doc.circle(margin + 8, 22, 4, 'F')
  doc.setFillColor(...colors.accent)
  doc.circle(margin + 8, 22, 2, 'F')

  // Brand name
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(...colors.text)
  doc.text('doroai', margin + 20, 25)

  // Report label
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...colors.muted)
  doc.text("Rapport d'analyse IA", W - margin, 18, { align: 'right' })
  doc.setFontSize(8)
  doc.text(`ID: ${reportId}`, W - margin, 24, { align: 'right' })
  doc.text(dateStr, W - margin, 30, { align: 'right' })

  y = 55

  // ─── TITLE ───
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...colors.text)
  doc.text("Rapport de detection d'IA", margin, y)
  y += 10

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...colors.muted)
  doc.text("Analyse automatique du contenu textuel par l'algorithme doroai", margin, y)
  y += 14

  // ─── SCORE CARD ───
  doc.setFillColor(...colors.cardBg)
  doc.roundedRect(margin, y, contentW, 52, 4, 4, 'F')

  // Score border indicator
  doc.setFillColor(...scoreColor)
  doc.rect(margin, y, 4, 52, 'F')

  // Score number
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(42)
  doc.setTextColor(...scoreColor)
  doc.text(`${result.score}`, margin + 20, y + 32)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(14)
  doc.setTextColor(...colors.muted)
  doc.text('/100', margin + 48, y + 32)

  // Verdict badge
  doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2])
  const verdictX = margin + 72
  doc.roundedRect(verdictX, y + 12, doc.getTextWidth(verdict) + 16, 12, 3, 3, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...colors.bg)
  doc.text(verdict, verdictX + 8, y + 20)

  // Stats row
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...colors.muted)
  const statsX = verdictX
  doc.text(`Mots analyses: ${result.wordCount || wordCount}`, statsX, y + 36)
  doc.text(`Paragraphes: ${result.paragraphs?.length || '-'}`, statsX + 50, y + 36)
  doc.text(`Confiance: ${result.confidence || 85}%`, statsX + 100, y + 36)

  y += 62

  // ─── INTERPRETATION ───
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...colors.accent)
  doc.text('Interpretation', margin, y)
  y += 7

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...colors.text)
  const interpLines = doc.splitTextToSize(result.interpretation || '', contentW)
  doc.text(interpLines, margin, y)
  y += interpLines.length * 5 + 10

  // ─── PARAGRAPH BREAKDOWN ───
  if (result.paragraphs && result.paragraphs.length > 0) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(...colors.accent)
    doc.text('Analyse par paragraphe', margin, y)
    y += 8

    result.paragraphs.forEach((p, i) => {
      const pColor = p.score > 60 ? colors.red : p.score > 35 ? colors.yellow : colors.green
      const pText = (p.text || '').slice(0, 120) + (p.text?.length > 120 ? '...' : '')
      const pLines = doc.splitTextToSize(pText, contentW - 30)
      const blockH = Math.max(24, 12 + pLines.length * 4.5 + (p.reason ? 8 : 0))

      // Check page break
      if (y + blockH > 270) {
        addFooter(doc, W, margin, colors, reportId)
        doc.addPage()
        doc.setFillColor(...colors.bg)
        doc.rect(0, 0, W, 297, 'F')
        y = 20
      }

      // Card bg
      doc.setFillColor(...colors.cardBg)
      doc.roundedRect(margin, y, contentW, blockH, 3, 3, 'F')

      // Left border color
      doc.setFillColor(...pColor)
      doc.rect(margin, y, 3, blockH, 'F')

      // Paragraph header
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(...colors.muted)
      doc.text(`Paragraphe ${i + 1}`, margin + 8, y + 6)

      // Score
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(...pColor)
      doc.text(`${p.score}% IA`, W - margin - 5, y + 6, { align: 'right' })

      // Text excerpt
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(...colors.muted)
      doc.text(pLines, margin + 8, y + 13)

      // Reason
      if (p.reason) {
        doc.setFont('helvetica', 'italic')
        doc.setFontSize(7.5)
        doc.setTextColor(...pColor)
        const reasonLines = doc.splitTextToSize(p.reason, contentW - 30)
        doc.text(reasonLines, margin + 8, y + 13 + pLines.length * 4.5 + 2)
      }

      y += blockH + 4
    })
  }

  // ─── ANALYZED TEXT EXCERPT ───
  if (y + 40 < 250) {
    y += 6
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(...colors.accent)
    doc.text('Extrait du texte analyse', margin, y)
    y += 7

    doc.setFillColor(...colors.cardBg)
    const excerpt = text.slice(0, 600) + (text.length > 600 ? '...' : '')
    const excerptLines = doc.splitTextToSize(excerpt, contentW - 10)
    const excerptH = Math.min(excerptLines.length * 4.5 + 10, 60)
    doc.roundedRect(margin, y, contentW, excerptH, 3, 3, 'F')

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...colors.muted)
    doc.text(excerptLines.slice(0, 12), margin + 5, y + 6)
    y += excerptH + 6
  }

  // ─── FOOTER ───
  addFooter(doc, W, margin, colors, reportId)

  // ─── SAVE ───
  doc.save(`doroai-rapport-${reportId}.pdf`)
}

function addFooter(doc, W, margin, colors, reportId) {
  const footerY = 280

  // Gradient separator
  for (let i = 0; i < 50; i++) {
    const ratio = i / 50
    const r = Math.round(colors.accent[0] + (colors.accentBlue[0] - colors.accent[0]) * ratio)
    const g = Math.round(colors.accent[1] + (colors.accentBlue[1] - colors.accent[1]) * ratio)
    const b = Math.round(colors.accent[2] + (colors.accentBlue[2] - colors.accent[2]) * ratio)
    doc.setFillColor(r, g, b)
    doc.rect(margin + ((W - margin * 2) / 50) * i, footerY, (W - margin * 2) / 50 + 0.5, 0.5, 'F')
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(...colors.muted)
  doc.text("doroai - Detecteur d'IA Made in Senegal", margin, footerY + 5)
  doc.text('Ce rapport est genere automatiquement. Les resultats sont indicatifs et doivent etre completes par une analyse humaine.', margin, footerY + 9)
  doc.text(`Rapport ${reportId}`, W - margin, footerY + 5, { align: 'right' })
  doc.text('doroai.com', W - margin, footerY + 9, { align: 'right' })
}

// ─── SCORE GAUGE ───
function ScoreGauge({ score }) {
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score > 60 ? "#EF4444" : score > 35 ? "#F59E0B" : "#00E5A0"
  const verdict = score > 60 ? "Fortement IA" : score > 35 ? "Mixte / Suspect" : "Probablement humain"

  return (
    <div style={{ textAlign: "center" }}>
      <svg width="200" height="200" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r={radius} fill="none" stroke={BRAND.border} strokeWidth="10" />
        <circle cx="100" cy="100" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 100 100)"
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(.16,1,.3,1)" }}
        />
        <text x="100" y="90" textAnchor="middle" fill={color} fontSize="42" fontWeight="700" fontFamily="'Space Mono', monospace">{score}</text>
        <text x="100" y="115" textAnchor="middle" fill={BRAND.textMuted} fontSize="13" fontFamily="'DM Sans', sans-serif">/ 100</text>
      </svg>
      <div style={{ marginTop: 12 }}>
        <span style={{ display: "inline-block", padding: "6px 20px", borderRadius: 50, background: `${color}15`, border: `1px solid ${color}40`, color, fontSize: "0.9rem", fontWeight: 600 }}>{verdict}</span>
      </div>
    </div>
  )
}

// ─── PARAGRAPH ANALYSIS ───
function ParagraphBreakdown({ paragraphs }) {
  return (
    <div style={{ marginTop: 32 }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <Icons.FileText /> Analyse par paragraphe
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {paragraphs.map((p, i) => {
          const color = p.score > 60 ? "#EF4444" : p.score > 35 ? "#F59E0B" : "#00E5A0"
          return (
            <div key={i} style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 12, padding: "16px 20px", borderLeft: `3px solid ${color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: "0.82rem", color: BRAND.textMuted, fontWeight: 500 }}>Paragraphe {i + 1}</span>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color, fontFamily: "'Space Mono', monospace" }}>{p.score}% IA</span>
              </div>
              <p style={{ fontSize: "0.88rem", color: BRAND.textMuted, lineHeight: 1.6 }}>
                {p.text.length > 200 ? p.text.slice(0, 200) + "..." : p.text}
              </p>
              {p.reason && <p style={{ fontSize: "0.8rem", color, marginTop: 8, fontStyle: "italic" }}>{p.reason}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── SMALL ICONS ───
function DownloadIcon() {
  return <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
}
function ShareIcon() {
  return <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
}

// ─── MAIN PAGE ───
export default function Detect() {
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [pdfGenerating, setPdfGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const [fileLoading, setFileLoading] = useState(false)
  const [fileName, setFileName] = useState('')

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0

  async function handleAnalyze() {
    if (wordCount < 50) { setError("Minimum 50 mots pour une analyse fiable."); return }
    if (wordCount > 5000) { setError("Maximum 5000 mots par analyse."); return }
    setError(""); setLoading(true); setResult(null)
    try {
      await new Promise(r => setTimeout(r, 800))
      const data = detectAI(text)
      setResult(data)
    } catch (err) { setError(err.message || "Erreur d'analyse.") }
    finally { setLoading(false) }
  }

  function handleClear() { setText(""); setResult(null); setError(""); setCopied(false); textareaRef.current?.focus() }

  function handleDownloadPDF() {
    setPdfGenerating(true)
    setTimeout(() => {
      try { generatePDFReport(result, text, wordCount) }
      catch (err) { console.error("PDF error:", err); setError("Erreur lors de la generation du PDF.") }
      setPdfGenerating(false)
    }, 100)
  }

  function handleCopyReport() {
    const divider = '─'.repeat(40)
    const report = `DOROAI — Rapport d'analyse IA\n${'═'.repeat(40)}\n\nDate : ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}\n\nScore global : ${result.score}/100\nVerdict : ${result.score > 60 ? "Fortement IA" : result.score > 35 ? "Mixte / Suspect" : "Probablement humain"}\nConfiance : ${result.confidence || 85}%\nMots : ${result.wordCount || wordCount}\n\n${divider}\nINTERPRETATION\n${divider}\n${result.interpretation}\n\n${divider}\nDETAIL PAR PARAGRAPHE\n${divider}${result.paragraphs?.map((p, i) => `\n\n§${i + 1} — ${p.score}% IA\n${p.reason || ""}\n"${(p.text || "").slice(0, 150)}..."`).join("") || ""}\n\n${'═'.repeat(40)}\ndoroai — Detecteur d'IA Made in Senegal`
    navigator.clipboard.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  async function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    setFileLoading(true)
    setFileName(file.name)
    setError('')
    try {
      const extracted = await extractTextFromFile(file)
      setText(extracted)
    } catch (err) {
      setError(err.message)
    } finally {
      setFileLoading(false)
    }
  }

  function handlePasteExample() {
    setText(`L'intelligence artificielle transforme profondement notre societe contemporaine, redefinissant les contours de nombreux secteurs d'activite. Dans le domaine de la sante, les algorithmes de deep learning permettent desormais de detecter certaines pathologies avec une precision remarquable, surpassant parfois les diagnostics humains. Cette revolution technologique souleve neanmoins des questions ethiques fondamentales sur la place de l'humain dans les processus decisionnels.

Par ailleurs, le secteur educatif connait une mutation sans precedent avec l'emergence d'outils pedagogiques intelligents capables de s'adapter au rythme d'apprentissage de chaque eleve. Les enseignants se trouvent ainsi confrontes a un nouveau paradigme ou leur role evolue de celui de transmetteur de connaissances a celui de facilitateur d'apprentissage.

Moi personnellement je pense que c'est un sujet complexe. J'ai passe des annees a etudier ces questions et franchement, y'a pas de reponse simple. Mon pote Karim qui bosse dans la tech me dit souvent que les gens paniquent pour rien, mais je suis pas totalement d'accord avec lui sur ce point.`)
  }

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        @keyframes popIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .detect-textarea { width: 100%; min-height: 280px; background: ${BRAND.bgCard}; border: 1.5px solid ${BRAND.border}; border-radius: 16px; padding: 24px; color: ${BRAND.text}; font-family: 'DM Sans', sans-serif; font-size: 0.95rem; line-height: 1.8; resize: vertical; outline: none; transition: border-color 0.3s; }
        .detect-textarea:focus { border-color: ${BRAND.accent}; }
        .detect-textarea::placeholder { color: ${BRAND.textMuted}; }
        .action-btn { display: flex; align-items: center; gap: 8; padding: 12px 28px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.3s; border: none; }
        .action-btn:hover { transform: translateY(-2px); }
        .action-btn-pdf { background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%); color: white; }
        .action-btn-pdf:hover { box-shadow: 0 8px 25px rgba(239,68,68,0.3); }
        .action-btn-copy { background: transparent; color: ${BRAND.accent}; border: 1.5px solid ${BRAND.accent} !important; }
        .action-btn-copy:hover { background: rgba(0,229,160,0.08); }
        .action-btn-new { background: linear-gradient(135deg, #00E5A0 0%, #00B4D8 100%); color: #0A0E17; }
        .action-btn-new:hover { box-shadow: 0 8px 25px rgba(0,229,160,0.25); }
        @media (max-width: 768px) { .detect-layout { grid-template-columns: 1fr !important; } .actions-row { flex-direction: column !important; } .actions-row .action-btn { width: 100%; justify-content: center; } }
      `}</style>

      <Navbar />

      <section style={{ paddingTop: 110, paddingBottom: 80, minHeight: "100vh" }}>
        <div className="container" style={{ maxWidth: 1000 }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h1 style={{ fontSize: "2.2rem", fontWeight: 700, marginBottom: 12 }}>
              <span style={{ background: BRAND.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Scanner</span> votre texte
            </h1>
            <p style={{ color: BRAND.textMuted, fontSize: "1rem" }}>Collez votre contenu ci-dessous. Minimum 50 mots pour une analyse fiable.</p>
          </div>

          <div style={{ marginBottom: 32 }}>
            <textarea ref={textareaRef} className="detect-textarea" placeholder="Collez votre texte ici pour verifier s'il a ete genere par une IA..." value={text} onChange={(e) => setText(e.target.value)} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <span style={{ color: wordCount < 50 ? "#EF4444" : BRAND.accent, fontSize: "0.85rem", fontFamily: "'Space Mono', monospace", fontWeight: 600 }}>{wordCount} mot{wordCount > 1 ? "s" : ""}</span>
                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: "none" }} />
                <button onClick={() => fileInputRef.current?.click()} style={{ background: "none", border: `1px solid ${BRAND.border}`, borderRadius: 8, padding: "6px 14px", color: BRAND.textMuted, cursor: "pointer", fontSize: "0.8rem", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = BRAND.accent; e.currentTarget.style.color = BRAND.accent }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = BRAND.border; e.currentTarget.style.color = BRAND.textMuted }}>
                  {fileLoading ? "Extraction..." : fileName ? `📄 ${fileName.slice(0, 20)}...` : "📎 Importer PDF / Word"}
                </button>
                <button onClick={handlePasteExample} style={{ background: "none", border: `1px solid ${BRAND.border}`, borderRadius: 8, padding: "6px 14px", color: BRAND.textMuted, cursor: "pointer", fontSize: "0.8rem", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}
                  onMouseEnter={(e) => { e.target.style.borderColor = BRAND.accent; e.target.style.color = BRAND.accent }}
                  onMouseLeave={(e) => { e.target.style.borderColor = BRAND.border; e.target.style.color = BRAND.textMuted }}>
                  Exemple de texte
                </button>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                {text && <button onClick={handleClear} className="btn-outline" style={{ padding: "10px 24px", fontSize: "0.9rem" }}>Effacer</button>}
                <button onClick={handleAnalyze} disabled={loading || wordCount < 50} className="btn-primary"
                  style={{ padding: "10px 32px", fontSize: "0.9rem", opacity: loading || wordCount < 50 ? 0.5 : 1, cursor: loading || wordCount < 50 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  {loading ? <><Icons.Loader /> Analyse en cours...</> : <><Icons.Search /> Analyser</>}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 20px", borderRadius: 12, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444", marginBottom: 32, fontSize: "0.9rem" }}>
              <Icons.AlertTriangle /> {error}
            </div>
          )}

          {loading && (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ animation: "pulse 1.5s infinite", marginBottom: 20 }}><div style={{ width: 120, height: 120, borderRadius: "50%", background: BRAND.bgCard, border: `2px solid ${BRAND.border}`, margin: "0 auto" }} /></div>
              <p style={{ color: BRAND.textMuted, fontSize: "0.95rem" }}>Analyse en cours de votre texte...</p>
              <p style={{ color: BRAND.textMuted, fontSize: "0.82rem", marginTop: 4 }}>Cela prend generalement 5 a 15 secondes</p>
            </div>
          )}

          {result && !loading && (
            <div style={{ background: BRAND.bgCard, border: `1px solid ${BRAND.border}`, borderRadius: 20, padding: "40px 32px", animation: "popIn 0.5s ease" }}>
              <div className="detect-layout" style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 40, alignItems: "start" }}>
                <ScoreGauge score={result.score} />
                <div>
                  <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: 12 }}>Resultat de l'analyse</h2>
                  <p style={{ color: BRAND.textMuted, lineHeight: 1.8, fontSize: "0.95rem", marginBottom: 20 }}>{result.interpretation}</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {[
                      { label: "Mots analyses", value: result.wordCount || wordCount },
                      { label: "Paragraphes", value: result.paragraphs?.length || "—" },
                      { label: "Confiance", value: `${result.confidence || 85}%` },
                    ].map((s, i) => (
                      <div key={i} style={{ background: BRAND.bg, borderRadius: 10, padding: "14px 16px", textAlign: "center", border: `1px solid ${BRAND.border}` }}>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: "1.2rem", color: BRAND.accent }}>{s.value}</div>
                        <div style={{ fontSize: "0.75rem", color: BRAND.textMuted, marginTop: 2 }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {result.paragraphs && result.paragraphs.length > 0 && <ParagraphBreakdown paragraphs={result.paragraphs} />}

              {/* ═══ ACTION BUTTONS ═══ */}
              <div className="actions-row" style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 36, flexWrap: "wrap", padding: "24px 0", borderTop: `1px solid ${BRAND.border}` }}>
                <button onClick={handleDownloadPDF} disabled={pdfGenerating} className="action-btn action-btn-pdf" style={{ opacity: pdfGenerating ? 0.6 : 1 }}>
                  {pdfGenerating ? <><Icons.Loader /> Generation...</> : <><DownloadIcon /> Telecharger le rapport PDF</>}
                </button>
                <button onClick={handleCopyReport} className="action-btn action-btn-copy">
                  {copied ? <><Icons.Check /> Copie !</> : <><ShareIcon /> Copier le rapport</>}
                </button>
                <button onClick={handleClear} className="action-btn action-btn-new">
                  <Icons.Search /> Nouvelle analyse
                </button>
              </div>
            </div>
          )}

          {!result && !loading && !text && (
            <div style={{ textAlign: "center", padding: "40px 0", color: BRAND.textMuted }}>
              <div style={{ fontSize: "3rem", marginBottom: 16, opacity: 0.3 }}>🔍</div>
              <p style={{ fontSize: "1rem" }}>Collez un texte ci-dessus pour lancer l'analyse</p>
              <p style={{ fontSize: "0.85rem", marginTop: 8 }}>ou utilisez le bouton "Exemple de texte" pour tester</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
