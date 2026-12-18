import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {homeSchema,resourceSchema,organisationSchema} from '../src/lib/content/schema.ts';import {terms,facets,filterGroups,visibleTerms,visibleFilterGroups,checkResources,ancestors,searchText,resourceLabel,bibliographyLine} from '../src/lib/content/vocabulary.ts';import {readdirSync} from 'node:fs';import {parseSiteUrl} from '../src/lib/config/site-url.mjs';import {parseContactUrl,parseContributionUrl} from '../src/lib/config/contact-url.mjs';
const home=JSON.parse(readFileSync('content/home.json'));const resource=JSON.parse(readFileSync('content/resources/cirkla.json'));
test('homepage passes validation',()=>assert.deepEqual(homeSchema.parse(home),home));
test('invalid homepage is rejected',()=>{for(const v of [{},{...home,intro:'  '},{...home,bad:'x'}])assert.equal(homeSchema.safeParse(v).success,false)});
test('resource valid and invalid URL or facet rejected',()=>{assert.equal(resourceSchema.safeParse(resource).success,true);assert.equal(resourceSchema.safeParse({...resource,url:'javascript:alert(1)'}).success,false);assert.equal(resourceSchema.safeParse({...resource,territories:['faux']}).success,false);assert.equal(resourceSchema.safeParse({...resource,champs:['faux']}).success,false);assert.equal(resourceSchema.safeParse({...resource,champs:undefined}).success,false)});
const resources=readdirSync('content/resources').map(f=>JSON.parse(readFileSync('content/resources/'+f)));
test('every resource file passes the schema and the vocabulary checks',()=>{for(const r of resources)assert.equal(resourceSchema.safeParse(r).success,true,r.title);assert.deepEqual(checkResources(resources).errors,[])});
const orgs=Object.fromEntries(readdirSync('content/organisations').map(f=>[f.replace(/\.json$/,''),JSON.parse(readFileSync('content/organisations/'+f))]));
test('organisations pass the schema and every resource points to an existing one',()=>{for(const [k,o] of Object.entries(orgs))assert.equal(organisationSchema.safeParse(o).success,true,k);for(const r of resources){if(r.publisher===undefined)continue;assert.ok(orgs[r.publisher],r.title+' : '+r.publisher)}assert.equal(organisationSchema.safeParse({...Object.values(orgs)[0],kind:'faux'}).success,false);assert.equal(resourceSchema.safeParse({...resource,publisher:' '}).success,false);assert.equal(resourceSchema.safeParse({...resource,agendaUrl:null}).success,false);assert.equal(organisationSchema.safeParse({...Object.values(orgs)[0],agendaUrl:'javascript:alert(1)'}).success,false);assert.equal(organisationSchema.safeParse({...Object.values(orgs)[0],agendaUrl:'https://example.org/agenda'}).success,true)});
test('every organisation is cited by at least one resource',()=>{const cited=new Set(resources.map(r=>r.publisher).filter(Boolean));for(const k of Object.keys(orgs))assert.ok(cited.has(k),k)});
test('resource without a term in a required facet is reported',()=>{assert.equal(checkResources([{...resource,moments:[]}]).errors.length,1);assert.equal(checkResources([{...resource,territories:[]}]).errors.length,1);assert.equal(checkResources([{...resource,champs:[]}]).errors.length,1)});
test('vocabulary is consistent',()=>{for(const f of Object.keys(terms)){const slugs=terms[f].map(x=>x.slug);assert.equal(new Set(slugs).size,slugs.length);for(const x of terms[f])if(x.parent)assert.ok(slugs.includes(x.parent))}for(const g of filterGroups)for(const f of g.facets)assert.ok(facets[f.id]);assert.deepEqual(ancestors('territoire','vaud'),['romandie','national'])});
test('hidden terms: national scopes are not choosable, unused terms are hidden',()=>{const t=visibleTerms('territoire',[{...resource,territories:['vaud']}]).map(x=>x.slug);assert.deepEqual(t,['vaud']);assert.ok(!visibleTerms('territoire',[{...resource,territories:['national']}]).some(x=>x.slug==='national'));assert.equal(visibleTerms('theme',[{...resource,themes:['reemploi']}]).length,1)});
test('a resource may belong to several exploration fields at once',()=>{const one={...resource,champs:['construire']};const two={...resource,champs:['construire','produire']};assert.equal(visibleTerms('champ',[one]).length,1);assert.deepEqual(visibleTerms('champ',[one,two]).map(x=>x.slug),['construire','produire']);assert.ok(resources.some(r=>r.champs.length>1),'le répertoire compte au moins une ressource multi-champs');for(const r of resources)assert.ok(r.champs.length>=1,r.title+' : aucun champ')});
test('the exploration field filter is only shown when it offers a real choice',()=>{const one={...resource,champs:['construire']};const two={...resource,champs:['produire']};assert.ok(!visibleFilterGroups([one]).some(g=>g.id==='champ'),'un seul champ ne filtre rien');assert.ok(visibleFilterGroups([one,two]).some(g=>g.id==='champ'));assert.deepEqual(visibleFilterGroups(resources).map(g=>g.id),['champ','theme','type','territoire'])});
test('filter groups expose the four main filters only',()=>{const byId=Object.fromEntries(filterGroups.map(g=>[g.id,g]));assert.deepEqual(Object.keys(byId),['champ','theme','type','territoire']);assert.equal(byId.champ.label,'Champ d’exploration');assert.equal(byId.theme.label,'Thématique');assert.equal(byId.type.label,'Type de ressource');assert.equal(byId.territoire.label,'Territoire');for(const g of filterGroups){assert.equal(g.facets.length,1,g.id);assert.ok(facets[g.facets[0].id],g.id)}assert.ok(!('complementaire' in byId),'plus de groupe de filtres complémentaires')});
test('profiles and phases are no longer filtered but stay validated and searchable',()=>{const shown=new Set(filterGroups.flatMap(g=>g.facets.map(f=>f.id)));assert.ok(!shown.has('profil'));assert.ok(!shown.has('moment'));assert.ok(facets.profil.required&&facets.moment.required,'les facettes restent obligatoires');assert.ok(terms.profil.length===6&&terms.moment.length===6);for(const r of resources){assert.ok(r.profiles.length>=1,r.title+' : aucun public');assert.ok(r.moments.length>=1,r.title+' : aucune phase')}for(const r of [{...resource}]){const t=searchText({...r,publisher:{name:'X'}});assert.ok(/inventaire|diagnostic avant démolition/.test(t),'synonyme de phase présent dans la recherche')}});
test('the thematic classification is open to territorial topics without empty categories',()=>{const slugs=terms.theme.map(x=>x.slug);assert.ok(slugs.includes('formation-competences'),'« Formation et compétences » est déclarée');for(const expected of ['infrastructures','patrimoine-amenagement','entreprises-filieres','alimentation','mobilite-proximite','cohesion-sociale','gouvernance-adaptation','ressources-naturelles'])assert.ok(slugs.includes(expected),expected);for(const r of resources)for(const t of r.themes)assert.ok(slugs.includes(t),r.title+' : '+t);const shown=visibleTerms('theme',resources).map(x=>x.slug);assert.deepEqual(shown,['circularite','reemploi','energie','energie-grise','transformation-bati'],'seuls les thèmes couverts sont proposés');assert.ok(!shown.includes('formation-competences'),'aucune catégorie vide affichée');const withFormation=[...resources,{...resource,title:'Test',themes:['formation-competences']}];assert.ok(visibleTerms('theme',withFormation).some(x=>x.slug==='formation-competences'),'le thème apparaît dès qu’une ressource le couvre');assert.ok(checkResources(resources).notes.some(n=>n.includes('theme:formation-competences')),'le terme non couvert est signalé à la construction')});
test('origin must be HTTPS without path',()=>{assert.equal(parseSiteUrl('https://example.org/'),'https://example.org');for(const x of ['http://example.org','https://example.org/x'])assert.throws(()=>parseSiteUrl(x))});
test('contact URL validates exact HTTPS route',()=>{assert.equal(parseContactUrl(''),'');assert.equal(parseContactUrl('https://api.bacworks.ch/v1/contact/'),'https://api.bacworks.ch/v1/contact/');for(const x of ['http://api.bacworks.ch/v1/contact/','https://api.bacworks.ch/v1/contact','https://api.bacworks.ch/v1/contact/?a=b'])assert.throws(()=>parseContactUrl(x))});

test('contribution URL validates exact HTTPS route',()=>{assert.equal(parseContributionUrl(''),'');assert.equal(parseContributionUrl('https://api.bacworks.ch/v1/contribution/'),'https://api.bacworks.ch/v1/contribution/');for(const x of ['http://api.bacworks.ch/v1/contribution/','https://api.bacworks.ch/v1/contribution','https://api.bacworks.ch/v1/contact/'])assert.throws(()=>parseContributionUrl(x))});

// Ressource documentaire autonome : aucun rattachement à la collection des organisations,
// ses métadonnées bibliographiques portent l'éditeur.
const bibliography={authors:['Boris Chabanel','Arnaud Florentin'],publisher:'Pearson',year:2023,isbn:'9782744068553'};
const standalone={...resource,title:'Ouvrage autonome',publisher:null,bibliography,types:['ouvrage'],themes:['economie-territoriale','circularite'],territories:['international'],champs:['produire']};
test('a resource may exist without an organisation, its publisher being bibliographic only',()=>{
  assert.equal(resourceSchema.safeParse(standalone).success,true);
  const parsed=resourceSchema.parse(standalone);
  assert.equal(parsed.publisher,null,'aucune organisation rattachée');
  assert.equal(parsed.bibliography.publisher,'Pearson','éditeur bibliographique conservé');
  assert.equal(parsed.bibliography.year,2023);
  assert.equal(parsed.bibliography.isbn,'9782744068553');
  // La relation facultative n'ouvre pas la porte à une valeur vide : blanc refusé, null admis.
  assert.equal(resourceSchema.safeParse({...resource,publisher:' '}).success,false);
  assert.equal(resourceSchema.safeParse({...resource,publisher:'',bibliography}).success,false);
  assert.equal(resourceSchema.safeParse({...resource,publisher:null}).success,true);
  assert.equal(resourceSchema.parse({...resource,publisher:null}).publisher,null);
  // Une ressource existante garde sa relation, sans changement de forme.
  assert.equal(resourceSchema.parse(resource).publisher,resource.publisher);
});
test('the bibliography is optional and validated as a whole',()=>{
  const withBib=(b)=>resourceSchema.safeParse({...resource,publisher:null,bibliography:b});
  assert.equal(resourceSchema.parse({...resource}).bibliography,null,'absente, la notice vaut null');
  assert.equal(resourceSchema.parse({...resource,bibliography:{authors:[],publisher:'',year:null,isbn:''}}).bibliography,null,'une notice entièrement vide vaut absence');
  assert.equal(withBib({authors:['Auteur']}).success,true,'les quatre propriétés sont facultatives');
  assert.equal(withBib({publisher:'Pearson'}).success,true);
  assert.equal(withBib({year:2023}).success,true);
  assert.equal(withBib({isbn:'9782744068553'}).success,true);
  assert.equal(withBib({authors:['A', ' ']}).data.bibliography.authors.length,1,'les entrées vides sont retirées');
  assert.equal(withBib({isbn:'978-2-7440-6855-3'}).success,true,'tirets admis');
  assert.equal(withBib({isbn:'043942089X'}).success,true,'ISBN-10 avec X');
  assert.equal(withBib({isbn:'9782744068554'}).success,false,'chiffre de contrôle faux');
  assert.equal(withBib({isbn:'12345'}).success,false,'format trop court');
  assert.equal(withBib({year:'2023'}).success,false,'année textuelle refusée');
  assert.equal(withBib({year:99}).success,false,'année hors bornes');
  assert.equal(withBib({year:2023.5}).success,false,'année entière exigée');
  assert.equal(withBib({authors:'Auteur'}).success,false,'liste d’auteurs exigée');
  assert.equal(withBib({inconnu:'x'}).success,false,'propriété inconnue refusée');
  assert.equal(withBib('Pearson').success,false,'notice textuelle refusée');
  // Les ressources existantes n'ont aucune notice et restent valides telles quelles.
  for(const r of resources){assert.equal(resourceSchema.safeParse(r).success,true,r.title);assert.equal(resourceSchema.parse(r).bibliography,null,r.title)}
});
test('bibliographic metadata feeds the label and the search text',()=>{
  const full=resourceSchema.parse(standalone);
  assert.equal(resourceLabel(full),'Ouvrage','sans organisation, l’étiquette ne porte que le type');
  assert.equal(resourceLabel({...resource,publisher:{name:'Cirkla'}}),'Cirkla · Réseau','l’organisation reste première');
  const search=searchText(full);
  for(const expected of ['Boris Chabanel','Arnaud Florentin','Pearson','2023','9782744068553','économie locale','ancrage local','livre','manuel','économique'])assert.ok(search.includes(expected),expected);
  assert.equal(bibliographyLine(bibliography),'Boris Chabanel, Arnaud Florentin · Pearson · 2023 · ISBN 9782744068553');
  assert.equal(bibliographyLine(bibliography,{omitPublisher:true}),'Boris Chabanel, Arnaud Florentin · 2023 · ISBN 9782744068553');
  assert.equal(bibliographyLine({authors:[],publisher:'Pearson',year:null,isbn:null}),'Pearson','aucune mention vide');
  // Le texte de recherche des ressources existantes est inchangé par l'ajout de la notice.
  assert.equal(searchText({...resource,bibliography:null}),searchText(resource));
});
test('the new vocabulary terms are declared once and remain filterable',()=>{
  assert.ok(terms.theme.some(x=>x.slug==='economie-territoriale'&&x.label==='Économie territoriale'));
  assert.ok(terms.type.some(x=>x.slug==='ouvrage'&&x.label==='Ouvrage'));
  assert.ok(terms.territoire.some(x=>x.slug==='international'&&x.label==='International'));
  assert.equal(new Set(terms.territoire.map(x=>x.slug)).size,terms.territoire.length,'identifiants uniques');
  assert.deepEqual(ancestors('territoire','international'),[],'« International » n’entre pas dans la hiérarchie suisse');
  assert.deepEqual(ancestors('territoire','vaud'),['romandie','national'],'la hiérarchie suisse est conservée');
  assert.deepEqual(terms.territoire.filter(x=>x.selectable===false).map(x=>x.slug),['national','romandie']);
  assert.deepEqual(visibleFilterGroups(resources).map(g=>g.id),['champ','theme','type','territoire'],'toujours quatre filtres principaux');
  // Aucun des trois termes n'est encore couvert par le répertoire : aucun n'est proposé dans les filtres.
  for(const [facet,slug] of [['theme','economie-territoriale'],['type','ouvrage'],['territoire','international']]){
    assert.ok(!visibleTerms(facet,resources).some(x=>x.slug===slug),facet+':'+slug);
    assert.ok(checkResources(resources).notes.some(n=>n.includes(facet+':'+slug)),facet+':'+slug+' signalé');
    assert.ok(visibleTerms(facet,[...resources,standalone]).some(x=>x.slug===slug),facet+':'+slug+' apparaît dès qu’une ressource le couvre');
  }
});
test('the new filter values combine with the existing ones',()=>{
  const matches=(r,sel)=>Object.entries(sel).every(([facet,choices])=>!choices.length||choices.some(v=>r[facets[facet].field].includes(v)));
  assert.ok(matches(standalone,{champ:['produire']}),'champ Produire');
  assert.ok(matches(standalone,{champ:['produire'],theme:['economie-territoriale'],type:['ouvrage'],territoire:['international']}),'les quatre filtres combinés');
  assert.ok(!matches(standalone,{champ:['produire'],type:['etude']}),'combinaison sans correspondance');
  const pool=[...resources,standalone];
  assert.equal(pool.filter(r=>matches(r,{theme:['economie-territoriale']})).length,1);
  assert.equal(pool.filter(r=>matches(r,{type:['ouvrage']})).length,1);
  assert.equal(pool.filter(r=>matches(r,{territoire:['international']})).length,1);
  assert.ok(pool.filter(r=>matches(r,{type:['ouvrage'],theme:['circularite']})).length===1,'la combinaison avec une thématique existante fonctionne');
});
