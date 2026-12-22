// Résultat réel de l'outil de prospection (bassin de Sète), regroupé par catégorie.
// Aucun nom de commerce : seulement des totaux.
export const PRIORITES = [
  { id: 'urgent', nom: 'Urgent', aide: 'site en panne ou expiré' },
  { id: 'interessant', nom: 'Intéressant', aide: 'pas de site, ou un site inadapté' },
  { id: 'verifier', nom: 'À vérifier', aide: 'site ancien ou illisible par le robot' },
  { id: 'correct', nom: 'Correct', aide: 'aucun problème détecté' },
]

// [urgent, intéressant, à vérifier, correct]
export const RESULTATS = [
  ['Restaurants', [16, 278, 37, 106]],
  ['Beauté', [10, 207, 71, 58]],
  ['Artisans', [11, 154, 23, 49]],
  ['Automobile', [4, 106, 27, 41]],
  ['Mode', [5, 104, 19, 47]],
  ['Alimentation', [3, 106, 11, 26]],
  ['Bien-être', [3, 56, 17, 52]],
  ['Maison, cadeaux', [5, 57, 24, 39]],
  ['Bars, cafés', [5, 89, 3, 21]],
  ['Hébergement', [0, 23, 16, 29]],
  ['Boulangeries', [0, 48, 1, 9]],
]

export const somme = (liste) => liste.reduce((a, b) => a + b, 0)
export const TOTAUX = PRIORITES.map((_, i) => somme(RESULTATS.map(([, v]) => v[i])))
export const TOTAL = somme(TOTAUX)

// 2016 devient « 2 016 » (espace insécable).
export const nombre = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
