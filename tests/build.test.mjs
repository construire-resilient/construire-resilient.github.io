import test from 'node:test';import assert from 'node:assert/strict';import {readFile,access} from 'node:fs/promises';
const staticPages=[
  'index.html', 'ressources/index.html', 'mentions-legales/index.html',
  'confidentialite/index.html', 'fondements/index.html',
  'reflexions/pourquoi-construire-resilient/index.html',
];
test('all static pages are in French and are noindex',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');assert.match(h,/lang="fr-CH"/);assert.match(h,/noindex, nofollow/);assert.match(h,/rel="canonical"/);assert.match(h,/Aller au contenu/);}});
test('editor is absent from production',async()=>{await assert.rejects(access('dist/keystatic'));await assert.rejects(access('dist/api/keystatic'))});
test('directory contains the approved resource names and no date column',async()=>{let h=await readFile('dist/ressources/index.html','utf8');const names=['Cirkla','Salza','Minergie','ecobau','SméO','Atlas of Regenerative Materials','Programme Bâtiments','Guide de la construction circulaire','Déchets de chantier','Reuse-LCA','Swiss-Inv','Cadre juridique du réemploi'];for(const x of names)assert.match(h,new RegExp(x));assert.equal([...h.slice(h.indexOf('id="resources"')).matchAll(/<article class="card"/g)].length,names.length);assert.doesNotMatch(h,/<th[^>]*>Dernière vérification/)});
test('filters come from the vocabulary and every filter value exists on a card',async()=>{const h=await readFile('dist/ressources/index.html','utf8');for(const x of ['Thèmes et types','Votre profil','Moment du projet','Territoire','Financer','Diagnostiquer, transformer ou démolir','Programme de soutien','Réemploi'])assert.match(h,new RegExp(x));const cards=[...h.matchAll(/<article class="card"[^>]*>/g)].map(m=>m[0]);const present=new Set(cards.flatMap(c=>[...c.matchAll(/data-(?:categories|profils|moments|territoires)="([^"]*)"/g)].flatMap(m=>m[1].split(' '))));for(const m of h.matchAll(/<input type="checkbox" value="([^"]+)"/g))assert.ok(present.has(m[1])||['vaud','geneve','fribourg','valais','neuchatel','jura','berne'].includes(m[1]),m[1]);assert.match(h,/data-categories="[^"]*reemploi[^"]*"/);assert.match(h,/data-search="[^"]*émissions grises/)});
test('each resource shows its publisher above the title in cards and in the table',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.match(h,/<th scope="col">Publié par<\/th>/);assert.equal([...h.slice(h.indexOf('id="resources"')).matchAll(/<p class="tag">[^<]+ · [^<]+<\/p>/g)].length,12);assert.match(h,/<p class="tag">ETH Zurich · Outil<\/p>/);assert.match(h,/<p class="tag">Cirkla · Outil, Référentiel et mesure<\/p>/);assert.match(h,/data-search="[^"]*Cirkla/)});
test('robots blocks crawlers',async()=>assert.match(await readFile('dist/robots.txt','utf8'),/Disallow: \/\s/));
test('shared brand uses the local SVG symbol and keeps PNG touch icons',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');assert.equal([...h.matchAll(/<img[^>]*class="brand"[^>]*>/g)].length,0);assert.match(h,/src="\/assets\/images\/symbole\.svg"/);assert.doesNotMatch(h,/symbole-provisoire\.png/);assert.match(h,/favicon-32\.png/);assert.match(h,/apple-touch-icon\.png/);}});

test('legal pages reuse the shared navigation, footer and local icons',async()=>{for(const f of ['mentions-legales/index.html','confidentialite/index.html']){const h=await readFile('dist/'+f,'utf8');assert.match(h,/class="header"/);assert.match(h,/class="footer"/);assert.match(h,/id="global-search"/);assert.match(h,/favicon-32\.png/);assert.match(h,/apple-touch-icon\.png/);}});
test('all external links open a new tab safely',async()=>{for(const f of staticPages){const h=await readFile('dist/'+f,'utf8');for(const m of h.matchAll(/<a\b[^>]*href="https?:[^>]*>/g)){assert.match(m[0],/target="_blank"/);assert.match(m[0],/rel="noopener noreferrer"/);}}});

test('search text includes the publisher and term synonyms, and the tag is built from publisher and types',async()=>{const h=await readFile('dist/ressources/index.html','utf8');assert.match(h,/data-search="[^"]*Etat|data-search="[^"]*État de Vaud/);assert.doesNotMatch(h,/class="tag">[^<]*\(/)});

test('the homepage presents the territorial laboratory and retains its contact entry point', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /Construire les conditions d’une\s*<em>prospérité durable<\/em>\./);
  assert.match(html, /Construire Résilient est une initiative qui vise à ouvrir un espace de réflexion, d’expérimentation et de partage pour les personnes qui contribuent à la résilience des territoires\./);
  assert.match(html, /Vous souhaitez approfondir une problématique, explorer de nouvelles approches, expérimenter une solution ou contribuer à une réflexion collective \?/);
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
    'Explorer les interdépendances entre cadre bâti, économie, ressources et société et confronter les idées aux connaissances disponibles.',
    'Éprouver progressivement des pistes et des méthodes avec les acteurs qui souhaitent s’y associer, et en documenter les limites.',
    'Partager les connaissances, confronter les expériences et mettre les enseignements à disposition de tous pour favoriser leur réutilisation.',
  ]) assert.ok(method.includes(sentence), sentence);
  assert.match(method, /href="\/fondements\/">Lire les réflexions/);
  assert.match(method, /href="\/ressources\/">Explorer les ressources/);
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
