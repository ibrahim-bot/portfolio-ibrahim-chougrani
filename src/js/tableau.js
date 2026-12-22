// Tableau de bord de la section « Développement applicatif » : filtre par priorité.
import gsap from 'gsap'
import { nombre } from '../data/prospection.js'

export const initTableau = (bord, { reduced }) => {
  const total = bord.querySelector('[data-total]')
  const boutons = [...bord.querySelectorAll('[data-priorite]')]
  const lignes = [...bord.querySelectorAll('[data-valeurs]')].map((tr) => ({
    valeurs: tr.dataset.valeurs.split(',').map(Number),
    barres: [...tr.querySelectorAll('.barres i')],
    valeur: tr.querySelector('.valeur'),
  }))
  const compteur = { n: Number(total.textContent.replace(/\D/g, '')) }

  const filtrer = (choix) => {
    const visibles = lignes.map(({ valeurs }) => valeurs.map((v, i) => (choix < 0 || choix === i ? v : 0)))
    const sommes = visibles.map((v) => v.reduce((a, b) => a + b, 0))
    const maxi = Math.max(...sommes)
    lignes.forEach(({ barres, valeur }, k) => {
      barres.forEach((b, i) => b.style.setProperty('--w', ((visibles[k][i] / maxi) * 100).toFixed(2)))
      valeur.textContent = sommes[k]
    })
    for (const b of boutons) b.setAttribute('aria-pressed', String(Number(b.dataset.priorite) === choix))
    gsap.to(compteur, {
      n: sommes.reduce((a, b) => a + b, 0),
      duration: reduced ? 0 : 0.7,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => { total.textContent = nombre(Math.round(compteur.n)) },
    })
  }
  for (const b of boutons) b.addEventListener('click', () => filtrer(Number(b.dataset.priorite)))

  // Les barres se remplissent quand le tableau arrive à l'écran.
  if (reduced) return
  bord.classList.add('avant')
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return
    io.disconnect()
    bord.classList.remove('avant')
  }, { threshold: 0.3 }).observe(bord)
}
