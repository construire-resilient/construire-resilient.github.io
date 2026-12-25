import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { parseSiteUrl } from './src/lib/config/site-url.mjs';

for (const f of ['content/analytics.json','content/consent.json']) {
  const c=JSON.parse(readFileSync(f, 'utf8'));
  if (c.enabled !== false) throw new Error(`${f}: intégration non implémentée, laisser enabled=false`);
}

const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
const siteURL = parseSiteUrl(process.env.SITE_URL || loadEnv(mode, process.cwd(), 'SITE_URL').SITE_URL || 'https://example.invalid');
// Chemin de base (profil GitHub Pages web-platform #33) : ce site utilisateur est servi à la racine, donc « / » par défaut.
const rawBasePath = process.env.SITE_BASE_PATH || '/';
const basePath = rawBasePath === '/' ? '/' : `/${rawBasePath.replace(/^\/+|\/+$/g, '')}/`;

// Replace the reserved domain before publishing. Keystatic is local-only.
export default defineConfig({
  site: siteURL,
  base: basePath,
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [
    react(),
    ...(process.env.NODE_ENV === 'development' ? [keystatic()] : []),
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/keystatic') }),
  ],
  vite: { plugins: [tailwindcss()] },
});
