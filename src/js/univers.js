// L'animation propre à chaque étape du parcours.
// Chaque fonction remplit une timeline ; c'est le défilement qui la fait avancer ou reculer.
// Le dessin de départ (src/templates/univers.js) est l'état final : on n'écrit donc que des « from ».
import gsap from 'gsap'
import { image } from './rayons.js'

const CENTRE = { transformOrigin: '50% 50%' }

// Des données qui partent de la base, traversent la centrale et atteignent les magasins.
const socara = (tl, $$) => {
  tl.from($$('.base'), { y: 70, opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
    .from($$('.flux'), { drawSVG: '100% 100%', duration: 0.3, stagger: 0.04 }, 0.15)
    .from($$('.requete'), { attr: { cy: 424 }, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.25)
    .from($$('.centre'), { scale: 0, ...CENTRE, duration: 0.3, ease: 'back.out(1.6)' }, 0.2)
    .from($$('.lien'), { drawSVG: '0%', duration: 0.25, stagger: 0.009 }, 0.32)
    .from($$('.magasin'), { scale: 0, ...CENTRE, duration: 0.16, stagger: 0.009 }, 0.44)
    .from($$('.paquet'), { attr: { cx: 320, cy: 178 }, opacity: 0, duration: 0.45, stagger: 0.02 }, 0.55)
    .from($$('.pouls'), { visibility: 'hidden', duration: 0.01 }, 0.72)
}

// Le rayonnage se monte, puis le transtockeur le remplit travée après travée.
const mecalux = (tl, $$) => {
  const caisses = $$('.caisse')
  tl.from($$('.sol'), { drawSVG: '0%', duration: 0.3, stagger: 0.008 }, 0)
    .from($$('.montant'), { drawSVG: '0%', duration: 0.28, stagger: 0.018 }, 0.1)
    .from($$('.lisse'), { drawSVG: '0%', duration: 0.18, stagger: 0.007 }, 0.24)
    .from($$('.mat'), { opacity: 0, duration: 0.1 }, 0.32)
    .to($$('.mat'), { x: 294, y: 170, duration: 0.72 }, 0.42)
    .to($$('.nacelle'), { keyframes: { y: [0, 96, -60, 84, -72, 90, -40, 60, 0] }, duration: 0.72, ease: 'none' }, 0.42)
    .from(caisses, { x: 74, y: -43, opacity: 0, duration: 0.14, ease: 'power2.out', stagger: 0.6 / caisses.length }, 0.4)
}

// Une idée au crayon, une page qui prend ses couleurs, puis sa version pour téléphone.
const freelance = (tl, $$) => {
  const [e1, e2, e3] = $$('.etape-trait')
  tl.from($$('.crayon'), { drawSVG: '0%', duration: 0.2, stagger: 0.018 }, 0)
    .from(e1, { drawSVG: '0%', duration: 0.36 }, 0)
    .from($$('.fenetre, .barre-nav, .puce, .adresse'), { opacity: 0, duration: 0.12, stagger: 0.015 }, 0.36)
    .fromTo($$('.croquis'), { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.44)
    .from($$('.charge'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.42 }, 0.36)
    .from($$('.bloc'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.18, ease: 'power2.out', stagger: 0.016 }, 0.4)
    .from(e2, { drawSVG: '0%', duration: 0.42 }, 0.36)
    .from($$('.mobile'), { x: 90, y: 40, opacity: 0, duration: 0.26, ease: 'power3.out' }, 0.78)
    .from(e3, { drawSVG: '0%', duration: 0.26 }, 0.78)
    .to($$('.curseur'), { keyframes: { x: [280, -90, 210, 150, 0], y: [190, -120, -60, 120, 0] }, duration: 1, ease: 'none' }, 0)
}

// Tout est en vrac, puis chaque fiche trouve sa place.
const esatisfaction = (tl, $$) => {
  // Toujours le même désordre, d'une visite à l'autre.
  const bruit = (i, n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1
  const vrac = (axe) => (i, el) => {
    const b = el.getBBox()
    if (axe === 'x') return bruit(i, 1) * (640 - b.width) - b.x
    return 60 + bruit(i, 2) * (440 - b.height) - b.y
  }
  tl.from($$('.fiche'), { x: vrac('x'), y: vrac('y'), rotation: (i) => bruit(i, 3) * 120 - 60, ...CENTRE, duration: 0.5, ease: 'power3.inOut', stagger: 0.016 }, 0)
    .from($$('.tete-col'), { opacity: 0, duration: 0.2, stagger: 0.08 }, 0.35)
    .from($$('.fil'), { drawSVG: '0%', duration: 0.2, stagger: 0.03 }, 0.72)
    .from($$('.boucle'), { drawSVG: '0%', duration: 0.22, stagger: 0.1 }, 0.74)
}

// Le visiteur avance vraiment dans le labyrinthe : chaque image est recalculée.
const quarantedeux = (tl, $$) => {
  const colonnes = $$('.colonne')
  const [champ] = $$('.champ')
  const [joueur] = $$('.joueur')
  const etat = { p: 0 }
  let vu = -1
  const dessiner = () => {
    if (Math.abs(etat.p - vu) < 0.0004) return
    vu = etat.p
    const vue = image(vu, { largeur: 640, hauteur: 352, cellule: 640 / 24 })
    vue.colonnes.forEach(({ h, lumiere }, i) => {
      const c = colonnes[i]
      c.setAttribute('height', h.toFixed(1))
      c.setAttribute('y', ((352 - h) / 2).toFixed(1))
      c.setAttribute('opacity', lumiere.toFixed(2))
    })
    champ.setAttribute('points', vue.contour)
    joueur.setAttribute('cx', vue.x.toFixed(1))
    joueur.setAttribute('cy', vue.y.toFixed(1))
  }
  tl.fromTo(etat, { p: 0 }, { p: 1, duration: 1, onUpdate: dessiner }, 0)
    .from($$('.mur'), { opacity: 0, duration: 0.15 }, 0)
}

// Axes, cercles, contours : le plan se trace, puis l'écran s'allume.
const epitech = (tl, $$) => {
  const [frappe] = $$('[data-frappe]')
  const texte = frappe.textContent
  const saisie = { n: 0 }
  tl.from($$('.quadrille'), { opacity: 0, duration: 0.15, stagger: 0.004 }, 0)
    .from($$('.axe'), { drawSVG: '50% 50%', duration: 0.3, stagger: 0.02 }, 0.04)
    .from($$('.contour'), { drawSVG: '0%', duration: 0.36, stagger: 0.04 }, 0.18)
    .from($$('.touche'), { opacity: 0, duration: 0.05, stagger: 0.005 }, 0.5)
    .from($$('.renvoi'), { drawSVG: '0%', duration: 0.14, stagger: 0.05 }, 0.55)
    .from($$('.note text'), { opacity: 0, duration: 0.1, stagger: 0.05 }, 0.64)
    .from($$('.lumiere, .frappe'), { opacity: 0, duration: 0.08 }, 0.72)
    .fromTo(saisie, { n: 0 }, { n: texte.length, duration: 0.22, onUpdate: () => { frappe.textContent = texte.slice(0, Math.round(saisie.n)) } }, 0.78)
}

const ANIMATIONS = { socara, mecalux, freelance, esatisfaction, 42: quarantedeux, epitech }

export const animerUnivers = (panneau) => {
  const tl = gsap.timeline({ defaults: { ease: 'none' } })
  ANIMATIONS[panneau.dataset.univers](tl, (s) => [...panneau.querySelectorAll(s)])
  return tl
}
