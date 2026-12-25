import test from 'node:test';import assert from 'node:assert/strict';import {readFile,access} from 'node:fs/promises';
const staticPages=[
  'index.html', 'ressources/index.html', 'mentions-legales/index.html',
  'confidentialite/index.html', 'fondements/index.html',
  'reflexions/pourquoi-construire-resilient/index.html',
];
test('all static pages are in French and are noindex',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');assert.match(h,/lang="fr-CH"/);assert.match(h,/noindex, nofollow/);assert.match(h,/rel="canonical"/);assert.match(h,/Aller au contenu/);}});
test('editor is absent from production',async()=>{await assert.rejects(access('dist/keystatic'));await assert.rejects(access('dist/api/keystatic'))});
test('directory contains the approved resource names and no date column',async()=>{let h=await readFile('dist/ressources/index.html','utf8');const names=['Cirkla','Salza','Minergie','ecobau','SméO','Atlas of Regenerative Materials','Programme Bâtiments','Guide de la construction circulaire','Déchets de chantier','Reuse-LCA','Swiss-Inv','Cadre juridique du réemploi','L’entreprise hyper-locale'];for(const x of names)assert.match(h,new RegExp(x));assert.equal([...h.slice(h.indexOf('id="resources"')).matchAll(/<article class="card"/g)].length,names.length);assert.doesNotMatch(h,/<th[^>]*>Dernière vérification/)});
test('directory intro carries the territorial wording and keeps its title',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.match(h,/<h1>Explorer les ressources\.<\/h1>/);assert.match(h,/Une sélection de connaissances, d’outils et d’initiatives pour éclairer les décisions, nourrir les réflexions et accompagner les expérimentations en faveur de la résilience des territoires\./);assert.doesNotMatch(h,/Guides, outils et réseaux pour la construction durable/)});

test('filters come from the vocabulary and every filter value exists on a card',async()=>{const h=await readFile('dist/ressources/index.html','utf8');for(const x of ['Champ d’exploration','Thématique','Type de ressource','Territoire','Programme de soutien','Réemploi'])assert.match(h,new RegExp(x));assert.doesNotMatch(h,/Thèmes et types|Votre profil|Moment du projet/);const cards=[...h.matchAll(/<article class="card"[^>]*>/g)].map(m=>m[0]);const present=new Set(cards.flatMap(c=>[...c.matchAll(/data-(?:champs|themes|types|profils|moments|territoires)="([^"]*)"/g)].flatMap(m=>m[1].split(' ')).filter(Boolean)));for(const m of h.matchAll(/<input type="checkbox" value="([^"]+)"/g))assert.ok(present.has(m[1])||['vaud','geneve','fribourg','valais','neuchatel','jura','berne'].includes(m[1]),m[1]);assert.match(h,/data-themes="[^"]*reemploi[^"]*"/);assert.match(h,/data-types="[^"]*outils[^"]*"/);assert.match(h,/data-search="[^"]*émissions grises/)});

test('theme and resource type are two separate filters, each with its own dropdown',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.equal([...h.matchAll(/data-facet="theme"/g)].length,1);assert.equal([...h.matchAll(/data-facet="type"/g)].length,1);assert.match(h,/data-facet="theme" data-attr="themes"[^>]*data-default="Toutes les thématiques"/);assert.match(h,/data-facet="type" data-attr="types"[^>]*data-default="Tous les types"/);const fieldset=facet=>h.match(new RegExp('data-facet="'+facet+'"[\\s\\S]*?<fieldset>(.*?)</fieldset>'))?.[1];assert.ok(fieldset('theme')&&fieldset('type'));assert.match(fieldset('theme'),/value="reemploi"/);assert.doesNotMatch(fieldset('theme'),/value="(?:outils|reseaux|etude)"/);assert.match(fieldset('type'),/value="outils"/);assert.doesNotMatch(fieldset('type'),/value="(?:reemploi|circularite)"/)});

test('public concerned and project phase are removed from the filters, with no dropdown left',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.doesNotMatch(h,/Filtres complémentaires|Public concerné|Phase du projet/);assert.doesNotMatch(h,/data-facet="profil"|data-facet="moment"/);assert.doesNotMatch(h,/facet-sublabel|data-group="complementaire"/);assert.equal([...h.matchAll(/<details class="multi"[^>]*>/g)].length,4,'un volet par filtre principal');assert.deepEqual([...h.matchAll(/<details class="multi"[^>]*data-group="([^"]+)"/g)].map(m=>m[1]),['champ','theme','type','territoire'])});

test('the profile and phase metadata are preserved on every resource and in the search',async()=>{const h=await readFile('dist/ressources/index.html','utf8');const cards=[...h.slice(h.indexOf('id="resources"')).matchAll(/<article class="card"[^>]*>/g)].map(m=>m[0]);assert.equal(cards.length,13);for(const c of cards){assert.match(c,/data-profils="[^"]+"/);assert.match(c,/data-moments="[^"]+"/)}const fs=[...h.matchAll(/data-profils="([^"]*)"/g)].flatMap(m=>m[1].split(' '));assert.ok(fs.includes('maitre')&&fs.includes('collectivite')&&fs.includes('fournisseur'),'profils conservés');const ms=[...h.matchAll(/data-moments="([^"]*)"/g)].flatMap(m=>m[1].split(' '));assert.ok(ms.includes('financer')&&ms.includes('diagnostiquer')&&ms.includes('exploiter'),'phases conservées');assert.match(h,/data-search="[^"]*inventaire/,'synonyme d’une phase dans la recherche');assert.match(h,/data-search="[^"]*diagnostic avant démolition/)});

test('the exploration field filter is rendered because two fields are represented, with no empty category',async()=>{const h=await readFile('dist/ressources/index.html','utf8');const block=h.match(/<details class="multi" data-facet="champ"[^>]*>(.*?)<\/details>/s)?.[1];assert.ok(block,'champ d’exploration absent');assert.deepEqual([...block.matchAll(/<input type="checkbox" value="([^"]+)"/g)].map(m=>m[1]),['construire','produire']);assert.doesNotMatch(block,/value="vivre"/);const cards=[...h.slice(h.indexOf('id="resources"')).matchAll(/<article class="card"[^>]*>/g)].map(m=>m[0]);assert.ok(cards.every(c=>/data-champs="[^"]+"/.test(c)));const multi=(c)=>c.match(/data-champs="([^"]*)"/)[1].split(' ');assert.ok(cards.some(c=>multi(c).length>1),'au moins une ressource relève de plusieurs champs');for(const m of h.matchAll(/data-facet="([a-z]+)"/g))assert.ok(cards.some(c=>c.includes('data-'+({theme:'themes',type:'types',territoire:'territoires',champ:'champs'}[m[1]])+'=')),m[1])});
test('each resource shows its publisher above the title in cards and in the table',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.match(h,/<th scope="col">Publié par<\/th>/);assert.equal([...h.slice(h.indexOf('id="resources"')).matchAll(/<p class="tag">[^<]+ · [^<]+<\/p>/g)].length,12,'douze ressources rattachées à une organisation');assert.match(h,/<p class="tag">ETH Zurich · Outil<\/p>/);assert.match(h,/<p class="tag">Cirkla · Outil, Référentiel et mesure<\/p>/);assert.match(h,/<p class="tag">Ouvrage<\/p>/,'ressource sans organisation : l’étiquette ne porte que le type');assert.match(h,/data-search="[^"]*Cirkla/)});
test('robots blocks crawlers',async()=>assert.match(await readFile('dist/robots.txt','utf8'),/Disallow: \/\s/));
test('shared brand uses the local SVG symbol and keeps PNG touch icons',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');assert.equal([...h.matchAll(/<img[^>]*class="brand"[^>]*>/g)].length,0);assert.match(h,/src="\/assets\/images\/symbole\.svg"/);assert.doesNotMatch(h,/symbole-provisoire\.png/);assert.match(h,/favicon-32\.png/);assert.match(h,/apple-touch-icon\.png/);}});

test('legal pages reuse the shared navigation, footer and local icons',async()=>{for(const f of ['mentions-legales/index.html','confidentialite/index.html']){const h=await readFile('dist/'+f,'utf8');assert.match(h,/class="header"/);assert.match(h,/class="footer"/);assert.match(h,/id="global-search"/);assert.match(h,/favicon-32\.png/);assert.match(h,/apple-touch-icon\.png/);}});
test('all external links open a new tab safely',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');for(const m of h.matchAll(/<a\b[^>]*href="https?:[^>]*>/g)){assert.match(m[0],/target="_blank"/);assert.match(m[0],/rel="noopener noreferrer"/);}}});

test('search text includes the publisher and term synonyms, and the tag is built from publisher and types',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.match(h,/data-search="[^"]*Etat|data-search="[^"]*État de Vaud/);assert.doesNotMatch(h,/class="tag">[^<]*\(/)});

test('the homepage presents the territorial laboratory and retains its contact entry point', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /Construire les conditions d’une\s*<em>prospérité durable<\/em>\./);
  assert.match(html, /Construire Résilient est une initiative ouverte aux personnes qui souhaitent croiser leurs expériences, approfondir des questions communes et contribuer à la résilience des territoires\./);
  assert.match(html, /<h2>Une idée ou une question \?<\/h2>/);
  assert.match(html, /Vous souhaitez partager une expérience, approfondir une problématique ou explorer une piste de travail \? Échangeons autour de cette initiative\./);
  assert.match(html, /Le formulaire ci-dessous n’est pas encore actif : aucun message ne peut être transmis tant que le service de contact n’est pas configuré et validé\./);
  assert.match(html, /Un laboratoire d’idées et d’expérimentation au service d’un commun, pour explorer comment créer de la valeur économique tout en préservant les ressources et les conditions de vie des territoires\./);
  assert.doesNotMatch(html, /Le premier champ abordé est la construction|linkedin\.com|Sustainability, for real\./i);
  assert.match(html, /href="\/fondements\/"[^>]*>Réflexions<\/a>/);
  assert.match(html, /id="contact-form"/);
});

test('the homepage gives the vision and the method an editorial composition', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const vision = html.match(/<section class="manifest" id="vision">(.*?)<\/section>/s)?.[1];
  const method = html.match(/<section class="method" id="demarche">(.*?)<\/section>/s)?.[1];
  assert.ok(vision && method);
  assert.match(vision, /<h2>Valoriser l’existant\. Créer de la valeur dans la durée\. Avancer ensemble\.<\/h2>/);
  assert.doesNotMatch(html, /Faire avec l’existant\./);
  assert.match(vision, /<div class="convictions">(?:<p><strong>[^<]+<\/strong> [^<]+<\/p>){3}<\/div>/);
  assert.doesNotMatch(vision, /class="(?:principle|card|tile)"/);
  const steps = [...method.matchAll(/<div class="method-step">\s*<h3>([^<]+)<\/h3>/g)].map(([, name]) => name);
  assert.deepEqual(steps, ['Penser', 'Expérimenter', 'Partager']);
  assert.doesNotMatch(method, /<(?:ol|ul|svg)\b/);
  for (const sentence of [
    'Croiser les connaissances, les expériences et les perspectives pour mieux comprendre les enjeux des territoires.',
    'Explorer et éprouver progressivement des pistes de réponse à des besoins concrets, avec les acteurs qui souhaitent s’y associer.',
    'Mettre en commun les connaissances, les expériences et les enseignements pour permettre leur appropriation et leur réutilisation.',
  ]) assert.ok(method.includes(sentence), sentence);
  assert.match(method, /href="\/fondements\/">Lire les réflexions/);
  assert.match(method, /href="\/ressources\/">Explorer les ressources/);
});

test('the three exploration fields carry the retained themes, in equal standing, above the preserved common base', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const section = html.match(/<section class="fields" id="champs"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(section);
  const fields = [...section.matchAll(/<article class="field">\s*<h3>([^<]+)<\/h3>\s*<p class="field-subtitle">([^<]+)<\/p>[\s\S]*?<ul>(.*?)<\/ul>/g)]
    .map(([, name, scope, list]) => ({ name, scope, topics: [...list.matchAll(/<li>([^<]+)<\/li>/g)].map(([, t]) => t) }));
  assert.deepEqual(fields.map((f) => f.name), ['Construire', 'Produire', 'Vivre']);
  assert.deepEqual(fields.map((f) => f.topics), [
    ['Sobriété et réemploi', 'Énergie et infrastructures', 'Architecture et urbanisme'],
    ['Économie productive et compétences', 'Filières, industrie et agriculture', 'Énergie, alimentation et circularité'],
    ['Usages, mobilité et proximité', 'Formation et cohésion sociale', 'Gouvernance et adaptation collective'],
  ]);
  for (const topic of ['Sobriété, efficacité et réemploi', 'Patrimoine, rénovation et aménagement', 'Entreprises et services']) {
    assert.ok(!section.includes(topic), topic);
  }
  assert.deepEqual(fields.map((f) => f.scope), [
    'Le cadre bâti et les infrastructures',
    'L’économie productive et les ressources',
    'La société et la qualité de vie',
  ]);
  // Un seul champ porte un dossier ; Produire et Vivre ne sont pas présentés comme secondaires, et le bâti n’est nommé qu’une fois comme première exploration.
  assert.equal([...section.matchAll(/href="\/reflexions\/pourquoi-construire-resilient\/"/g)].length, 1);
  assert.match(section, /<h2 id="fields-title">Trois champs d’exploration\.<\/h2>\s*<p class="fields-intro">Le cadre bâti, l’économie et la vie collective se façonnent mutuellement\. À partir d’une première exploration du cadre bâti, la démarche s’ouvre aux interdépendances entre ces trois champs\.<\/p>/);
  assert.ok(!/premier terrain|premier champ|champ principal|champ pilote|champs? secondaires?/i.test(section));
  const base = section.match(/<div class="shared-ground">(.*?)<\/div>/s)?.[1];
  assert.ok(base);
  assert.match(base, /<h3>Ressources naturelles et écosystèmes<\/h3>/);
  assert.match(base, /Les sols, l’eau, les forêts, la biodiversité et le climat constituent le socle commun aux trois champs\. Les préserver, c’est maintenir les conditions de la prospérité future\./);
});

test('the vision states the broader third principle without losing the two others', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const vision = html.match(/<section class="manifest" id="vision">(.*?)<\/section>/s)?.[1];
  assert.ok(vision);
  assert.match(vision, /<p class="lead">La prospérité d’un territoire repose sur sa capacité à créer de la valeur dans la durée, à préserver les ressources dont il dépend et à s’adapter aux changements\.<\/p>/);
  assert.match(vision, /<p><strong>Partir du territoire<\/strong> Mobiliser les savoir-faire locaux et diversifier les possibilités d’approvisionnement\.<\/p>/);
  assert.match(vision, /<p><strong>Préserver les ressources<\/strong> Maîtriser les besoins, faire durer les biens et favoriser le réemploi\.<\/p>/);
  assert.match(vision, /<p><strong>Cultiver les liens<\/strong> Partager les connaissances et renforcer la coopération entre les métiers et les communautés\.<\/p>/);
  assert.doesNotMatch(vision, /Préserver la matière/);
});

test('the homepage resources section carries the directory introduction and its neutral wording', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const section = html.match(/<section class="directory preview" id="decouvrir">(.*?)<\/section>/s)?.[1];
  assert.ok(section);
  assert.match(section, /<h2>Des ressources pour aller plus loin\.<\/h2>/);
  assert.match(section, /<p>Une sélection de connaissances, d’outils et d’initiatives pour éclairer les décisions, nourrir les réflexions et accompagner les expérimentations en faveur de la résilience des territoires\.<\/p>/);
  assert.doesNotMatch(section, /première sélection|s’élargira progressivement|consacrés au cadre bâti/);
  assert.match(section, /Un référencement ne signifie pas un partenariat ni une recommandation exclusive\./);
  assert.equal([...section.matchAll(/<article class="card"/g)].length, 3, 'trois ressources mises en avant');
  const directory = await readFile('dist/ressources/index.html', 'utf8');
  const intro = directory.match(/<div class="dir-intro">[\s\S]*?<p>([^<]+)<\/p>/)?.[1];
  assert.equal(intro, 'Une sélection de connaissances, d’outils et d’initiatives pour éclairer les décisions, nourrir les réflexions et accompagner les expérimentations en faveur de la résilience des territoires.');
});

test('the about section keeps its title and first paragraph and states the collective ambition without implying a team', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const section = html.match(/<section class="about" id="apropos">(.*?)<\/section>/s)?.[1];
  assert.ok(section);
  assert.match(section, /<h2>Un projet qui se construit ensemble\.<\/h2>/);
  assert.match(section, /<p>Construire Résilient est une initiative ouverte aux personnes qui souhaitent croiser leurs expériences, approfondir des questions communes et contribuer à la résilience des territoires\.<\/p>/);
  assert.match(section, /<p>Elle a vocation à faire émerger des réflexions, des publications et des expérimentations nourries par la diversité des métiers et des savoir-faire\.<\/p>/);
  assert.doesNotMatch(section, /démarre par le cadre bâti|gouvernance partagée|s’ouvrir progressivement à des contributeurs/);
});

test('the landing page metadata and sharing tags carry no construction-only positioning', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /<title>Construire Résilient \| Prospérité et résilience des territoires<\/title>/);
  assert.match(head, /<meta name="description" content="Un laboratoire d’idées et d’expérimentation pour explorer les liens entre économie durable, ressources naturelles et résilience des territoires\.">/);
  assert.match(head, /<meta property="og:title" content="Construire Résilient \| Prospérité et résilience des territoires">/);
  assert.match(head, /<meta property="og:description" content="Un laboratoire d’idées et d’expérimentation pour explorer les liens entre économie durable, ressources naturelles et résilience des territoires\.">/);
  assert.match(head, /<meta property="og:locale" content="fr_CH">/);
  assert.match(head, /"@type":"WebSite","name":"Construire Résilient"/);
  assert.doesNotMatch(head, /bâti|construction durable|génie civil/i);
  for (const wording of ['primaire', 'première sélection', 'démarre par le cadre bâti', 'Préserver la matière']) {
    assert.ok(!html.includes(wording), wording);
  }
});

test('reflections and the building dossier have direct routes, section links and closed statistical sources', async () => {
  const foundations = await readFile('dist/fondements/index.html', 'utf8');
  const dossier = await readFile('dist/reflexions/pourquoi-construire-resilient/index.html', 'utf8');
  assert.match(foundations, /data-theme="slate"/);
  assert.match(dossier, /data-theme="slate"/);
  assert.match(foundations, /href="\/#vision"/);
  assert.match(foundations, /href="\/reflexions\/pourquoi-construire-resilient\/"/);
  assert.match(dossier, /href="\/fondements\/#dossiers"/);
  for (const html of [foundations, dossier]) {
    const fragments = [...html.matchAll(/<nav class="section-nav"[^>]*>(.*?)<\/nav>/gs)][0][1];
    for (const [, id] of fragments.matchAll(/href="#([a-z]+)"/g)) {
      assert.ok(html.includes('id="' + id + '"'), id);
    }
  }
  assert.match(foundations, /<details class="source-details">\s*<summary>Sources statistiques et périmètres<\/summary>/);
});

test('the building dossier states its context figures and their sources', async () => {
  const dossier = await readFile('dist/reflexions/pourquoi-construire-resilient/index.html', 'utf8');
  const body = dossier.match(/<article>(.*)<\/article>/s)?.[1];
  assert.ok(body);
  assert.match(dossier, /<h1>Pourquoi construire résilient \?<\/h1>/);
  assert.match(dossier, /class="reflection-lead">Préserver la valeur du cadre bâti et renforcer la résilience des territoires\./);
  assert.match(body, /Ce dossier relève du champ <strong>Construire<\/strong>, consacré au cadre bâti et aux infrastructures\./);
  assert.match(body, /ce dossier n’épuise donc pas son périmètre\./);
  assert.match(body, /Les décisions prises en matière de construction, de transformation et d’exploitation du patrimoine engagent des ressources, des capitaux et des coûts pour plusieurs décennies\./);
  const figures = [...body.matchAll(/<li><p class="context-value">([^<]+)<\/p><p class="context-meaning">([^<]+)<\/p><p class="context-scope">([^<]+)<\/p><p class="context-status">([^<]+)<\/p><p class="context-source"><a href="(https:\/\/[^"]+)"[^>]*>([^<]+)<\/a>/g)];
  assert.equal(figures.length, 3);
  assert.deepEqual(figures.map((m) => m[1]), ['≈ 40 %', '16–18 Mt', '21 %']);
  assert.deepEqual(figures.map((m) => m[6]), ['OFEN — Bâtiments', 'OFEV — Économie circulaire', 'DGE Vaud — Rapport 2024']);
  assert.deepEqual(figures.map((m) => m[4]), ['Ordre de grandeur', 'Ordre de grandeur', 'Donnée cantonale']);
  for (const [, , , , , url] of figures) assert.match(url, /^https:\/\//);
});

test('the building dossier carries the five editorial axes and the granulats distribution', async () => {
  const dossier = await readFile('dist/reflexions/pourquoi-construire-resilient/index.html', 'utf8');
  const body = dossier.match(/<article>(.*)<\/article>/s)?.[1];
  const headings = [...body.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]);
  for (const expected of [
    'Interroger le besoin avant d’investir',
    'Concevoir et exploiter dans la durée',
    'Préserver la valeur des matériaux',
    'Renforcer les filières et les capacités territoriales',
    'Coopérer au-delà des intérêts individuels',
    'Au-delà du cadre bâti',
    'Perspectives de travail',
  ]) assert.ok(headings.includes(expected), expected);

  // Cinq axes en lignes éditoriales, sans numérotation ni cartes.
  const axes = [...body.matchAll(/<ul class="editorial-rows" role="list">(.*?)<\/ul>/gs)][0][1];
  assert.deepEqual([...axes.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), [
    'Coûts du cycle de vie', 'Sobriété et efficacité énergétique', 'Ressources renouvelables',
    'Maintenabilité et réparabilité', 'Adaptabilité des usages',
  ]);
  assert.doesNotMatch(axes, /<(?:ol|li value)/);
  assert.doesNotMatch(body, /class="(?:card|dossier-tile|capital-grid)/);

  // Figure : barre en trois segments, légende et volumes, source auprès du chiffre.
  const figure = body.match(/<figure class="distribution">(.*?)<\/figure>/s)?.[1];
  assert.ok(figure);
  assert.match(figure, /<figcaption><span class="distribution-title">Approvisionnement en granulats dans le canton de Vaud en 2024<\/span><span class="distribution-total">Volume total : <strong>2,168 millions de m³<\/strong><\/span><\/figcaption>/);
  const bar = figure.match(/<div class="distribution-bar" role="img" aria-label="([^"]+)">(.*?)<\/div>/s);
  assert.ok(bar);
  assert.match(bar[1], /54 % de granulats naturels indigènes, 21 % de granulats recyclés, 25 % de granulats importés/);
  assert.deepEqual([...bar[2].matchAll(/style="--share:(\d+)"/g)].map((m) => m[1]), ['54', '21', '25']);
  const key = [...figure.matchAll(/<li><span class="key-swatch tone-(\w+)"[^>]*><\/span><span class="key-share">([^<]+)<\/span><span class="key-label">([^<]+)<\/span><span class="key-volume">([^<]+)<\/span><\/li>/g)];
  assert.deepEqual(key.map((m) => [m[2], m[3], m[4]]), [
    ['54 %', 'Granulats naturels indigènes', '1 175 000 m³'],
    ['21 %', 'Granulats recyclés', '460 300 m³'],
    ['25 %', 'Granulats importés', '533 000 m³'],
  ]);
  assert.match(figure, /DGE Vaud — Carrières, gravières, décharges et recyclage des déchets minéraux, rapport 2024, publié en décembre 2025/);
  assert.match(body, /href="https:\/\/doi\.org\/10\.1787\/94e3a8ea-en"/);
  assert.match(body, /href="https:\/\/www\.kbob\.admin\.ch\/fr\/construction-durable"/);
});

test('the building dossier opens to the other fields and to contributions', async () => {
  const dossier = await readFile('dist/reflexions/pourquoi-construire-resilient/index.html', 'utf8');
  const body = dossier.match(/<article>(.*)<\/article>/s)?.[1];
  const fields = body.match(/<section id="interdependances">(.*?)<\/section>/s)?.[1];
  assert.ok(fields);
  assert.deepEqual([...fields.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), [
    'Produire', 'Vivre', 'Ressources naturelles et écosystèmes',
  ]);
  assert.match(fields, /<a href="\/fondements\/">Prospérité et résilience des territoires<\/a>/);
  const questions = body.match(/<ul class="questions" role="list">(.*?)<\/ul>/s)?.[1];
  assert.equal([...questions.matchAll(/<li>/g)].length, 5);
  assert.match(questions, /Comment comparer des investissements sur l’ensemble de leur cycle de vie \?/);
  assert.match(body, /href="\/ressources\/">Explorer les ressources/);
  assert.match(body, /href="\/#contact">Contribuer à la réflexion/);
});

test('the foundations present two sourced indicators in each of the four blocks', async () => {
  const html = await readFile('dist/fondements/index.html', 'utf8');
  const section = html.match(/<section id="indicateurs">(.*?)<\/section>/s)?.[1];
  assert.ok(section);
  assert.match(section, /<h2>Des enjeux interdépendants<\/h2>/);
  const blocks = [...section.matchAll(/<ul class="indicator-values" role="list">(.*?)<\/ul>\s*<p class="indicator-reading">/gs)];
  assert.equal(blocks.length, 4);
  const expected = [
    ['52 %', '2,17 millions de m³'],
    ['215,3 Mrd CHF', '48,5 Mt'],
    ['12,6 à 23,8 CHF/m²', '≈ 2 km / &gt; 8 km'],
    ['42 %', '395 km²'],
  ];
  blocks.forEach(([, block], index) => {
    const values = [...block.matchAll(/class="indicator-value">([^<]+)/g)].map(([, value]) => value);
    assert.deepEqual(values, expected[index]);
    assert.equal([...block.matchAll(/class="indicator-source"><a href="https:\/\//g)].length, 2);
  });
  assert.match(blocks[1][1], /Estimation officielle de l’OFS/);
  assert.match(section, /Socle transversal aux trois champs/);
});
test('the standalone book is rendered in the three views with a sober bibliography', async () => {
  const h = await readFile('dist/ressources/index.html', 'utf8');
  const directory = h.slice(h.indexOf('id="resources"'));
  // Vue cartes : étiquette de type seule, notice sous le titre, description et lien conservés.
  const card = directory.match(/<article class="card"[^>]*data-types="ouvrage"[^>]*>.*?<\/article>/s)?.[0];
  assert.ok(card, 'carte de l’ouvrage');
  assert.match(card, /<p class="tag">Ouvrage<\/p>/);
  assert.match(card, /<h3>L’entreprise hyper-locale : Réinventer les modèles économiques à partir des territoires<\/h3><p class="bibliography">Boris Chabanel, Arnaud Florentin, Élisabeth Laville, Annabelle Richard · Pearson · 2023 · ISBN 9782744068553<\/p><p>Un ouvrage qui explore la création de valeur/);
  assert.match(card, /href="https:\/\/payot\.ch\/p\/entreprise-hyper-locale-9782744068553"[^>]*>Visiter la ressource/);
  assert.equal([...card.matchAll(/<p class="bibliography">/g)].length, 1, 'une seule notice, sans doublon');
  // Aucune organisation rattachée : aucun lien d’agenda, sans erreur de rendu.
  assert.match(card, /data-agenda-url(?![=])/, 'aucun lien d’agenda sans organisation');
  // Le lien Payot a été vérifié avant renseignement de la date de vérification.
  assert.match(card, /data-last-verified="\d{4}-\d{2}-\d{2}"/, 'vérification datée');
  // Vue liste : la notice s’intercale entre le titre et la description.
  assert.match(card, /<\/h3><p class="bibliography">[^<]+<\/p><p>/);
  // Vue tableau : l’éditeur occupe la colonne « Publié par », la notice garde auteurs, année, ISBN.
  const row = directory.match(/<tr data-name="L’entreprise hyper-locale[^>]*>.*?<\/tr>/s)?.[0];
  assert.ok(row, 'ligne du tableau');
  assert.match(row, /<span class="bibliography">Boris Chabanel, Arnaud Florentin, Élisabeth Laville, Annabelle Richard · 2023 · ISBN 9782744068553<\/span>/);
  assert.match(row, /<td>Ouvrage<\/td><td>Pearson<\/td><\/tr>/);
  assert.doesNotMatch(row, /<td>—<\/td>/, 'l’éditeur bibliographique remplit la colonne');
  // Les ressources rattachées à une organisation gardent leur rendu : aucune notice ajoutée.
  const others = [...directory.matchAll(/<article class="card"[^>]*>.*?<\/article>/gs)].map((m) => m[0]).filter((c) => !c.includes('data-types="ouvrage"'));
  assert.equal(others.length, 12);
  assert.ok(others.every((c) => !c.includes('class="bibliography"')));
  assert.ok(others.every((c) => /data-agenda-url/.test(c)), 'les cartes des organisations gardent leur attribut d’agenda');
});

test('the bibliography is searchable by author, publisher, year and ISBN', async () => {
  const h = await readFile('dist/ressources/index.html', 'utf8');
  const card = h.slice(h.indexOf('id="resources"')).match(/<article class="card"[^>]*data-types="ouvrage"[^>]*>/s)?.[0];
  const search = card.match(/data-search="([^"]*)"/)?.[1];
  assert.ok(search);
  for (const expected of ['Boris Chabanel', 'Annabelle Richard', 'Pearson', '2023', '9782744068553']) assert.ok(search.includes(expected), expected);
  assert.match(card, /data-search="[^"]*économie locale/, 'synonyme de la thématique');
  assert.match(card, /data-search="[^"]*livre/, 'synonyme du type');
  // Le texte de recherche de l’en-tête reprend les mêmes métadonnées.
  for (const page of ['dist/mentions-legales/index.html', 'dist/confidentialite/index.html']) {
    const data = JSON.parse((await readFile(page, 'utf8')).match(/<script type="application\/json" id="header-search-data">(.*?)<\/script>/s)[1]);
    const entry = data.find((d) => d.title.startsWith('L’entreprise hyper-locale'));
    assert.ok(entry, page);
    for (const expected of ['Boris Chabanel', 'Pearson', '9782744068553']) assert.ok(entry.keywords.includes(expected), page + ' : ' + expected);
    assert.equal(entry.label, 'Ouvrage');
  }
});

test('the new filter values are offered once and filter the book alone', async () => {
  const h = await readFile('dist/ressources/index.html', 'utf8');
  const block = (facet) => h.match(new RegExp('<details class="multi" data-facet="' + facet + '"[\\s\\S]*?</details>'))?.[0];
  assert.equal([...block('theme').matchAll(/value="economie-territoriale"/g)].length, 1);
  assert.match(block('theme'), /> Économie territoriale</);
  assert.equal([...block('type').matchAll(/value="ouvrage"/g)].length, 1);
  assert.match(block('type'), /> Ouvrage</);
  assert.equal([...block('territoire').matchAll(/value="international"/g)].length, 1);
  assert.match(block('territoire'), /> International</);
  // Le territoire international ne fabrique pas de portée suisse : aucune portée héritée.
  assert.match(block('territoire'), /<input type="checkbox" value="international" data-scope="international"> International/);
  // La hiérarchie suisse reste intacte autour de lui.
  assert.match(block('territoire'), /value="vaud" data-scope="vaud romandie national"/);
  assert.doesNotMatch(block('territoire'), /value="national"/);
  // Chaque nouvelle valeur n’apparaît que sur la carte de l’ouvrage.
  const cards = [...h.slice(h.indexOf('id="resources"')).matchAll(/<article class="card"[^>]*>/g)].map((m) => m[0]);
  const values = (c, attr) => (c.match(new RegExp('data-' + attr + '="([^"]*)"'))?.[1] || '').split(' ').filter(Boolean);
  for (const [attr, value] of [['themes', 'economie-territoriale'], ['types', 'ouvrage'], ['territoires', 'international']]) {
    assert.deepEqual(cards.filter((c) => values(c, attr).includes(value)).length, 1, attr);
  }
  // Ni groupe complémentaire ni facette retirée ne reviennent.
  assert.doesNotMatch(h, /data-facet="profil"|data-facet="moment"|Filtres complémentaires/);
});
