// Fabrique le HTML des listes à partir de src/data. Exécuté par Vite au moment du build :
// tout le contenu est donc dans la page, lisible sans JavaScript et par les moteurs de recherche.
import { CATEGORIES, PROJETS } from '../data/projets.js'
import { EXPERIENCES, FORMATIONS } from '../data/parcours.js'
import { PRIORITES, RESULTATS, TOTAUX, TOTAL, nombre, somme } from '../data/prospection.js'
import { STACK } from '../data/stack.js'
import { SCHEMAS, extrait } from './schemas.js'

const liste = (items, classe = '') => `<ul${classe ? ` class="${classe}"` : ''}>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`
const image = ({ src, w, h, alt = '' }, plus = '') => `<img src="./img/${src}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"${plus}>`

/* ------------------------------------------------------------ Expériences */
const annees = ({ debut, fin }) => `<span class="annees" aria-hidden="true">${debut}${fin ? `<i></i>${fin}` : ''}</span>`
const poste = (p) => `
  <li class="poste${p.phare ? ' poste-phare' : ''}" data-tone="dark">
    ${annees(p)}
    <div class="poste-qui">
      <h3>${p.entreprise}</h3>
      <p class="poste-role">${p.poste}</p>
      <p class="poste-quand">${p.periode}<br>${p.lieu}</p>
    </div>
    <div class="poste-quoi">
      <p>${p.contexte}</p>
      ${p.missions ? liste(p.missions, 'missions') : ''}
      <p class="env"><span class="sr">Environnement : </span>${p.environnement.join(', ')}</p>
    </div>
    ${p.phare ? `<div class="poste-visuel"><p><b>40+</b> magasins et une centrale utilisent la solution</p>${SCHEMAS.reseau()}</div>` : ''}
  </li>`

/* ------------------------------------------------------------ Réalisations */
const filtres = () =>
  CATEGORIES.map(({ id, nom }) => {
    const n = id === 'tous' ? PROJETS.length : PROJETS.filter((p) => p.categories.includes(id)).length
    return `<button type="button" data-filtre="${id}" aria-pressed="${id === 'tous'}">${nom}<sup>${n}</sup></button>`
  }).join('')

const media = ({ visuel, nom }) => {
  if (!visuel) return ''
  if (visuel.schema) return `<div class="tuile-media">${SCHEMAS[visuel.schema]()}</div>`
  const mobile = visuel.mobile ? `<img class="tuile-mobile" src="./img/${visuel.mobile}" width="780" height="1688" alt="" loading="lazy" decoding="async">` : ''
  return `<div class="tuile-media"><img src="./img/${visuel.image}" width="${visuel.w}" height="${visuel.h}" alt="Aperçu du projet ${nom}" loading="lazy" decoding="async" style="object-position:${visuel.position}">${mobile}</div>`
}

const tuile = (p) => {
  const corps = `
      ${media(p)}
      <div class="tuile-texte">
        <h3>${p.nom}</h3>
        <p class="tuile-type">${p.type}${p.statut ? `, ${p.statut.toLowerCase()}` : ''}</p>
        <p class="tuile-accroche">${p.accroche}</p>
      </div>`
  const attrs = `class="tuile${p.visuel ? '' : ' tuile-ligne'}" data-categories="${p.categories.join(' ')}" style="--col:${p.taille}"`
  return p.contexte
    ? `<li ${attrs}><a href="#projet-${p.id}" data-projet="${p.id}" aria-haspopup="dialog" aria-label="${p.nom}, ${p.type} : lire l’étude de cas">${corps}<span class="tuile-lire" aria-hidden="true">Lire l’étude de cas</span></a></li>`
    : `<li ${attrs}><div class="tuile-corps">${corps}</div></li>`
}

const figure = (c) => `<figure${c.mobile ? ' class="mobile"' : ''}>${image(c)}${c.legende ? `<figcaption>${c.legende}</figcaption>` : ''}</figure>`

const etude = (p) => {
  const larges = (p.captures ?? []).filter((c) => !c.mobile)
  const mobiles = (p.captures ?? []).filter((c) => c.mobile)
  return `
  <article class="etude" id="etude-${p.id}" data-etude="${p.id}" aria-labelledby="titre-${p.id}" hidden>
    <header class="etude-tete">
      <p class="etude-type">${p.type}${p.statut ? `, ${p.statut.toLowerCase()}` : ''}</p>
      <h2 id="titre-${p.id}" tabindex="-1">${p.nom}</h2>
      <p class="etude-accroche">${p.accroche}</p>
    </header>
    <div class="etude-visuel">${larges.length ? figure(larges[0]) : SCHEMAS[p.visuel.schema]()}</div>
    <div class="etude-corps">
      <section><h3>Contexte et besoin</h3><p>${p.contexte}</p></section>
      <section><h3>Problème à résoudre</h3><p>${p.probleme}</p></section>
      <section class="large"><h3>Ma contribution</h3>${liste(p.contribution, 'missions')}</section>
      <section><h3>Technologies</h3><p>${p.technologies.join(', ')}</p></section>
      <section><h3>Résultat</h3><p>${p.resultat}</p></section>
    </div>
    ${p.code ? extrait(p.code) : ''}
    ${larges.length > 1 ? `<div class="etude-captures">${larges.slice(1).map(figure).join('')}</div>` : ''}
    ${mobiles.length ? `<div class="etude-mobiles">${mobiles.map(figure).join('')}</div>` : ''}
    ${p.note ? `<p class="etude-note">${p.note}</p>` : ''}
    ${p.lien ? `<a class="btn" href="${p.lien.url}" target="_blank" rel="noopener">${p.lien.texte}</a>` : ''}
  </article>`
}

/* --------------------------------------------------- Tableau de bord */
const maxi = Math.max(...RESULTATS.map(([, v]) => somme(v)))
const tableau = () => `
  <figure class="bord" data-bord>
    <figcaption class="bord-tete">
      <span><b data-total>${nombre(TOTAL)}</b> commerces</span>
      <span class="bord-titre">Outil de prospection, bassin de Sète</span>
    </figcaption>
    <div class="bord-filtres" role="group" aria-label="Filtrer par priorité">
      <button type="button" data-priorite="-1" aria-pressed="true">Tous</button>
      ${PRIORITES.map((p, i) => `<button type="button" data-priorite="${i}" aria-pressed="false" title="${p.nom} : ${p.aide}"><i class="p-${p.id}" aria-hidden="true"></i>${p.nom}<span>${nombre(TOTAUX[i])}</span></button>`).join('')}
    </div>
    <table>
      <caption class="sr">Nombre de commerces analysés par catégorie</caption>
      <thead class="sr"><tr><th scope="col">Catégorie</th><th scope="col">Répartition</th><th scope="col">Commerces</th></tr></thead>
      <tbody>${RESULTATS.map(
        ([nom, v]) => `<tr data-valeurs="${v.join()}"><th scope="row">${nom}</th><td class="barres" aria-hidden="true">${v
          .map((n, i) => `<i class="p-${PRIORITES[i].id}" style="--w:${((n / maxi) * 100).toFixed(2)}"></i>`)
          .join('')}</td><td class="valeur">${somme(v)}</td></tr>`
      ).join('')}</tbody>
    </table>
    <p class="bord-note">Résultats réels d’un outil que j’ai écrit en Python, sans aucun nom de commerce.</p>
  </figure>`

/* -------------------------------------------------------------- Stack */
const stack = () =>
  STACK.map(
    ({ domaine, outils, aussi }) => `
    <div class="domaine">
      <h3>${domaine}</h3>
      <dl>${outils.map(({ nom, ou }) => `<div><dt>${nom}</dt><dd>${ou}</dd></div>`).join('')}</dl>
      <p>Aussi pratiqués : ${aussi}.</p>
    </div>`
  ).join('')

export const BLOCS = {
  experiences: () => EXPERIENCES.map(poste).join(''),
  formations: () => FORMATIONS.map(poste).join(''),
  filtres,
  projets: () => PROJETS.map(tuile).join(''),
  etudes: () => PROJETS.filter((p) => p.contexte).map(etude).join(''),
  tableau,
  stack,
}
