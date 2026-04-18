# 🔍 doroai — Détecteur d'IA

Détecte les textes générés par IA (ChatGPT, Claude, Gemini...) avec une interface moderne et une analyse propulsée par Claude Haiku.

## 🚀 Setup rapide (5 min)

### 1. Installer les dépendances

```bash
cd detekta
npm install
```

### 2. Configurer la clé API Anthropic

Crée un fichier `.env` à la racine du projet :

```bash
echo "ANTHROPIC_API_KEY=sk-ant-XXXXXXXXXXXXXXXXXXXXXXXX" > .env
```

> 💡 Obtiens ta clé API sur https://console.anthropic.com/settings/keys

### 3. Lancer en local

```bash
npm run dev
```

Ouvre http://localhost:5173

> ⚠️ En local, la détection ne marche pas directement car Vercel serverless functions 
> ne tournent qu'en production ou avec `vercel dev`. Pour tester l'API en local :

```bash
npm install -g vercel
vercel dev
```

### 4. Déployer sur Vercel (gratuit)

```bash
npm install -g vercel
vercel login
vercel
```

Pendant le déploiement, Vercel te demande de confirmer les paramètres.
Ensuite, ajoute ta clé API dans les variables d'environnement :

```bash
vercel env add ANTHROPIC_API_KEY
```

> Colle ta clé `sk-ant-...`, sélectionne Production + Preview + Development

Redéploie :

```bash
vercel --prod
```

Ton site est live ! 🎉

## 📁 Structure du projet

```
detekta/
├── api/
│   └── detect.js          ← Serverless function (appelle Claude API)
├── src/
│   ├── App.jsx            ← Router
│   ├── main.jsx           ← Entry point
│   ├── index.css           ← Styles globaux
│   ├── brand.js           ← Tokens design + icônes
│   ├── components/
│   │   └── Navbar.jsx     ← Navigation partagée
│   └── pages/
│       ├── Landing.jsx    ← Page d'accueil marketing
│       └── Detect.jsx     ← Page de détection IA
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── README.md
```

## 💰 Coûts estimés

| Service | Coût |
|---------|------|
| Hébergement Vercel | Gratuit (hobby plan) |
| API Claude Haiku | ~$0.003 par analyse de 1000 mots |
| Domaine custom (optionnel) | ~12€/an |

Avec 1000 analyses/mois → environ $3/mois en API.

## 🔧 Personnalisation

- **Couleurs & branding** : modifier `src/brand.js`
- **Tarifs** : modifier les arrays `plans` dans `Landing.jsx`
- **Modèle IA** : changer le modèle dans `api/detect.js` (claude-haiku-4-5 par défaut)
- **Domaine custom** : `vercel domains add tondomaine.com`

## 📝 Notes

- L'analyse utilise Claude Haiku (rapide et pas cher) — tu peux passer à Sonnet pour plus de précision
- La détection n'est pas parfaite : c'est une estimation probabiliste basée sur les patterns linguistiques
- Pour un produit commercial, ajoute : authentification, système de crédits, paiement Stripe
