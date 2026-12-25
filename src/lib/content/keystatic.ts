import {createReader} from '@keystatic/core/reader';
import config from '../../../keystatic.config.ts';
import {homeSchema,resourceSchema,organisationSchema,legalSchema} from './schema.ts';
import type {Resource} from './types.ts';
import {checkResources} from './vocabulary.ts';
export async function readHomeFromKeystatic(){const item=await createReader(process.cwd(),config).singletons.home.read();if(!item)throw new Error('content/home.json manquant');return homeSchema.parse(item)}
// La relation `publisher` est facultative : une ressource documentaire autonome n'a pas
// d'organisation. Une relation renseignée vers une organisation absente reste une erreur.
export async function readResourcesFromKeystatic():Promise<Resource[]>{const reader=createReader(process.cwd(),config);const orgs=new Map((await reader.collections.organisations.all()).map(({slug,entry})=>[slug,{slug,...organisationSchema.parse(entry)}]));const all=await reader.collections.resources.all();const resources=all.map(({slug,entry})=>{const {publisher,...rest}=resourceSchema.parse(entry);const org=(publisher?orgs.get(publisher):null)??null;if(publisher&&!org)throw new Error(`Ressource « ${rest.title} » (${slug}) : organisation inconnue « ${publisher} »`);return {...rest,publisher:org}}).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title,'fr'));const {errors,notes}=checkResources(resources);if(errors.length)throw new Error('Ressources invalides :\n'+errors.join('\n'));notes.forEach(n=>console.info('[vocabulaire] '+n));const cited=new Set(resources.flatMap(r=>r.publisher?[r.publisher.slug]:[]));[...orgs.keys()].filter(k=>!cited.has(k)).forEach(k=>console.info('[organisations] sans ressource, non affichée : '+k));return resources}

export async function readLegalFromKeystatic(){const item=await createReader(process.cwd(),config).singletons.legal.read();if(!item)throw new Error("content/legal.json manquant");return legalSchema.parse(item)}
