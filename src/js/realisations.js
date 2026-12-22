// Section « Mes réalisations » : filtres et études de cas.
import gsap from 'gsap'

const $$ = (s, el = document) => [...el.querySelectorAll(s)]

export const initFiltres = ({ reduced, onChange }) => {
  const grille = document.querySelector('.tuiles')
  const tuiles = $$('.tuile', grille)
  const boutons = $$('[data-filtre]')
  const compte = document.querySelector('[data-compte]')

  const appliquer = (filtre) => {
    const gardees = tuiles.filter((t) => filtre === 'tous' || t.dataset.categories.split(' ').includes(filtre))
    for (const t of tuiles) t.hidden = !gardees.includes(t)
    grille.classList.toggle('filtre', filtre !== 'tous')
    // Nombre impair : la première tuile prend toute la largeur, pour ne pas laisser de trou.
    const grandes = gardees.filter((t) => !t.classList.contains('tuile-ligne'))
    for (const t of tuiles) t.classList.toggle('seule', t === grandes[0] && grandes.length % 2 === 1)
    compte.textContent = `${gardees.length} projets affichés`
    onChange()
    return gardees
  }

  for (const bouton of boutons)
    bouton.addEventListener('click', () => {
      if (bouton.getAttribute('aria-pressed') === 'true') return
      for (const b of boutons) b.setAttribute('aria-pressed', String(b === bouton))
      gsap.killTweensOf([grille, ...tuiles])
      if (reduced) return appliquer(bouton.dataset.filtre)
      gsap.to(grille, {
        opacity: 0,
        duration: 0.18,
        onComplete: () => {
          const gardees = appliquer(bouton.dataset.filtre)
          gsap.set(grille, { opacity: 1 })
          gsap.fromTo(gardees, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' })
        },
      })
    })
}

// Une seule boîte de dialogue contient toutes les études. L'adresse suit (#projet-…),
// donc une étude se partage, et le bouton « précédent » du navigateur la ferme.
export const initEtudes = ({ reduced, lock, unlock }) => {
  const boite = document.querySelector('.etudes')
  const etudes = $$('[data-etude]', boite)
  const idDe = (hash) => hash.replace(/^#projet-/, '')
  const existe = (hash) => hash.startsWith('#projet-') && etudes.some((e) => e.dataset.etude === idDe(hash))
  const d = reduced ? 0 : 1
  let actuelle = -1
  let parHistorique = false

  const montrer = (id) => {
    actuelle = etudes.findIndex((e) => e.dataset.etude === id)
    etudes.forEach((e, i) => { e.hidden = i !== actuelle })
    const titre = etudes[actuelle].querySelector('h2')
    boite.setAttribute('aria-labelledby', titre.id)
    gsap.killTweensOf(boite)
    if (!boite.open) {
      boite.showModal()
      lock()
      gsap.fromTo(boite, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7 * d, ease: 'site', clearProps: 'clipPath' })
    } else gsap.set(boite, { clearProps: 'clipPath' })
    boite.scrollTop = 0
    titre.focus({ preventScroll: true })
    gsap.fromTo(etudes[actuelle].children, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 * d, stagger: 0.05 * d, delay: 0.12 * d, ease: 'power3.out', clearProps: 'transform,opacity' })
  }

  const cacher = () => {
    if (!boite.open) return
    gsap.killTweensOf(boite)
    gsap.to(boite, {
      clipPath: 'inset(100% 0% 0% 0%)',
      duration: 0.45 * d,
      ease: 'site',
      onComplete: () => {
        boite.close()
        gsap.set(boite, { clearProps: 'clipPath' })
      },
    })
  }

  const fermer = () => {
    if (parHistorique) return history.back()
    // Arrivée par un lien direct : on repart de la tuile du projet.
    history.replaceState(null, '', location.pathname + location.search)
    document.querySelector(`[data-projet="${etudes[actuelle].dataset.etude}"]`).scrollIntoView({ block: 'center' })
    cacher()
  }

  boite.addEventListener('close', () => {
    unlock()
    parHistorique = false
    // Fermeture forcée par le navigateur : on nettoie l'adresse.
    if (existe(location.hash)) history.replaceState(null, '', location.pathname + location.search)
  })
  boite.addEventListener('cancel', (e) => {
    e.preventDefault()
    fermer()
  })
  boite.addEventListener('click', (e) => {
    const bouton = e.target.closest('button')
    if (!bouton) return
    if ('etudeFermer' in bouton.dataset) return fermer()
    const suivante = etudes[(actuelle + Number(bouton.dataset.etudePas) + etudes.length) % etudes.length].dataset.etude
    history.replaceState(null, '', `#projet-${suivante}`)
    montrer(suivante)
  })
  addEventListener('popstate', () => (existe(location.hash) ? montrer(idDe(location.hash)) : cacher()))

  for (const a of $$('[data-projet]'))
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault()
      e.stopPropagation()
      history.pushState(null, '', a.hash)
      parHistorique = true
      montrer(a.dataset.projet)
    })

  if (existe(location.hash)) montrer(idDe(location.hash))
}
