import type { z } from 'zod';
import type { homeSchema, resourceSchema, organisationSchema } from './schema';
export type HomeContent = z.infer<typeof homeSchema>;
export type Organisation = z.infer<typeof organisationSchema> & { slug: string };
export type Bibliography = NonNullable<z.infer<typeof resourceSchema>['bibliography']>;
// `publisher` est résolu depuis la collection organisations par l'adaptateur ; il reste nul
// pour une ressource documentaire autonome, dont l'éditeur est porté par `bibliography`.
export type Resource = Omit<z.infer<typeof resourceSchema>, 'publisher'> & { publisher: Organisation | null };
