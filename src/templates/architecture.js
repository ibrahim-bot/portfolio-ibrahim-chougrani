// Section « Développement applicatif » : les trois niveaux d'une application métier,
// et le trajet d'une action, de l'écran à la base puis retour.
// C'est un schéma de principe : aucune donnée, aucun écran d'un logiciel réel.
const LIGNES = [[58, 82, 34], [74, 64, 26], [50, 90, 38], [66, 72, 30], [60, 78, 22]]
const interfaceMetier = `
  <div class="niveau niveau-ecran">
    <p class="niveau-nom">Interface</p>
    <div class="outils" aria-hidden="true"><span class="champ-recherche"></span><span class="action">Valider</span></div>
    <table aria-hidden="true">
      <thead><tr><th>Référence</th><th>Désignation</th><th>Quantité</th><th>État</th></tr></thead>
      <tbody>${LIGNES.map(([a, b, c], i) => `<tr${i === 1 ? ' class="choisie"' : ''}><td><i style="width:${a}%"></i></td><td><i style="width:${b}%"></i></td><td><i style="width:${c}%"></i></td><td><i class="etat"></i></td></tr>`).join('')}</tbody>
    </table>
  </div>`

const logique = `
  <div class="niveau niveau-logique">
    <p class="niveau-nom">Logique métier</p>
    <pre aria-hidden="true"><code><b>public async</b> Task&lt;Commande&gt; <u>Valider</u>(<b>int</b> id)
{
    <b>var</b> commande = <b>await</b> depot.<u>Lire</u>(id);
    commande.<u>Controler</u>();
    <b>return await</b> depot.<u>Enregistrer</u>(commande);
}</code></pre>
  </div>`

const entite = (nom, champs, classe = '') => `<div class="entite${classe}"><b>${nom}</b>${champs.map(([c, cle]) => `<span${cle ? ` class="${cle}"` : ''}>${c}</span>`).join('')}</div>`
const donnees = `
  <div class="niveau niveau-base">
    <p class="niveau-nom">Données</p>
    <pre aria-hidden="true"><code><b>SELECT</b> * <b>FROM</b> commande <b>WHERE</b> id = <u>:id</u></code></pre>
    <div class="entites" aria-hidden="true">
      ${entite('ARTICLE', [['ID', 'cle'], ['LIBELLE']])}
      ${entite('LIGNE', [['ARTICLE_ID', 'cle'], ['COMMANDE_ID', 'cle']])}
      ${entite('COMMANDE', [['ID', 'cle'], ['STATUT']], ' choisie')}
    </div>
  </div>`

const passage = '<div class="trajet" aria-hidden="true"><i class="aller"></i><i class="retour"></i></div>'

export const architecture = () => `
  <figure class="archi" aria-label="Schéma : une application métier relie une interface, une logique en C# et une base de données">
    ${interfaceMetier}${passage}${logique}${passage}${donnees}
    <figcaption>Schéma de principe</figcaption>
  </figure>`
