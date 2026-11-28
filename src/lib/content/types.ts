import type { z } from 'zod';
import type { homeSchema, resourceSchema, organisationSchema } from './schema';
export type HomeContent = z.infer<typeof homeSchema>;
export type Organisation = z.infer<typeof organisationSchema> & { slug: string };
// `publisher` est résolu depuis la collection organisations par l'adaptateur.
export type Resource = Omit<z.infer<typeof resourceSchema>, 'publisher'> & { publisher: Organisation };
