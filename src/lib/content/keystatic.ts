import {createReader} from '@keystatic/core/reader';
import config from '../../../keystatic.config';
import {homeSchema,resourceSchema,legalSchema} from './schema';
export async function readHomeFromKeystatic(){const item=await createReader(process.cwd(),config).singletons.home.read();if(!item)throw new Error('content/home.json manquant');return homeSchema.parse(item)}
export async function readResourcesFromKeystatic(){const all=await createReader(process.cwd(),config).collections.resources.all();return all.map(({entry})=>resourceSchema.parse(entry)).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title,'fr'))}

export async function readLegalFromKeystatic(){const item=await createReader(process.cwd(),config).singletons.legal.read();if(!item)throw new Error("content/legal.json manquant");return legalSchema.parse(item)}
