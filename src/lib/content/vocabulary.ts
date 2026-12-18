// Source unique du vocabulaire : facettes, termes, groupes de filtres.
// Keystatic (options), Zod (enums), filtres du répertoire et recherche en dérivent.
// Modifier un identifiant (slug) impose de migrer les fichiers de content/resources/.
// Renommer un libellé n'y touche pas : les facettes `profiles` et `moments` gardent leurs
// identifiants bien qu'elles ne soient plus proposées comme filtres (voir filterGroups).
type Term = { slug: string; label: string; synonyms?: string[]; parent?: string; selectable?: boolean };
const t = <const T extends readonly Term[]>(list: T) => list;

export const terms = {
  // Champs d'exploration du laboratoire (accueil, section « champs »). Une ressource en relève
  // d'au moins un et peut en relever plusieurs : la classification reste multidimensionnelle.
  // « Ressources naturelles et écosystèmes » est le socle transversal des trois champs, pas un
  // quatrième champ ; il ne figure donc pas ici.
  champ: t([
    { slug: 'construire', label: 'Construire', synonyms: ['cadre bâti', 'infrastructures'] },
    { slug: 'produire', label: 'Produire', synonyms: ['économie productive', 'filières'] },
    { slug: 'vivre', label: 'Vivre', synonyms: ['qualité de vie', 'cohésion sociale'] },
  ]),
  theme: t([
    { slug: 'circularite', label: 'Circularité' },
    { slug: 'reemploi', label: 'Réemploi', synonyms: ['réutilisation', 'seconde vie', 'éléments de construction'] },
    { slug: 'energie', label: 'Énergie' },
    { slug: 'energie-grise', label: 'Énergie grise', synonyms: ['émissions grises', 'empreinte carbone des matériaux', 'gaz à effet de serre'] },
    { slug: 'transformation-bati', label: 'Transformation du bâti existant', synonyms: ['rénovation', 'transformer plutôt que démolir', 'surélévation', 'déconstruction'] },
    // Thématiques ouvertes à l'ensemble des enjeux territoriaux : elles reprennent les sujets
    // des trois champs d'exploration et du socle commun présentés sur l'accueil. Un terme sans
    // ressource reste masqué par visibleTerms : aucune catégorie vide n'est affichée.
    { slug: 'formation-competences', label: 'Formation et compétences' },
    { slug: 'infrastructures', label: 'Infrastructures' },
    { slug: 'patrimoine-amenagement', label: 'Patrimoine et aménagement' },
    { slug: 'economie-territoriale', label: 'Économie territoriale', synonyms: ['économie locale', 'ancrage local', 'modèles économiques territoriaux'] },
    { slug: 'entreprises-filieres', label: 'Entreprises et filières' },
    { slug: 'alimentation', label: 'Alimentation' },
    { slug: 'mobilite-proximite', label: 'Usages, mobilité et proximité' },
    { slug: 'cohesion-sociale', label: 'Cohésion sociale' },
    { slug: 'gouvernance-adaptation', label: 'Gouvernance et adaptation collective' },
    { slug: 'ressources-naturelles', label: 'Ressources naturelles et écosystèmes' },
  ]),
  type: t([
    { slug: 'outils', label: 'Outil' },
    { slug: 'reseaux', label: 'Réseau' },
    { slug: 'programme-soutien', label: 'Programme de soutien', synonyms: ['subvention', 'aide financière'] },
    { slug: 'referentiel-mesure', label: 'Référentiel et mesure', synonyms: ['indicateur', 'SIA 2032', 'bilan carbone'] },
    { slug: 'cadre-legal', label: 'Cadre légal', synonyms: ['loi', 'ordonnance', 'directive'] },
    { slug: 'etude', label: 'Étude' },
    // Ouvrage édité : livre, guide ou manuel publié, distinct d'une étude ou d'un outil en ligne.
    { slug: 'ouvrage', label: 'Ouvrage', synonyms: ['livre', 'manuel'] },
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
    // Territoire hors Suisse romande : un ouvrage ou une ressource de portée internationale.
    { slug: 'international', label: 'International' },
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

// `field` : nom du champ dans le contenu d'une ressource ; `attr` : clé `dataset` de l'attribut
// data-* porté par la carte (data-profils → dataset.profils) ; `required` : au moins un terme exigé.
export const facets = {
  champ: { label: 'Champs d’exploration', field: 'champs', attr: 'champs', required: true },
  theme: { label: 'Thématiques', field: 'themes', attr: 'themes', required: true },
  type: { label: 'Types de ressource', field: 'types', attr: 'types', required: true },
  profil: { label: 'Publics concernés', field: 'profiles', attr: 'profils', required: true },
  moment: { label: 'Phases du projet', field: 'moments', attr: 'moments', required: true },
  territoire: { label: 'Territoires', field: 'territories', attr: 'territoires', required: true },
} as const satisfies Record<FacetId, { label: string; field: string; attr: string; required: boolean }>;

// Groupes affichés dans le répertoire ; `id` sert aux attributs data-group.
// Quatre filtres principaux, chacun sur une seule facette : Champ d'exploration, Thématique,
// Type de ressource et Territoire. `profiles` et `moments` ne sont plus proposés comme filtres :
// leurs métadonnées restent dans les ressources, validées par Zod, éditables dans Keystatic et
// interrogées par la recherche.
// `minTerms` : nombre de choix visibles à partir duquel le groupe est affiché. Le champ
// d'exploration n'apparaît qu'à partir de deux champs représentés : un seul champ ne filtre rien.
// Les autres groupes restent affichés comme auparavant, même avec un seul choix utile.
export const filterGroups = [
  { id: 'champ', label: 'Champ d’exploration', minTerms: 2, facets: [{ id: 'champ', label: 'Champ d’exploration', summary: 'Tous les champs', instruction: 'Choisir un ou plusieurs champs d’exploration' }] },
  { id: 'theme', label: 'Thématique', facets: [{ id: 'theme', label: 'Thématique', summary: 'Toutes les thématiques', instruction: 'Choisir une ou plusieurs thématiques' }] },
  { id: 'type', label: 'Type de ressource', facets: [{ id: 'type', label: 'Type de ressource', summary: 'Tous les types', instruction: 'Choisir un ou plusieurs types de ressource' }] },
  { id: 'territoire', label: 'Territoire', facets: [{ id: 'territoire', label: 'Territoire', summary: 'Tous les territoires', instruction: 'Choisir un ou plusieurs territoires' }] },
] as const satisfies readonly { id: string; label: string; minTerms?: number; facets: readonly { id: FacetId; label: string; summary: string; instruction: string }[] }[];

export const kindValues = organisationKinds.map((k) => k.value) as unknown as [(typeof organisationKinds)[number]['value'], ...(typeof organisationKinds)[number]['value'][]];

// Facettes dans l'ordre du vocabulaire.
export const facetIds = Object.keys(terms) as FacetId[];

export const slugs = <F extends FacetId>(facet: F) => terms[facet].map((x) => x.slug) as unknown as [TermSlug<F>, ...TermSlug<F>[]];
export const termOptions = (facet: FacetId) => terms[facet].map((x) => ({ label: x.label, value: x.slug }));

const find = (facet: FacetId, slug: string): Term | undefined => (terms[facet] as readonly Term[]).find((x) => x.slug === slug);
export const ancestors = (facet: FacetId, slug: string): string[] => {
  const out: string[] = [];
  for (let p = find(facet, slug)?.parent; p; p = find(facet, p)?.parent) out.push(p);
  return out;
};

export type ResourceTerms = { champs: readonly string[]; themes: readonly string[]; types: readonly string[]; profiles: readonly string[]; moments: readonly string[]; territories: readonly string[] };
const used = (resources: readonly ResourceTerms[], facet: FacetId) => resources.flatMap((r) => r[facets[facet].field]);

// Synonymes des termes d'une ressource, ajoutés à la recherche (champs, thèmes, types, phases).
export const synonymsFor = (r: ResourceTerms) =>
  (['champ', 'theme', 'type', 'moment'] as const).flatMap((f) => r[facets[f].field].flatMap((s) => find(f, s)?.synonyms ?? []));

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

// Groupes réellement utiles : un groupe n'est affiché que si ses facettes offrent au moins
// `minTerms` choix visibles (1 par défaut). Le champ d'exploration n'apparaît donc que lorsque
// plusieurs champs sont représentés dans le répertoire ; aucune catégorie vide n'est affichée.
export const visibleFilterGroups = (resources: readonly ResourceTerms[]) =>
  filterGroups.filter((g) => {
    let n = 0;
    for (const f of g.facets) n += visibleTerms(f.id, resources).length;
    return n >= (('minTerms' in g ? g.minTerms : undefined) ?? 1);
  });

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
// Une ressource documentaire autonome n'a pas d'organisation : l'étiquette porte alors ses
// seuls types, l'éditeur relevant de la notice bibliographique et non d'un acteur référencé.
export const typeLabels = (r: { types: readonly string[] }) => terms.type.filter((x) => r.types.includes(x.slug)).map((x) => x.label);
export const resourceLabel = (r: { types: readonly string[]; publisher?: { name: string } | null }) => [r.publisher?.name ?? '', typeLabels(r).join(', ')].filter(Boolean).join(' · ');
// Notice bibliographique sobre : auteurs, éditeur, année et ISBN, sans mention vide.
// `omitPublisher` sert au tableau, où l'éditeur occupe déjà la colonne « Publié par ».
export const bibliographyLine = (
  b: { authors: readonly string[]; publisher: string | null; year: number | null; isbn: string | null },
  { omitPublisher = false }: { omitPublisher?: boolean } = {},
) => [...(b.authors.length ? [b.authors.join(', ')] : []), ...(b.publisher && !omitPublisher ? [b.publisher] : []), ...(b.year ? [String(b.year)] : []), ...(b.isbn ? [`ISBN ${b.isbn}`] : [])].join(' · ');
// Texte de recherche invisible : mots-clés libres, organisation, métadonnées bibliographiques
// (auteurs, éditeur, année, ISBN) et synonymes des termes.
export const searchText = (r: ResourceTerms & { keywords: string; publisher?: { name: string } | null; bibliography?: { authors: readonly string[]; publisher: string | null; year: number | null; isbn: string | null } | null }) =>
  [r.keywords, r.publisher?.name ?? '', ...(r.bibliography?.authors ?? []), r.bibliography?.publisher ?? '', r.bibliography?.year ?? '', r.bibliography?.isbn ?? '', ...synonymsFor(r)].join(' ').trim();
