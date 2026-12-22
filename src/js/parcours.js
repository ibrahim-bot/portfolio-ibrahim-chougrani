// Section Expériences.
//  - grand écran : la scène reste en place (position: sticky) pendant que le défilement vertical
//    fait passer d'une expérience à l'autre, de côté. Le défilement n'est jamais bloqué ni aimanté.
//  - petit écran : les mêmes panneaux, l'un sous l'autre, avec des mouvements plus légers.
//  - animations réduites : tout est affiché, sans mouvement.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animerUnivers } from './univers.js'

const GRAND = '(min-width: 1100px) and (min-height: 600px)'
// Rythme, en unités : un temps de lecture, puis un passage. Une unité = 54 % de la hauteur d'écran.
const LECTURE = 0.75
const PASSAGE = 1
const PAS = LECTURE + PASSAGE
const UNITE = 0.54

export const initParcours = ({ reduced, defiler }) => {
  const section = document.querySelector('.xp')
  const piste = section.querySelector('.xp-piste')
  const scene = section.querySelector('.xp-scene')
  const panneaux = [...section.querySelectorAll('.px')]
  const reperes = [...section.querySelectorAll('.rail a')]
  const total = (panneaux.length - 1) * PAS + LECTURE
  let voyage = null

  // Où défiler pour voir un panneau (null : position normale dans la page).
  const position = (cible) => {
    const i = panneaux.indexOf(cible)
    if (i < 0 || !voyage) return null
    const { start, end } = voyage.scrollTrigger
    return start + ((end - start) * (i * PAS + LECTURE * 0.6)) / total
  }
  if (reduced) return { position }

  const mm = gsap.matchMedia()

  mm.add(GRAND, () => {
    section.classList.add('cine')
    piste.style.height = `calc(100svh + ${Math.round(total * UNITE * 100)}svh)`
    let actif = -1
    const activer = (i) => {
      if (i === actif) return
      actif = i
      panneaux.forEach((p, k) => p.classList.toggle('actif', k === i))
      reperes.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')))
    }

    voyage = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: piste, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (s) => activer(Math.min(panneaux.length - 1, Math.max(0, Math.floor((s.progress * total + PASSAGE / 2) / PAS)))),
      },
    })
    activer(0)

    panneaux.forEach((panneau, i) => {
      const q = (s) => panneau.querySelectorAll(s)
      const arrivee = i * PAS
      const depart = arrivee + LECTURE

      if (i) {
        const debut = arrivee - PASSAGE
        // Le panneau recouvre le précédent ; ses éléments ont chacun un peu de retard sur lui.
        voyage
          .fromTo(panneau, { xPercent: 100 }, { xPercent: 0, duration: PASSAGE, ease: 'sine.inOut' }, debut)
          .fromTo(q('.px-texte > *'), { x: (k) => `${7 + k * 5}vw` }, { x: 0, duration: PASSAGE * 0.92, ease: 'sine.out', stagger: 0.02 }, debut)
          .fromTo(q('.px-fait'), { x: '34vw' }, { x: 0, duration: PASSAGE * 1.08, ease: 'sine.out' }, debut)
          .fromTo(q('.px-dessin'), { x: '14vw' }, { x: 0, duration: PASSAGE, ease: 'sine.out' }, debut)
          .add(animerUnivers(panneau).duration(PASSAGE * 0.6 + LECTURE * 0.8), arrivee - PASSAGE * 0.6)
      }
      if (i < panneaux.length - 1)
        voyage
          .fromTo(panneau, { xPercent: 0 }, { xPercent: -28, duration: PASSAGE, ease: 'sine.inOut', immediateRender: false }, depart)
          .fromTo(q('.px-voile'), { opacity: 0 }, { opacity: 0.6, duration: PASSAGE }, depart)
          // Entièrement recouvert : inutile de continuer à le dessiner.
          .set(panneau, { opacity: 0 }, depart + PASSAGE + 0.01)

      const avant = Math.max(0, arrivee - PASSAGE / 2)
      const apres = Math.min(total, depart + PASSAGE / 2)
      voyage.fromTo(reperes[i].querySelector('i'), { scaleX: 0 }, { scaleX: 1, duration: apres - avant }, avant)
    })
    voyage.set({}, {}, total)

    // Entrée dans la scène : le premier panneau s'ouvre jusqu'aux bords et son réseau se dessine.
    gsap.fromTo(scene, { clipPath: 'inset(0% 3.4% 0% 3.4% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: piste, start: 'top 90%', end: 'top top', scrub: true } })
    ScrollTrigger.create({
      animation: animerUnivers(panneaux[0]), trigger: piste, scrub: true,
      start: 'top 85%', end: () => `top top-=${innerHeight * UNITE * LECTURE * 0.8}`,
    })

    // Au clavier, un lien placé dans un panneau hors champ amène ce panneau.
    const suivreFocus = (e) => {
      const p = e.target.closest('.px')
      if (p && p !== e.target && !p.classList.contains('actif')) defiler(position(p))
    }
    section.addEventListener('focusin', suivreFocus)

    return () => {
      section.removeEventListener('focusin', suivreFocus)
      section.classList.remove('cine')
      piste.style.height = ''
      voyage = null
      for (const p of panneaux) p.classList.remove('actif')
      for (const a of reperes) a.removeAttribute('aria-current')
    }
  })

  mm.add(`not all and ${GRAND}`, () => {
    for (const panneau of panneaux) {
      const dessin = panneau.querySelector('.px-dessin')
      gsap.fromTo(panneau.querySelector('.px-fait'), { x: 48 }, { x: 0, ease: 'none', scrollTrigger: { trigger: dessin, start: 'top 105%', end: 'top 55%', scrub: true } })
      ScrollTrigger.create({ animation: animerUnivers(panneau), trigger: dessin, start: 'top 88%', end: 'center 45%', scrub: true })
      ScrollTrigger.create({ trigger: panneau, start: 'top 70%', end: 'bottom 30%', toggleClass: 'actif' })
    }
  })

  return { position }
}
