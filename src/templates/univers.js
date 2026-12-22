// Un dessin par étape du parcours, tous sur la même feuille de 640 × 560 et avec les mêmes traits.
// Ils sont écrits ici dans leur état final : la page reste complète sans animation ni JavaScript.
// Les classes servent aux couleurs (src/styles/parcours.css) et aux animations (src/js/univers.js).
import { COLONNES, PLAN, image } from '../js/rayons.js'

const n1 = (v) => +v.toFixed(1)
const feuille = (id, label, corps) => `<svg class="univers univers-${id}" viewBox="0 0 640 560" role="img" aria-label="${label}">${corps}</svg>`
const rect = (x, y, w, h, classe, r = 0) => `<rect class="${classe}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ''}/>`

/* ------------------------- Socara : une centrale, ses magasins, leurs données */
const socara = () => {
  const cx = 320
  const cy = 178
  const anneaux = [
    { n: 14, rx: 166, ry: 80, d: 0.12 },
    { n: 27, rx: 304, ry: 158, d: 0 },
  ]
  let liens = ''
  let magasins = ''
  let pouls = ''
  let paquets = ''
  let i = 0
  for (const { n, rx, ry, d } of anneaux)
    for (let k = 0; k < n; k++, i++) {
      const a = (k / n) * Math.PI * 2 + d
      const x = n1(cx + Math.cos(a) * rx)
      const y = n1(cy + Math.sin(a) * ry)
      liens += `<path class="lien" d="M${cx} ${cy}L${x} ${y}"/>`
      magasins += rect(x - 6, y - 6, 12, 12, 'magasin', 2)
      if (i % 5 === 0) pouls += `<path class="pouls" d="M${cx} ${cy}L${x} ${y}" pathLength="1" style="--i:${i % 7}"/>`
      if (i % 4 === 1) paquets += `<circle class="paquet" cx="${n1(cx + (x - cx) * 0.66)}" cy="${n1(cy + (y - cy) * 0.66)}" r="4.5"/>`
    }
  return feuille(
    'socara',
    'Schéma : une centrale reliée à plus de 40 magasins et à une base Oracle',
    `<g class="base"><path class="corps" d="M206 448V508C206 542 434 542 434 508V448"/><ellipse class="corps" cx="320" cy="448" rx="114" ry="24"/><path class="cercle" d="M206 478C206 512 434 512 434 478"/><text x="320" y="454" text-anchor="middle">Oracle</text></g>
    <path class="flux" d="M296 200V424"/><path class="flux" d="M320 200V424"/><path class="flux" d="M344 200V424"/>
    <circle class="requete" cx="296" cy="372" r="5"/><circle class="requete" cx="320" cy="300" r="5"/><circle class="requete" cx="344" cy="396" r="5"/>
    ${liens}${pouls}${magasins}${paquets}
    <g class="centre">${rect(262, 152, 116, 52, 'coeur', 7)}<text x="320" y="184" text-anchor="middle">Centrale</text></g>`
  )
}

/* ------------------------------- Mecalux : un rayonnage qui s'assemble (vue isométrique) */
export const ISO = { s: 50, cos: 0.866, travees: 4, travee: 2.2, prof: 1.5, niveaux: 4, niveau: 1.28 }
const mecalux = () => {
  const { s, cos, travees, travee, prof, niveaux, niveau } = ISO
  const X = travees * travee
  const P = (x, y, z) => `${n1(158 + (x - z) * cos * s)} ${n1(292 + (x + z) * 0.5 * s - y * s)}`
  const trait = (classe, a, b) => `<path class="${classe}" d="M${P(...a)}L${P(...b)}"/>`
  const face = (classe, ...pts) => `<path class="${classe}" d="M${pts.map((p) => P(...p)).join('L')}Z"/>`
  let sol = ''
  for (let z = -2; z <= 4; z++) sol += trait('sol', [-1, 0, z], [X + 2, 0, z])
  for (let x = -1; x <= X + 2; x += 1.1) sol += trait('sol', [x, 0, -2], [x, 0, 4])
  const cadre = (z) => {
    let o = ''
    for (let t = 0; t <= travees; t++) o += trait('montant', [t * travee, 0, z], [t * travee, niveaux * niveau + 0.25, z])
    for (let l = 0; l < niveaux; l++) for (let t = 0; t < travees; t++) o += trait('lisse', [t * travee, 0.12 + l * niveau, z], [(t + 1) * travee, 0.12 + l * niveau, z])
    return o
  }
  let caisses = ''
  const vides = new Set([5, 12, 19, 26])
  for (let t = 0, k = 0; t < travees; t++)
    for (let l = 0; l < niveaux; l++)
      for (let c = 0; c < 2; c++, k++) {
        if (vides.has(k)) continue
        const x0 = t * travee + 0.16 + c * 0.98
        const x1 = x0 + 0.88
        const y0 = 0.16 + l * niveau
        const y1 = y0 + (k % 3 === 0 ? 0.68 : 0.86)
        const [z0, z1] = [0.2, 1.3]
        caisses += `<g class="caisse${k % 7 === 2 ? ' vive' : ''}">${face('dessus', [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])}${face('avant', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])}${face('cote', [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1])}</g>`
      }
  const mat = `<g class="mat">${trait('rail-mat', [0.6, 0, -1], [0.6, niveaux * niveau + 0.7, -1])}${trait('rail-mat', [1.1, 0, -1], [1.1, niveaux * niveau + 0.7, -1])}<g class="nacelle">${face('dessus', [0.45, 3.1, -1.3], [1.25, 3.1, -1.3], [1.25, 3.1, -0.6], [0.45, 3.1, -0.6])}${face('avant', [0.45, 2.85, -0.6], [1.25, 2.85, -0.6], [1.25, 3.1, -0.6], [0.45, 3.1, -0.6])}</g></g>`
  return feuille('mecalux', 'Illustration : un rayonnage industriel qui se remplit, travée après travée', `<g class="grille">${sol}</g>${mat}${cadre(0)}${caisses}${cadre(prof)}`)
}

/* ---------------------------------- Freelance : du croquis au site, puis au téléphone */
const freelance = () => {
  // Trait de crayon : une ligne qui tremble un peu, toujours de la même façon.
  const crayon = (pts) => {
    let d = `M${pts[0]} ${pts[1]}`
    for (let i = 2; i < pts.length; i += 2) {
      const mx = (pts[i - 2] + pts[i]) / 2 + ((i * 7) % 5) - 2
      const my = (pts[i - 1] + pts[i + 1]) / 2 + ((i * 11) % 7) - 3
      d += `Q${mx} ${my} ${pts[i]} ${pts[i + 1]}`
    }
    return `<path class="crayon" d="${d}"/>`
  }
  const cadre = (x, y, w, h) => crayon([x, y + 2, x + w, y - 1, x + w + 2, y + h, x - 1, y + h + 2, x, y - 3])
  const croquis = [
    cadre(26, 34, 452, 372), crayon([26, 78, 478, 76]), cadre(52, 104, 230, 152), crayon([72, 134, 236, 131]), crayon([72, 162, 200, 164]), cadre(72, 200, 92, 30),
    cadre(306, 104, 146, 152), crayon([306, 104, 452, 256]), crayon([452, 104, 306, 256]), cadre(52, 284, 118, 94), cadre(194, 284, 118, 94), cadre(336, 284, 116, 94),
  ].join('')
  const page = `
    ${rect(24, 32, 456, 376, 'fenetre', 10)}<path class="barre-nav" d="M24 76V42Q24 32 34 32H470Q480 32 480 42V76Z"/>
    <circle class="puce" cx="44" cy="54" r="5"/><circle class="puce" cx="60" cy="54" r="5"/><circle class="puce" cx="76" cy="54" r="5"/>${rect(100, 43, 300, 22, 'adresse', 11)}${rect(100, 43, 300, 22, 'charge', 11)}
    ${rect(24, 76, 456, 190, 'bloc fond-haut')}
    ${rect(52, 112, 204, 24, 'bloc clair', 2)}${rect(52, 146, 148, 24, 'bloc clair', 2)}${rect(52, 186, 176, 7, 'bloc voile', 2)}${rect(52, 214, 104, 32, 'bloc bouton', 5)}
    <path class="bloc arche" d="M314 266V172A68 68 0 0 1 450 172V266Z"/><circle class="bloc soleil" cx="382" cy="176" r="26"/>
    ${[52, 194, 336].map((x) => `${rect(x, 290, 118, 60, 'bloc carte', 4)}${rect(x, 362, 84, 8, 'bloc ligne-titre', 2)}${rect(x, 378, 108, 5, 'bloc ligne-texte', 2)}`).join('')}`
  const mobile = `<g class="mobile">${rect(462, 176, 146, 288, 'coque', 22)}${rect(470, 184, 130, 272, 'ecran', 15)}<path class="fond-haut" d="M470 199Q470 184 485 184H585Q600 184 600 199V336H470Z"/>
    ${rect(484, 214, 92, 14, 'clair', 2)}${rect(484, 234, 66, 14, 'clair', 2)}${rect(484, 262, 102, 24, 'bouton', 4)}${rect(484, 350, 102, 44, 'carte', 4)}${rect(484, 402, 70, 6, 'ligne-titre', 2)}${rect(484, 414, 94, 4, 'ligne-texte', 2)}</g>`
  const etapes = ['Cadrage', 'Développement', 'Livraison']
    .map((t, i) => `<g class="etape"><path class="etape-fond" d="M${24 + i * 200} 500H${204 + i * 200}"/><path class="etape-trait" d="M${24 + i * 200} 500H${204 + i * 200}"/><text x="${24 + i * 200}" y="534">${t}</text></g>`)
    .join('')
  return feuille('freelance', 'Illustration : un croquis devient une page web, puis une version pour téléphone', `<g class="croquis">${croquis}</g><g class="page">${page}</g>${mobile}${etapes}<path class="curseur" d="M170 236l0 26 6.500 -6 4.500 10.500 5 -2 -4.500 -10.500 9 -0.500Z"/>`)
}

/* ------------------------------------- E-satisfaction : des fiches en vrac, puis rangées */
const esatisfaction = () => {
  let cartes = ''
  const colonne = (i, titre) => `<g class="tete-col"><path class="etape-fond" d="M${i * 220} 40H${i * 220 + 200}"/><text x="${i * 220}" y="24">${titre}</text></g>`
  // Wiki : une page d'accueil, et les pages qu'elle relie.
  const pages = [[62, 66, 76, 86], [0, 216, 60, 74], [70, 216, 60, 74], [140, 216, 60, 74], [35, 354, 60, 74], [105, 354, 60, 74]]
  const relies = [[0, 1], [0, 2], [0, 3], [2, 4], [2, 5]]
  const fils = relies
    .map(([a, b]) => {
      const [xa, ya, wa, ha] = pages[a]
      const [xb, yb, wb] = pages[b]
      const m = (ya + ha + yb) / 2
      return `<path class="fil" d="M${xa + wa / 2} ${ya + ha}V${m}H${xb + wb / 2}V${yb}"/>`
    })
    .join('')
  pages.forEach(([x, y, w, h], i) => {
    cartes += `<g class="fiche${i === 0 ? ' vive' : ''}">${rect(x, y, w, h, 'papier', 4)}<path class="texte-haut" d="M${x + 10} ${y + 17}h${w * 0.5}"/><path class="texte" d="M${x + 10} ${y + 32}h${w - 22}M${x + 10} ${y + 44}h${w - 30}M${x + 10} ${y + 56}h${w - 24}"/></g>`
  })
  // Scripts : une commande par ligne.
  for (let i = 0; i < 7; i++) {
    const y = 66 + i * 54
    cartes += `<g class="fiche script${i === 2 ? ' vive' : ''}">${rect(220, y, 200, 42, 'papier', 4)}<path class="invite" d="M234 ${y + 14}l8 7l-8 7"/><path class="texte" d="M254 ${y + 21}h${[92, 120, 74, 136, 102, 84, 112][i]}"/></g>`
  }
  // Base de données : des lignes toutes pareilles.
  for (let i = 0; i < 9; i++) {
    const y = 66 + i * 41.5
    cartes += `<g class="fiche ligne${i === 0 || i === 5 ? ' vive' : ''}">${rect(440, y, 200, 34, 'papier', 3)}<path class="texte" d="M452 ${y + 17}h26M492 ${y + 17}h${[62, 48, 70, 54][i % 4]}M584 ${y + 17}h${[36, 28][i % 2]}"/></g>`
  }
  return feuille('esatisfaction', 'Illustration : des fiches en désordre se rangent en un wiki, des scripts et une base de données', `${colonne(0, 'Wiki')}${colonne(1, 'Scripts')}${colonne(2, 'Base de données')}${fils}${cartes}<path class="boucle" d="M232 458V486Q232 500 246 500H394Q408 500 408 486V462"/><path class="boucle pointe" d="M401 470l7 -9l7 9"/>`)
}

/* ------------------------------- 42 Lyon : un labyrinthe calculé, colonne par colonne */
export const VUE = { largeur: 640, hauteur: 352, cellule: 640 / 24, plan: 388 }
const quarantedeux = () => {
  const { largeur, hauteur, cellule, plan } = VUE
  const l = largeur / COLONNES
  const { colonnes, contour, x, y } = image(0.42, { largeur, hauteur, cellule })
  const murs = PLAN.flatMap((ligne, j) => [...ligne].map((c, i) => (c === '#' ? `M${n1(i * cellule)} ${n1(j * cellule)}h26.7v26.7h-26.7z` : ''))).join('')
  return feuille(
    '42',
    'Un labyrinthe en vue subjective et son plan, calculés par ray casting comme dans le projet Cub3D',
    `<g class="vue"><rect class="ciel" width="${largeur}" height="${hauteur / 2}"/><rect class="terre" y="${hauteur / 2}" width="${largeur}" height="${hauteur / 2}"/>
    ${colonnes.map(({ h, lumiere }, i) => `<rect class="colonne" x="${n1(i * l)}" y="${n1((hauteur - h) / 2)}" width="${n1(l - 1)}" height="${n1(h)}" opacity="${lumiere.toFixed(2)}"/>`).join('')}</g>
    <g class="plan" transform="translate(0 ${plan})"><path class="mur" d="${murs}"/><polygon class="champ" points="${contour}"/><circle class="joueur" cx="${n1(x)}" cy="${n1(y)}" r="6"/></g>`
  )
}

/* ------------------------------ Epitech : le plan technique d'un premier ordinateur */
const epitech = () => {
  let quadrille = ''
  for (let i = 1; i < 16; i++) quadrille += `<path class="quadrille" d="M${i * 40} 0V560"/>`
  for (let i = 1; i < 14; i++) quadrille += `<path class="quadrille" d="M0 ${i * 40}H640"/>`
  const axes = ['M160 10V400', 'M480 10V400', 'M100 40H540', 'M100 340H540', 'M320 10V550', 'M100 178H540'].map((d) => `<path class="axe" d="${d}"/>`).join('')
  const cercles = `<circle class="axe" cx="320" cy="178" r="146"/><circle class="axe" cx="188" cy="68" r="28"/><circle class="axe" cx="452" cy="68" r="28"/>`
  let touches = ''
  for (let l = 0; l < 3; l++) for (let c = 0; c < 12; c++) touches += rect(150 + l * -5 + c * (28.6 + l * 0.8), 440 + l * 24, 22, 16, 'touche', 3)
  const contours = `${rect(160, 40, 320, 300, 'contour', 28)}${rect(196, 76, 248, 186, 'contour', 14)}<path class="contour" d="M360 302H440"/><path class="contour" d="M250 340L238 392H402L390 340"/><path class="contour" d="M134 424H506Q514 424 517 432L540 516Q542 528 530 528H110Q98 528 100 516L123 432Q126 424 134 424Z"/><circle class="contour temoin" cx="206" cy="302" r="5"/>`
  const notes = [
    ['M446 120H560V96', 560, 84, 'middle', 'Python'], ['M194 190H80V166', 80, 154, 'middle', 'C'],
    ['M440 302H560V278', 560, 266, 'middle', 'JavaScript'], ['M206 312V366H80', 80, 392, 'middle', 'Assembleur'],
  ]
    .map(([d, x, y, ancre, t]) => `<g class="note"><path class="renvoi" d="${d}"/><text x="${x}" y="${y}" text-anchor="${ancre}">${t}</text></g>`)
    .join('')
  return feuille('epitech', 'Plan technique d’un ordinateur, annoté avec les langages appris : C, Python, JavaScript et assembleur', `<g>${quadrille}</g>${axes}${cercles}<g class="lumiere">${rect(196, 76, 248, 186, 'ecran-plein', 14)}</g>${contours}<g class="touches">${touches}${rect(212, 512, 216, 10, 'touche', 3)}</g>${notes}<text class="frappe" x="220" y="122">&gt; <tspan data-frappe>hello, world</tspan></text>`)
}

export const UNIVERS = { socara, mecalux, freelance, esatisfaction, 42: quarantedeux, epitech }
