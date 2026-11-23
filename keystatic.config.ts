import { config, fields, singleton, collection } from '@keystatic/core';
const text = (label: string, multiline = false) => fields.text({label, multiline, validation:{isRequired:true}});
const opts = (values: [string,string][]) => values.map(([label,value])=>({label,value}));
export default config({
 storage:{kind:'local'}, ui:{brand:{name:'Construire Résilient'},navigation:{'Contenu':['home','resources','legal']}},
 singletons:{home:singleton({label:'Accueil et répertoire',path:'content/home',format:{data:'json'},schema:{
 headlinePrefix:text('Accroche : début'),headlineEmphasis:text('Accroche : italique'),headlineSuffix:text('Accroche : fin'),intro:text('Introduction',true),
 visionHeading:text('Vision : titre'),visionLead:text('Vision : introduction',true),visionParagraph1:text('Vision : paragraphe 1',true),visionParagraph2:text('Vision : paragraphe 2',true),visionParagraph3:text('Vision : paragraphe 3',true),
 aboutHeading:text('À propos : titre'),aboutParagraph2:text('À propos : deuxième paragraphe',true),directoryHeading:text('Répertoire : titre'),directoryIntro:text('Répertoire : introduction',true),seoTitle:text('Titre SEO'),seoDescription:text('Description SEO',true)
 } } ),legal:singleton({label:'Pages légales',path:'content/legal',format:{data:'json'},schema:{notice:text('Mentions légales : avertissement',true),publisher:text('Responsable du site',true),hosting:text('Hébergement',true),copyright:text('Contenus et droits',true),privacyNotice:text('Confidentialité : avertissement',true),controller:text('Responsable du traitement',true),forms:text('Formulaires',true),services:text('Journaux et services',true),rights:text('Droits des personnes',true)}})},
 collections:{resources:collection({label:'Ressources',slugField:'title',path:'content/resources/*',format:{data:'json'},schema:{
 title:fields.slug({name:{label:'Nom',validation:{isRequired:true}}}),description:text('Description courte',true),categoryLabel:text('Libellé du type'),url:fields.url({label:'Adresse de la ressource',validation:{isRequired:true}}),keywords:fields.text({label:'Mots-clés de recherche'}),
 themes:fields.multiselect({label:'Thèmes et types',options:opts([['Circularité','circularite'],['Énergie','energie'],['Outils','outils'],['Réseaux','reseaux']]),defaultValue:[]}),
 profiles:fields.multiselect({label:'Profils',options:opts([['Maîtrise d’ouvrage','maitre'],['Architecture','architecte'],['Ingénierie','ingenieur'],['Entreprise ou artisanat','entreprise'],['Fournisseur','fournisseur']]),defaultValue:[]}),
 moments:fields.multiselect({label:'Moments du projet',options:opts([['Définir','definir'],['Concevoir','concevoir'],['Réaliser','realiser'],['Exploiter','exploiter']]),defaultValue:[]}),
 territories:fields.multiselect({label:'Périmètre territorial',options:opts([['Non renseigné','non-renseigne'],['Suisse','national'],['Suisse romande','romandie'],['Vaud','vaud'],['Genève','geneve'],['Fribourg','fribourg'],['Valais','valais'],['Neuchâtel','neuchatel'],['Jura','jura'],['Jura bernois','berne']]),defaultValue:[]}),
 agendaUrl:fields.url({label:'Lien agenda facultatif'}),lastVerified:fields.date({label:'Dernière vérification (non affichée)'}),featured:fields.checkbox({label:'Afficher sur l’accueil',defaultValue:false}),order:fields.integer({label:'Ordre',defaultValue:1,validation:{isRequired:true,min:0}})
 }})}
});