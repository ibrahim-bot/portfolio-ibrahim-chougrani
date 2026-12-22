// Technologies par ordre d'importance. « avec » : ce qui va avec ; « ou » : où elles ont servi.
export const PRINCIPALES = [
  {
    domaine: 'Développement applicatif',
    outils: [
      { nom: 'C#', avec: 'VB.NET', ou: 'Socara, Mecalux' },
      { nom: '.NET', avec: 'LINQ', ou: 'Socara, Mecalux' },
      { nom: 'SQL', avec: 'PL/SQL', ou: 'Socara' },
      { nom: 'Oracle', ou: 'Socara' },
    ],
  },
  {
    domaine: 'Développement web',
    outils: [
      { nom: 'JavaScript', avec: 'TypeScript', ou: 'Herrera, Yuumiam, The Void' },
      { nom: 'HTML, CSS', avec: 'Tailwind CSS', ou: 'Herrera, Yuumiam' },
      { nom: 'React', avec: 'Next.js, Three.js', ou: 'Freelance, The Void' },
      { nom: 'PHP', ou: 'E-satisfaction' },
    ],
  },
]

export const COMPLEMENTAIRES = [
  { nom: 'Langages', outils: ['Python', 'C, C++', 'Java, Kotlin', 'XML'] },
  { nom: 'Outils', outils: ['Git', 'Visual Studio', 'Jira, Confluence', 'Linux, Hyper-V'] },
  { nom: 'Bases de données', outils: ['SQL Server', 'PostgreSQL', 'MySQL', 'MongoDB'] },
  { nom: 'Web et création', outils: ['WordPress', 'UX/UI', 'Unreal Engine 5'] },
]
