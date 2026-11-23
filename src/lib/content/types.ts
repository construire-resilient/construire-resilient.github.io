import type { z } from 'zod';
import type { homeSchema, resourceSchema } from './schema';
export type HomeContent = z.infer<typeof homeSchema>;
export type Resource = z.infer<typeof resourceSchema>;
