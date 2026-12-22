// Ray casting, le principe de Cub3D (projet de 42 Lyon) : un rayon par colonne de l'image.
// Fonctions pures, utilisées au build (image fixe) et dans la page (image calculée au défilement).
export const PLAN = [
  '########################',
  '#......#........#......#',
  '#......#...##...#......#',
  '#...#......##.......#..#',
  '#...#...............#..#',
  '########################',
]
export const COLONNES = 80
const CHAMP = 1.15 // angle de vue, en radians
const LARGEUR = PLAN[0].length

// Trajet du joueur : x, y, angle.
const TRAJET = [
  [1.4, 1.7, 0.45],
  [5.4, 3.4, 0.1],
  [9.2, 4.35, -0.42],
  [13.8, 4.4, -0.35],
  [17.6, 3.3, -0.5],
  [18.9, 2.3, 0.22],
]

const adoucir = (t) => t * t * (3 - 2 * t)
export const joueur = (p) => {
  const t = Math.min(Math.max(p, 0), 1) * (TRAJET.length - 1)
  const i = Math.min(Math.floor(t), TRAJET.length - 2)
  const k = adoucir(t - i)
  return TRAJET[i].map((v, n) => v + (TRAJET[i + 1][n] - v) * k)
}

// Avance de case en case (algorithme DDA) jusqu'au premier mur.
const lancer = (x, y, angle) => {
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  let cx = Math.floor(x)
  let cy = Math.floor(y)
  const pasX = Math.abs(1 / dx)
  const pasY = Math.abs(1 / dy)
  const sx = dx < 0 ? -1 : 1
  const sy = dy < 0 ? -1 : 1
  let tx = (dx < 0 ? x - cx : cx + 1 - x) * pasX
  let ty = (dy < 0 ? y - cy : cy + 1 - y) * pasY
  let cote = 0
  for (let n = 0; n < LARGEUR * 2; n++) {
    if (tx < ty) { cx += sx; cote = 0; tx += pasX } else { cy += sy; cote = 1; ty += pasY }
    if (PLAN[cy]?.[cx] !== '.') break
  }
  const d = cote ? ty - pasY : tx - pasX
  return { d, cote, x: x + dx * d, y: y + dy * d }
}

// Une image complète : la hauteur et la lumière de chaque colonne, et le champ vu sur le plan.
export const image = (p, { largeur, hauteur, cellule }) => {
  const [x, y, angle] = joueur(p)
  const colonnes = []
  const contour = [`${(x * cellule).toFixed(1)},${(y * cellule).toFixed(1)}`]
  for (let i = 0; i < COLONNES; i++) {
    const a = angle + Math.atan((i / (COLONNES - 1) - 0.5) * 2 * Math.tan(CHAMP / 2))
    const r = lancer(x, y, a)
    const d = Math.max(r.d * Math.cos(a - angle), 0.2) // sans effet « œil de poisson »
    const h = Math.min(hauteur, largeur / (2 * Math.tan(CHAMP / 2)) / d)
    colonnes.push({ h, lumiere: Math.max(0.16, Math.min(1, 1.5 / (0.8 + d * 0.3))) * (r.cote ? 0.55 : 1) })
    contour.push(`${(r.x * cellule).toFixed(1)},${(r.y * cellule).toFixed(1)}`)
  }
  return { colonnes, contour: contour.join(' '), x: x * cellule, y: y * cellule }
}
