// ─── ALGO DÉTECTION IA MAISON v2 ───

const AI_WORDS = [
  // Avec et sans accents
  'fondamental', 'fondamentale', 'fondamentaux',
  'paradigme', 'paradigmes',
  'profondement', 'profondément',
  'neanmoins', 'néanmoins',
  'souleve', 'soulève',
  'redefinissant', 'redéfinissant',
  'contemporain', 'contemporaine',
  'emergence', 'émergence',
  'mutation', 'mutations',
  'sans precedent', 'sans précédent',
  'remarquable', 'remarquablement',
  'notamment', 'ainsi', 'en outre',
  'par ailleurs', 'il convient',
  'force est de constater',
  'il est a noter', 'dans ce contexte',
  'de surcroit', 'de surcroît',
  'des lors', 'dès lors',
  'en effet', 'certes', 'toutefois',
  'indeniablement', 'indéniablement',
  'significativement', 'substantiellement',
  'revolution', 'révolution',
  'innovation', 'algorithmique',
  'intelligence artificielle',
  'deep learning', 'apprentissage automatique',
  'holistique', 'synergique',
  'optimiser', 'maximiser',
  'democratiser', 'démocratiser',
  'multifacette', 'multidimensionnel',
  'a cet egard', 'à cet égard',
  'dans cette optique',
  'en definitive', 'en définitive',
  'facilitateur', 'transmetteur',
  'pedagogique', 'pédagogique',
  'decisionnels', 'décisionnels',
  'pathologie', 'pathologies',
  'precision', 'précision',
  'surpassant', 'desormais', 'désormais',
  'confrontes', 'confrontés',
]

const HUMAN_PATTERNS = [
  /\b(moi|je|mon|ma|mes)\b/gi,
  /\b(franchement|honnêtement|honnêtement|perso|personnellement)\b/gi,
  /\b(genre|truc|machin|bidule)\b/gi,
  /\b(wesh|bon|bref|quoi|voilà|voila|enfin)\b/gi,
  /\b(pote|ami|copain|collègue|collegue)\b/gi,
  /[!]{2,}|[?]{2,}/g,
  /\.\.\./g,
  /\b(nan|ouais|ouep|yep|nope)\b/gi,
]

function avgSentenceLength(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 5)
  if (!sentences.length) return 0
  return sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0) / sentences.length
}

function repetitionScore(text) {
  const words = text.toLowerCase().split(/\s+/)
  const freq = {}
  words.forEach(w => { if (w.length > 5) freq[w] = (freq[w] || 0) + 1 })
  const repeated = Object.values(freq).filter(v => v > 2).length
  return Math.min(repeated / words.length * 200, 25)
}

function analyzeParagraph(para) {
  const lower = para.toLowerCase()
  let score = 0
  const reasons = []

  // Check AI words (sans accents aussi)
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const normalizedPara = normalize(para)

  let aiWordCount = 0
  AI_WORDS.forEach(word => {
    const nWord = normalize(word)
    if (normalizedPara.includes(nWord)) aiWordCount++
  })

  const wordsInPara = para.split(/\s+/).length
  const aiDensity = aiWordCount / (wordsInPara / 10)

  if (aiDensity > 0.3) {
    score += Math.min(aiDensity * 25, 60)
    reasons.push(`Vocabulaire typiquement IA (${aiWordCount} marqueurs)`)
  }

  // Longueur des phrases
  const avgLen = avgSentenceLength(para)
  if (avgLen > 20) {
    score += Math.min((avgLen - 20) * 2.5, 25)
    reasons.push('Phrases longues et formelles')
  }

  // Connecteurs logiques
  const normalizedConnectors = normalize(para)
  const connectorList = ['ainsi', 'donc', 'neanmoins', 'cependant', 'toutefois', 'en outre', 'par ailleurs', 'de plus', 'en effet', 'des lors', 'or ']
  const connectorCount = connectorList.filter(c => normalizedConnectors.includes(c)).length
  if (connectorCount > 1) {
    score += connectorCount * 8
    reasons.push('Connecteurs logiques excessifs')
  }

  // Marqueurs humains
  let humanCount = 0
  HUMAN_PATTERNS.forEach(p => {
    const matches = para.match(p)
    if (matches) humanCount += matches.length
  })
  if (humanCount > 0) {
    score -= humanCount * 12
    reasons.push('Langage humain détecté')
  }

  // Répétition de mots
  score += repetitionScore(para)

  const finalScore = Math.max(0, Math.min(100, Math.round(score)))
  return {
    text: para,
    score: finalScore,
    reason: reasons[0] || null
  }
}

export function detectAI(text) {
  const paragraphs = text.split(/\n+/).map(p => p.trim()).filter(p => p.length > 30)

  if (!paragraphs.length) {
    return {
      score: 0, confidence: 0,
      wordCount: text.trim().split(/\s+/).length,
      paragraphs: [],
      interpretation: 'Texte trop court pour une analyse fiable.'
    }
  }

  const analyzedParagraphs = paragraphs.map(analyzeParagraph)
  const globalScore = Math.round(
    analyzedParagraphs.reduce((sum, p) => sum + p.score, 0) / analyzedParagraphs.length
  )

  const wordCount = text.trim().split(/\s+/).length
  const confidence = Math.min(50 + Math.floor(wordCount / 20), 95)

  let interpretation
  if (globalScore > 60) {
    interpretation = `Ce texte présente de très forts indicateurs d'une génération par IA (${globalScore}/100). Le vocabulaire formel, les phrases longues et uniformes et l'absence de marqueurs humains suggèrent fortement une origine artificielle.`
  } else if (globalScore > 50) {
    interpretation = `Ce texte montre des signes mixtes (${globalScore}/100). Certains passages semblent générés par IA tandis que d'autres présentent des caractéristiques humaines.`
  } else if (globalScore > 30) {
    interpretation = `Ce texte présente quelques patterns IA (${globalScore}/100) mais majoritairement des caractéristiques humaines. Probablement rédigé par un humain avec possiblement une aide partielle de l'IA.`
  } else {
    interpretation = `Ce texte présente peu d'indicateurs d'IA (${globalScore}/100). Le style et la structure suggèrent une rédaction humaine authentique.`
  }

  return { score: globalScore, confidence, wordCount, paragraphs: analyzedParagraphs, interpretation }
}
