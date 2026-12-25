import { z } from 'zod';
import { slugs, kindValues } from './vocabulary.ts';
const nonBlank = z.string().refine(s=>s.trim().length>0,'Champ obligatoire');
const safeUrl = z.url().refine(s=>/^https?:\/\//i.test(s),'Adresse HTTP ou HTTPS requise');
// Valeur facultative d'un champ texte de Keystatic : absente, nulle ou vide valent null.
const optionalText = (rule: z.ZodType<string>) => z.union([rule, z.literal('')]).nullish().transform((v): string | null => (v ? v : null));
// Relation facultative : absente ou nulle vaut null ; une chaîne blanche reste refusée, car elle
// ne désigne aucune organisation alors qu'une relation a été renseignée.
const optionalRef = nonBlank.nullish().transform((v): string | null => (v ? v : null));
// ISBN-10 ou ISBN-13 : tirets et espaces admis, chiffre de contrôle vérifié.
const validIsbn = (value: string) => {
  const s = value.replace(/[-\s]/g, '').toUpperCase();
  if (/^97[89]\d{10}$/.test(s)) return [...s].reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  if (/^\d{9}[\dX]$/.test(s)) return ([...s.slice(0, 9)].reduce((t, d, i) => t + Number(d) * (10 - i), 0) + (s[9] === 'X' ? 10 : Number(s[9]))) % 11 === 0;
  return false;
};
// Métadonnées bibliographiques d'une ressource documentaire : auteurs, éditeur, année, ISBN.
// Toutes facultatives et sans relation avec la collection des organisations ; un objet
// entièrement vide — écrit par Keystatic quand l'objet n'est pas rempli — vaut absence.
const bibliographyFields = z.strictObject({authors:z.array(z.string()).nullish().transform((list)=>(list??[]).map((s)=>s.trim()).filter((s)=>s.length>0)),publisher:optionalText(nonBlank),year:z.number().int().min(1000).max(2100).nullish().transform((v)=>v??null),isbn:optionalText(z.string().refine(validIsbn,'ISBN-10 ou ISBN-13 invalide'))});
export const bibliographySchema = bibliographyFields.nullish().transform((b)=>b&&(b.authors.length>0||b.publisher||b.year||b.isbn)?b:null);
export const homeSchema=z.strictObject({headlinePrefix:nonBlank,headlineEmphasis:nonBlank,headlineSuffix:nonBlank,intro:nonBlank,visionHeading:nonBlank,visionLead:nonBlank,visionParagraph1:nonBlank,visionParagraph2:nonBlank,visionParagraph3:nonBlank,aboutHeading:nonBlank,aboutParagraph2:nonBlank,directoryHeading:nonBlank,directoryIntro:nonBlank,seoTitle:nonBlank,seoDescription:nonBlank});
// `publisher` reste la relation vers la collection des organisations pour les ressources qui
// en relèvent ; elle est facultative depuis l'ajout des ressources documentaires autonomes,
// dont l'éditeur est décrit par `bibliography`.
export const resourceSchema=z.strictObject({title:nonBlank,description:nonBlank,url:safeUrl,publisher:optionalRef,bibliography:bibliographySchema,keywords:z.string(),champs:z.array(z.enum(slugs('champ'))),themes:z.array(z.enum(slugs('theme'))),types:z.array(z.enum(slugs('type'))),profiles:z.array(z.enum(slugs('profil'))),moments:z.array(z.enum(slugs('moment'))),territories:z.array(z.enum(slugs('territoire'))),lastVerified:z.string().nullable(),featured:z.boolean(),order:z.number().int().nonnegative()});

export const organisationSchema=z.strictObject({name:nonBlank,url:safeUrl,agendaUrl:safeUrl.nullable(),kind:z.enum(kindValues)});
export const legalSchema=z.strictObject({notice:nonBlank,publisher:nonBlank,hosting:nonBlank,copyright:nonBlank,privacyNotice:nonBlank,controller:nonBlank,forms:nonBlank,services:nonBlank,rights:nonBlank});
