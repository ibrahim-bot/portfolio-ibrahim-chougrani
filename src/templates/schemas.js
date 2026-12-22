// Schémas des projets qui n'ont pas de capture publiable.
// Ils résument un principe et ne prétendent jamais montrer une vraie interface.
import { PRIORITES, TOTAUX, TOTAL, nombre } from '../data/prospection.js'

export const echapper = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Les couches de la solution métier : ceux qui l'utilisent, l'application, la base.
const couches = () => {
  const boite = (x, y, w, h, texte, classe = '') => `<rect${classe ? ` class="${classe}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle">${texte}</text>`
  let magasins = ''
  for (let i = 0; i < 42; i++) magasins += `<rect class="magasin" x="${306 + (i % 14) * 31}" y="${40 + Math.floor(i / 14) * 24}" width="22" height="15" rx="2"/>`
  return `<svg class="schema schema-couches" viewBox="0 0 800 500" role="img" aria-label="Schéma : la centrale et plus de 40 magasins utilisent une application en VB.NET et C#, qui interroge une base Oracle en SQL et PL/SQL">
    <path class="fil" d="M166 146V206M518 146V206M400 278V364"/>
    ${boite(70, 34, 192, 112, 'Centrale')}<rect x="292" y="26" width="452" height="120" rx="7"/>${magasins}<text x="518" y="133" text-anchor="middle">Plus de 40 magasins</text>
    ${boite(70, 206, 674, 72, 'Application en VB.NET et C#', 'coeur')}
    <text class="petit" x="418" y="328">SQL, PL/SQL</text>
    <path class="base" d="M250 386V440C250 478 550 478 550 440V386"/><ellipse class="base" cx="400" cy="386" rx="150" ry="24"/><text x="400" y="440" text-anchor="middle">Oracle</text>
  </svg>`
}

// Les chiffres réels de l'outil de prospection.
const priorites = () => `
  <div class="schema schema-priorites">
    <p><b>${nombre(TOTAL)}</b> commerces analysés</p>
    <div class="pile" aria-hidden="true">${PRIORITES.map((p, i) => `<i class="p-${p.id}" style="flex-grow:${TOTAUX[i]}"></i>`).join('')}</div>
    <ul>${PRIORITES.map((p, i) => `<li><i class="p-${p.id}" aria-hidden="true"></i>${p.nom}<b>${nombre(TOTAUX[i])}</b></li>`).join('')}</ul>
  </div>`

const synchro = () => `
  <svg class="schema schema-synchro" viewBox="0 0 480 260" role="img" aria-label="Schéma : l’application et le système externe échangent par un service, qui reprend après une erreur">
    <path class="fil" d="M132 118H192M288 118H348"/><path class="fil retour" d="M264 146C264 214 216 214 216 150"/><path class="pointe" d="M209 158L216 147L223 158"/>
    <g class="boite"><rect x="24" y="88" width="108" height="60" rx="6"/><rect class="coeur" x="192" y="88" width="96" height="60" rx="6"/><rect x="348" y="88" width="108" height="60" rx="6"/></g>
    <g text-anchor="middle"><text x="78" y="123">Application</text><text x="240" y="123">Service</text><text x="402" y="123">Externe</text><text class="petit" x="240" y="228">Reprise après erreur</text></g>
  </svg>`

const etiquettes = () => {
  let s = ''
  for (let l = 0; l < 3; l++)
    for (let c = 0; c < 4; c++) {
      const x = 42 + c * 102
      const y = 26 + l * 72
      const plein = l * 4 + c < 5
      s += `<g${plein ? ' class="plein"' : ''}><rect x="${x}" y="${y}" width="90" height="60" rx="5"/>`
      if (plein) {
        s += `<path d="M${x + 11} ${y + 15}h${38 + ((l + c) % 3) * 12}M${x + 11} ${y + 25}h${26 + ((l * 2 + c) % 3) * 9}"/>`
        for (let b = 0; b < 15; b++) s += `<path class="barre" d="M${x + 12 + b * 4.5} ${y + 36}v14" stroke-width="${[1, 2, 1, 3, 1][(b * 3 + c + l) % 5]}"/>`
      }
      s += '</g>'
    }
  return `<svg class="schema schema-etiquettes" viewBox="0 0 480 260" role="img" aria-label="Schéma : une planche d’étiquettes en cours d’impression">${s}</svg>`
}

/* ------------------------------------------------ Extraits de vrai code */
const SOURCES = {
  decouper: `def decouper(case):
    s, w, n, e = case
    ml, mo = (s + n) / 2, (w + e) / 2
    return [(s, w, ml, mo), (s, mo, ml, e),
            (ml, w, n, mo), (ml, mo, n, e)]

# On commence par UNE seule case = toute la zone.
# Elle n'est redécoupée en 4 que si
# Google renvoie le maximum (60 résultats).
while a_faire:
    case = a_faire.pop(0)
    lieux, saturee = requete_case(case, requete, compteur)
    for p in lieux:
        tous[p["id"]] = p
    if saturee and (case[2] - case[0]) / 2 >= TAILLE_CASE_MIN:
        a_faire.extend(decouper(case))`,
  irc: `void run_server(t_env *e)
{
    while (true)
    {
        init_fd(e);
        e->ret = select(e->max + 1, &e->fd_read,
                        &e->fd_write, NULL, 0);
        check_fd(e);
    }
}

while (i < e->maxfd && e->ret > 0)
{
    if (FD_ISSET(i, &e->fd_read))
        e->fds[i].fct_read(e, i);
    if (FD_ISSET(i, &e->fd_write))
        e->fds[i].fct_write(e, i);`,
}
const MOTS = {
  python: /\b(def|return|while|for|in|if|and|not)\b/,
  cpp: /\b(void|while|if|true|NULL|int)\b/,
}
const colorer = (texte, langage) =>
  echapper(texte)
    .split('\n')
    .map((ligne) =>
      langage === 'python' && ligne.startsWith('#')
        ? `<i>${ligne}</i>`
        : ligne.replace(new RegExp(MOTS[langage].source, 'g'), '<b>$1</b>')
    )
    .join('\n')

export const extrait = ({ fichier, langage, source }) => `
  <figure class="code"><pre tabindex="0"><code>${colorer(SOURCES[source], langage)}</code></pre><figcaption>Extrait de ${fichier}</figcaption></figure>`

const irc = () => `<div class="schema schema-code" aria-hidden="true"><pre><code>${colorer(SOURCES.irc.split('\n').slice(0, 10).join('\n'), 'cpp')}</code></pre></div>`

export const SCHEMAS = { couches, priorites, synchro, etiquettes, irc }
