import { z } from 'zod';

const originSchema = z.string().min(1).refine((input) => {
  if (input !== input.trim() || /[?#]/.test(input)) return false;
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password && url.pathname === '/';
  } catch {
    return false;
  }
}, 'SITE_URL must be an HTTPS origin without credentials, path, query or fragment');

export function parseSiteUrl(input) {
  const parsed = originSchema.safeParse(input);
  if (!parsed.success) throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment');
  return new URL(parsed.data).origin;
}
