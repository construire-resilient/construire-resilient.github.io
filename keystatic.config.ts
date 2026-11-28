import { config, fields, singleton, collection } from '@keystatic/core';
import { facets, termOptions, organisationKinds } from './src/lib/content/vocabulary.ts';
const text = (label: string, multiline = false) => fields.text({label, multiline, validation:{isRequired:true}});
const facet = (id: keyof typeof facets) => fields.multiselect({label:facets[id].label,options:termOptions(id),defaultValue:[]});
export default config({
 storage:{kind:'local'}, ui:{brand:{name:'Construire Résilient'},navigation:{'Contenu':['home','resources','organisations','legal']}},
 singletons:{home:singleton({label:'Accueil et répertoire',path:'content/home',format:{data:'json'},schema:{
 headlinePrefix:text('Accroche : début'),headlineEmphasis:text('Accroche : italique'),headlineSuffix:text('Accroche : fin'),intro:text('Introduction',true),
 visionHeading:text('Vision : titre'),visionLead:text('Vision : introduction',true),visionParagraph1:text('Vision : paragraphe 1',true),visionParagraph2:text('Vision : paragraphe 2',true),visionParagraph3:text('Vision : paragraphe 3',true),
 aboutHeading:text('À propos : titre'),aboutParagraph2:text('À propos : deuxième paragraphe',true),directoryHeading:text('Répertoire : titre'),directoryIntro:text('Répertoire : introduction',true),seoTitle:text('Titre SEO'),seoDescription:text('Description SEO',true)
 } } ),legal:singleton({label:'Pages légales',path:'content/legal',format:{data:'json'},schema:{notice:text('Mentions légales : avertissement',true),publisher:text('Responsable du site',true),hosting:text('Hébergement',true),copyright:text('Contenus et droits',true),privacyNotice:text('Confidentialité : avertissement',true),controller:text('Responsable du traitement',true),forms:text('Formulaires',true),services:text('Journaux et services',true),rights:text('Droits des personnes',true)}})},
 collections:{organisations:collection({label:'Organisations',slugField:'name',path:'content/organisations/*',format:{data:'json'},schema:{name:fields.slug({name:{label:'Nom',validation:{isRequired:true}}}),url:fields.url({label:'Site de l’organisation',validation:{isRequired:true}}),kind:fields.select({label:'Nature',options:organisationKinds.map(k=>({label:k.label,value:k.value})),defaultValue:'association'})}}),resources:collection({label:'Ressources',slugField:'title',path:'content/resources/*',format:{data:'json'},schema:{
 title:fields.slug({name:{label:'Nom',validation:{isRequired:true}}}),description:text('Description courte',true),categoryLabel:text('Libellé du type'),url:fields.url({label:'Adresse de la ressource',validation:{isRequired:true}}),publisher:fields.relationship({label:'Publié par',collection:'organisations',validation:{isRequired:true}}),keywords:fields.text({label:'Mots-clés de recherche'}),
 themes:facet('theme'),types:facet('type'),profiles:facet('profil'),moments:facet('moment'),territories:facet('territoire'),
 agendaUrl:fields.url({label:'Lien agenda facultatif'}),lastVerified:fields.date({label:'Dernière vérification (non affichée)'}),featured:fields.checkbox({label:'Afficher sur l’accueil',defaultValue:false}),order:fields.integer({label:'Ordre',defaultValue:1,validation:{isRequired:true,min:0}})
 }})}
});