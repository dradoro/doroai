// /api/detect.js — Vercel Serverless Function
// Appelle l'API Claude pour analyser si un texte est généré par IA

export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { text } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Le champ 'text' est requis." });
  }

  const words = text.trim().split(/\s+/);
  if (words.length < 50) {
    return res.status(400).json({ error: "Minimum 50 mots pour une analyse fiable." });
  }
  if (words.length > 5000) {
    return res.status(400).json({ error: "Maximum 5000 mots par analyse." });
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "Clé API non configurée. Ajoutez ANTHROPIC_API_KEY dans les variables d'environnement Vercel." });
  }

  // Séparer en paragraphes
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);

  const systemPrompt = `Tu es un expert en détection de texte généré par intelligence artificielle. Tu analyses des textes en français pour déterminer s'ils ont été écrits par un humain ou générés par une IA (ChatGPT, Claude, Gemini, etc.).

CRITÈRES D'ANALYSE :
- Vocabulaire : les IA utilisent souvent un vocabulaire soutenu, des transitions académiques ("en effet", "par ailleurs", "néanmoins", "il convient de noter"), et des formulations impersonnelles
- Structure : les IA produisent des paragraphes très structurés, avec intro/développement/conclusion même dans des textes courts
- Répétitivité : patterns linguistiques récurrents, listes à puces mentales, formulations "balanced"
- Ton : les IA ont un ton neutre, poli, sans émotion authentique ni anecdotes personnelles spécifiques
- Erreurs : les humains font des fautes de frappe, des phrases incomplètes, utilisent l'argot, des références personnelles
- Spécificité : les humains donnent des détails précis, des noms, des dates, des expériences vécues

IMPORTANT : Réponds UNIQUEMENT en JSON valide, sans markdown, sans backticks, sans texte avant ou après. Le JSON doit suivre exactement cette structure :

{
  "score": <number 0-100, 0=100% humain, 100=100% IA>,
  "confidence": <number 60-99, ton niveau de confiance dans l'analyse>,
  "interpretation": "<string, 2-3 phrases expliquant le verdict global>",
  "paragraphs": [
    {
      "text": "<les 150 premiers caractères du paragraphe>",
      "score": <number 0-100>,
      "reason": "<courte explication, 1 phrase>"
    }
  ]
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 2000,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Analyse ce texte et détermine s'il a été généré par une IA. Réponds UNIQUEMENT en JSON valide.\n\nTexte à analyser :\n\n${text}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error("Anthropic API error:", response.status, errBody);
      return res.status(502).json({ error: "Erreur de l'API d'analyse. Réessayez dans quelques instants." });
    }

    const data = await response.json();
    const rawText = data.content?.[0]?.text || "";

    // Parse le JSON (nettoyer les éventuels backticks)
    const cleaned = rawText.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("JSON parse error:", parseErr.message, "Raw:", rawText);
      return res.status(502).json({ error: "Erreur de parsing du résultat. Réessayez." });
    }

    // Valider et normaliser
    const result = {
      score: Math.min(100, Math.max(0, Math.round(parsed.score || 0))),
      confidence: Math.min(99, Math.max(60, Math.round(parsed.confidence || 80))),
      interpretation: parsed.interpretation || "Analyse terminée.",
      wordCount: words.length,
      paragraphs: Array.isArray(parsed.paragraphs)
        ? parsed.paragraphs.map((p) => ({
            text: String(p.text || "").slice(0, 200),
            score: Math.min(100, Math.max(0, Math.round(p.score || 0))),
            reason: String(p.reason || ""),
          }))
        : [],
    };

    return res.status(200).json(result);
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Erreur serveur interne. Réessayez." });
  }
}
