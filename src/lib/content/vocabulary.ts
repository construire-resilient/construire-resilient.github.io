// Source unique du vocabulaire : facettes, termes, groupes de filtres.
// Keystatic (options), Zod (enums), filtres du répertoire et recherche en dérivent.
// Modifier un identifiant (slug) impose de migrer les fichiers de content/resources/.
type Term = { slug: string; label: string; synonyms?: string[]; parent?: string; selectable?: boolean };
const t = <const T extends readonly Term[]>(list: T) => list;

export const terms = {
  theme: t([
    { slug: 'circularite', label: 'Circularité' },
    { slug: 'reemploi', label: 'Réemploi', synonyms: ['réutilisation', 'seconde vie', 'éléments de construction'] },
    { slug: 'energie', label: 'Énergie' },
    { slug: 'energie-grise', label: 'Énergie grise', synonyms: ['émissions grises', 'empreinte carbone des matériaux', 'gaz à effet de serre'] },
    { slug: 'transformation-bati', label: 'Transformation du bâti existant', synonyms: ['rénovation', 'transformer plutôt que démolir', 'surélévation', 'déconstruction'] },
  ]),
  type: t([
    { slug: 'outils', label: 'Outil' },
    { slug: 'reseaux', label: 'Réseau' },
    { slug: 'programme-soutien', label: 'Programme de soutien', synonyms: ['subvention', 'aide financière'] },
    { slug: 'referentiel-mesure', label: 'Référentiel et mesure', synonyms: ['indicateur', 'SIA 2032', 'bilan carbone'] },
    { slug: 'cadre-legal', label: 'Cadre légal', synonyms: ['loi', 'ordonnance', 'directive'] },
    { slug: 'etude', label: 'Étude' },
  ]),
  profil: t([
    { slug: 'maitre', label: 'Maîtrise d’ouvrage' },
    { slug: 'collectivite', label: 'Collectivité' },
    { slug: 'architecte', label: 'Architecture' },
    { slug: 'ingenieur', label: 'Ingénierie' },
    { slug: 'entreprise', label: 'Entreprise ou artisanat' },
    { slug: 'fournisseur', label: 'Fournisseur de solutions' },
  ]),
  moment: t([
    { slug: 'definir', label: 'Définir le projet' },
    { slug: 'diagnostiquer', label: 'Diagnostiquer, transformer ou démolir', synonyms: ['inventaire', 'diagnostic avant démolition'] },
    { slug: 'financer', label: 'Financer' },
    { slug: 'concevoir', label: 'Concevoir' },
    { slug: 'realiser', label: 'Réaliser' },
    { slug: 'exploiter', label: 'Exploiter et entretenir' },
  ]),
  // Territoire obligatoire : « national » (toute la Suisse) pour une portée nationale.
  // « national » et « romandie » couvrent leurs descendants mais ne sont pas proposés comme choix dans les filtres.
  territoire: t([
    { slug: 'national', label: 'National', selectable: false },
    { slug: 'romandie', label: 'Suisse romande', parent: 'national', selectable: false },
    { slug: 'vaud', label: 'Vaud', parent: 'romandie' },
    { slug: 'geneve', label: 'Genève', parent: 'romandie' },
    { slug: 'fribourg', label: 'Fribourg', parent: 'romandie' },
    { slug: 'valais', label: 'Valais', parent: 'romandie' },
    { slug: 'neuchatel', label: 'Neuchâtel', parent: 'romandie' },
    { slug: 'jura', label: 'Jura', parent: 'romandie' },
    { slug: 'berne', label: 'Berne · Jura bernois', parent: 'romandie' },
  ]),
} as const;

// Nature des organisations (collection `organisations`), informative : pas de filtre pour l'instant.
export const organisationKinds = [
  { value: 'association', label: 'Association ou réseau' },
  { value: 'administration', label: 'Administration publique' },
  { value: 'recherche', label: 'Recherche et formation' },
  { value: 'entreprise', label: 'Entreprise' },
] as const;

export type FacetId = keyof typeof terms;
export type TermSlug<F extends FacetId> = (typeof terms)[F][number]['slug'];

// `field` : nom du champ dans le contenu d'une ressource ; `required` : au moins un terme exigé.
export const facets = {
  theme: { label: 'Thèmes', field: 'themes', required: true },
  type: { label: 'Types', field: 'types', required: true },
  profil: { label: 'Profils', field: 'profiles', required: true },
  moment: { label: 'Moments du projet', field: 'moments', required: true },
  territoire: { label: 'Territoires', field: 'territories', required: true },
} as const satisfies Record<FacetId, { label: string; field: string; required: boolean }>;

// Groupes affichés dans le répertoire ; `id` sert aux attributs data-facet.
export const filterGroups = [
  { id: 'theme', label: 'Thèmes et types', summary: 'Tous les thèmes', instruction: 'Choisir un ou plusieurs thèmes', facets: ['theme', 'type'] },
  { id: 'profil', label: 'Votre profil', summary: 'Tous les profils', instruction: 'Choisir un ou plusieurs profils', facets: ['profil'] },
  { id: 'moment', label: 'Moment du projet', summary: 'Tous les moments', instruction: 'Choisir un ou plusieurs moments', facets: ['moment'] },
  { id: 'territoire', label: 'Territoire', summary: 'Tous les territoires', instruction: 'Choisir un ou plusieurs territoires', facets: ['territoire'] },
] as const satisfies readonly { id: string; label: string; summary: string; instruction: string; facets: readonly FacetId[] }[];

export const kindValues = organisationKinds.map((k) => k.value) as unknown as [(typeof organisationKinds)[number]['value'], ...(typeof organisationKinds)[number]['value'][]];
export const facetIds = Object.keys(terms) as FacetId[];
export const slugs = <F extends FacetId>(facet: F) => terms[facet].map((x) => x.slug) as unknown as [TermSlug<F>, ...TermSlug<F>[]];
export const termOptions = (facet: FacetId) => terms[facet].map((x) => ({ label: x.label, value: x.slug }));

const find = (facet: FacetId, slug: string): Term | undefined => (terms[facet] as readonly Term[]).find((x) => x.slug === slug);
export const ancestors = (facet: FacetId, slug: string): string[] => {
  const out: string[] = [];
  for (let p = find(facet, slug)?.parent; p; p = find(facet, p)?.parent) out.push(p);
  return out;
};

export type ResourceTerms = { themes: readonly string[]; types: readonly string[]; profiles: readonly string[]; moments: readonly string[]; territories: readonly string[] };
const used = (resources: readonly ResourceTerms[], facet: FacetId) => resources.flatMap((r) => r[facets[facet].field]);

// Synonymes des termes d'une ressource, ajoutés à la recherche (thèmes, types, moments).
export const synonymsFor = (r: ResourceTerms) =>
  (['theme', 'type', 'moment'] as const).flatMap((f) => r[facets[f].field].flatMap((s) => find(f, s)?.synonyms ?? []));

// Termes à proposer dans les filtres : sélectionnables et couverts par au moins une ressource.
// Un terme territorial est couvert par ses ancêtres et ses descendants utilisés.
export function visibleTerms(facet: FacetId, resources: readonly ResourceTerms[]) {
  const u = used(resources, facet);
  return (terms[facet] as readonly Term[]).filter((x) => {
    if (x.selectable === false) return false;
    if (facet !== 'territoire') return u.includes(x.slug);
    return u.includes(x.slug) || u.some((v) => ancestors(facet, v).includes(x.slug) || ancestors(facet, x.slug).includes(v));
  });
}

// Contrôles à la construction : erreurs bloquantes et informations.
export function checkResources(resources: readonly (ResourceTerms & { title: string })[]) {
  const errors: string[] = [];
  const notes: string[] = [];
  for (const r of resources)
    for (const f of facetIds)
      if (facets[f].required && r[facets[f].field].length === 0) errors.push(`${r.title} : aucun terme dans « ${facets[f].label} »`);
  for (const f of facetIds) {
    const shown = visibleTerms(f, resources).map((x) => x.slug);
    for (const x of terms[f] as readonly Term[]) if (x.selectable !== false && !shown.includes(x.slug)) notes.push(`terme sans ressource, masqué dans les filtres : ${f}:${x.slug}`);
  }
  return { errors, notes };
}

// Étiquette affichée au-dessus du titre : organisation puis types (ordre du vocabulaire).
export const typeLabels = (r: { types: readonly string[] }) => terms.type.filter((x) => r.types.includes(x.slug)).map((x) => x.label);
export const resourceLabel = (r: { types: readonly string[]; publisher: { name: string } }) => [r.publisher.name, typeLabels(r).join(', ')].filter(Boolean).join(' · ');
// Texte de recherche invisible : mots-clés libres, organisation et synonymes des termes.
export const searchText = (r: ResourceTerms & { keywords: string; publisher: { name: string } }) => [r.keywords, r.publisher.name, ...synonymsFor(r)].join(' ').trim();
