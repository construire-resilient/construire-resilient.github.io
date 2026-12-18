import { z } from 'zod';
import { slugs, kindValues } from './vocabulary.ts';
const nonBlank = z.string().refine(s=>s.trim().length>0,'Champ obligatoire');
const safeUrl = z.url().refine(s=>/^https?:\/\//i.test(s),'Adresse HTTP ou HTTPS requise');
export const homeSchema=z.strictObject({headlinePrefix:nonBlank,headlineEmphasis:nonBlank,headlineSuffix:nonBlank,intro:nonBlank,visionHeading:nonBlank,visionLead:nonBlank,visionParagraph1:nonBlank,visionParagraph2:nonBlank,visionParagraph3:nonBlank,aboutHeading:nonBlank,aboutParagraph2:nonBlank,directoryHeading:nonBlank,directoryIntro:nonBlank,seoTitle:nonBlank,seoDescription:nonBlank});
export const resourceSchema=z.strictObject({title:nonBlank,description:nonBlank,url:safeUrl,publisher:nonBlank,keywords:z.string(),champs:z.array(z.enum(slugs('champ'))),themes:z.array(z.enum(slugs('theme'))),types:z.array(z.enum(slugs('type'))),profiles:z.array(z.enum(slugs('profil'))),moments:z.array(z.enum(slugs('moment'))),territories:z.array(z.enum(slugs('territoire'))),lastVerified:z.string().nullable(),featured:z.boolean(),order:z.number().int().nonnegative()});

export const organisationSchema=z.strictObject({name:nonBlank,url:safeUrl,agendaUrl:safeUrl.nullable(),kind:z.enum(kindValues)});
export const legalSchema=z.strictObject({notice:nonBlank,publisher:nonBlank,hosting:nonBlank,copyright:nonBlank,privacyNotice:nonBlank,controller:nonBlank,forms:nonBlank,services:nonBlank,rights:nonBlank});
