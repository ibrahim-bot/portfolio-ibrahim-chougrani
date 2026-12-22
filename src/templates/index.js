// Fabrique le HTML des listes à partir de src/data. Exécuté par Vite au moment du build :
// tout le contenu est donc dans la page, lisible sans JavaScript et par les moteurs de recherche.
import { CATEGORIES, PROJETS } from '../data/projets.js'
import { PARCOURS } from '../data/parcours.js'
import { PRIORITES, RESULTATS, TOTAUX, TOTAL, nombre, somme } from '../data/prospection.js'
import { COMPLEMENTAIRES, PRINCIPALES } from '../data/stack.js'
import { architecture } from './architecture.js'
import { SCHEMAS, extrait } from './schemas.js'
import { UNIVERS } from './univers.js'

const liste = (items, classe = '') => `<ul${classe ? ` class="${classe}"` : ''}>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`
const image = ({ src, w, h, alt = '' }, plus = '') => `<img src="./img/${src}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"${plus}>`

/* ------------------------------------------------------------ Expériences */
// Une seule structure pour toutes les étapes ; seul le dessin change (src/templates/univers.js).
const annees = ({ debut, fin }) => `<span class="annees" aria-hidden="true">${debut}${fin ? `<i></i>${fin}` : ''}</span>`
const etape = (p) => `
  <li class="px px-${p.id}" id="xp-${p.id}" data-univers="${p.id}">
    <div class="px-texte">
      <p class="px-date">${annees(p)}<span class="px-nature">${p.nature}</span></p>
      <h3>${p.nom}</h3>
      <p class="px-poste"><strong>${p.poste}</strong><span>${p.periode}, ${p.lieu}</span></p>
      <p class="px-intro">${p.intro}</p>
      <div class="px-details">
        <div>
          <h4>${p.nature === 'Formation' ? 'Au programme' : 'Missions'}</h4>
          ${liste(p.missions, 'missions')}
        </div>
        <div>
          <div><h4>Contexte</h4><p>${p.contexte}</p></div>
          <div><h4>Technologies</h4><p>${p.technologies.join(', ')}</p></div>
          ${p.liens ? `<p class="px-liens">${p.liens.map((l) => `<a href="#projet-${l.projet}" data-projet="${l.projet}" aria-haspopup="dialog">${l.texte}</a>`).join('')}</p>` : ''}
        </div>
      </div>
    </div>
    <div class="px-visuel">
      <p class="px-fait"><b>${p.fait.grand}</b> <span>${p.fait.texte}</span></p>
      <div class="px-dessin">${UNIVERS[p.id]()}</div>
    </div>
    <span class="px-voile" aria-hidden="true"></span>
  </li>`
const rail = () =>
  PARCOURS.map((p) => `<a href="#xp-${p.id}"><i aria-hidden="true"></i><b>${p.court}</b>${p.nature === 'Formation' ? 'Formation, ' : ''}${p.debut}${p.fin ? `–${p.fin}` : ''}</a>`).join('')

/* ------------------------------------------------------------ Réalisations */
const filtres = () =>
  CATEGORIES.map(({ id, nom }) => {
    const n = id === 'tous' ? PROJETS.length : PROJETS.filter((p) => p.categories.includes(id)).length
    return `<button type="button" data-filtre="${id}" aria-pressed="${id === 'tous'}">${nom}<sup>${n}</sup></button>`
  }).join('')

const lien = (p, contenu, plus = '') => `<a href="#projet-${p.id}" data-projet="${p.id}" aria-haspopup="dialog"${plus}>${contenu}</a>`
const type = (p) => `${p.type}${p.statut ? `, ${p.statut.toLowerCase()}` : ''}`

const media = ({ visuel, nom }) => {
  if (visuel.schema) return SCHEMAS[visuel.schema]()
  const principal = `<img src="./img/${visuel.image}" width="${visuel.w}" height="${visuel.h}" alt="Aperçu du projet ${nom}" loading="lazy" decoding="async" style="object-position:${visuel.position}">`
  const second = visuel.second ? `<img class="media-second" src="./img/${visuel.second}" width="1600" height="811" alt="" loading="lazy" decoding="async">` : ''
  const mobiles = (visuel.mobiles ?? []).map((m) => `<img class="media-mobile" src="./img/${m}" width="780" height="1688" alt="" loading="lazy" decoding="async">`).join('')
  return principal + second + mobiles
}

// Projet majeur : grand visuel, et l'essentiel de l'étude de cas à côté.
const majeur = (p) => `
  <li class="projet majeur" data-categories="${p.categories.join(' ')}">
    <div class="majeur-texte">
      <p class="projet-type">${type(p)}</p>
      <h3>${p.nom}</h3>
      <p class="projet-accroche">${p.accroche}</p>
      <dl>
        <div><dt>Problème</dt><dd>${p.probleme}</dd></div>
        <div><dt>Résultat</dt><dd>${p.resultat}</dd></div>
        <div><dt>Technologies</dt><dd>${p.technologies.join(', ')}</dd></div>
      </dl>
      ${lien(p, 'Lire l’étude de cas', ` class="btn btn-ligne" aria-label="Lire l’étude de cas : ${p.nom}"`)}
    </div>
    ${p.visuel.tableau ? tableau() : lien(p, media(p), ' class="media" tabindex="-1" aria-hidden="true"')}
  </li>`

const moyen = (p) => `
  <li class="projet moyen" data-categories="${p.categories.join(' ')}">
    ${lien(p, `<div class="media">${media(p)}</div><div class="moyen-texte"><h3>${p.nom}</h3><p class="projet-type">${type(p)}</p><p class="projet-accroche">${p.accroche}</p></div>`)}
  </li>`

const compact = (p) => {
  const corps = `<h3>${p.nom}</h3><p class="projet-type">${type(p)}</p><p class="projet-accroche">${p.accroche}</p>`
  return `
  <li class="projet compact" data-categories="${p.categories.join(' ')}">
    ${p.contexte ? lien(p, `${corps}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h15M13 5l7 7-7 7"/></svg>`) : `<div>${corps}</div>`}
  </li>`
}
const RANGS = { majeur, moyen, compact }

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
const principales = () =>
  PRINCIPALES.map(
    ({ domaine, outils }) => `
    <div class="domaine">
      <h3>${domaine}</h3>
      <dl>${outils.map(({ nom, avec, ou }) => `<div><dt>${nom}</dt><dd>${avec ? `<b>avec ${avec}</b>` : ''}${ou}</dd></div>`).join('')}</dl>
    </div>`
  ).join('')
const complementaires = () => COMPLEMENTAIRES.map(({ nom, outils }) => `<div><h4>${nom}</h4><p>${outils.join(', ')}</p></div>`).join('')

export const BLOCS = {
  architecture,
  parcours: () => PARCOURS.map(etape).join(''),
  rail,
  filtres,
  projets: () => PROJETS.map((p) => RANGS[p.rang](p)).join(''),
  etudes: () => PROJETS.filter((p) => p.contexte).map(etude).join(''),
  principales,
  complementaires,
}
