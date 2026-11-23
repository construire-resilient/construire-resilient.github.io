# Agent instructions for this website

- Read this file, the project's approved brief and mockup, and relevant local guidance in `docs/shared-guidance/`. If the snapshot is absent, request it or consult the shared web-platform repository; the website build must not depend on that repository.
- Respect this project's identity, audience, governance and editorial decisions. Do not copy another site's content, design, tracking or personal data without authorization.
- `PROJECT-BASE.md` records the starter version and the guidance snapshot. Record meaningful adaptations and update that record when incorporating reviewed shared changes.
- Astro output is static; local Keystatic is development-only. Never publish editor routes, secrets or the local server. The starter is intentionally non-indexable and contains reserved placeholder content and an example domain. Before publication complete project-specific content, URL, SEO, privacy, accessibility, security, tests and deployment review; enable indexing only with explicit approval.
- No contact, analytics, consent, CI or deployment service is enabled by the starter. Introduce integrations only after project-specific decisions and validation. Test actual behavior, including failure states.
- Run `npm ci`, `npm run check`, `npm run build`, then `npm test`. Test local editing and real delivery where applicable. Do not claim WCAG or legal compliance without an appropriate assessment.
- Do not push, publish, deploy, configure DNS, activate tracking or send real messages without explicit permission. Never expose credentials in code, logs or chat.

- For optional contact forms, Umami and Biskoui, follow `docs/shared-guidance/06-integrations.md`; for publication and API operations, follow `docs/shared-guidance/07-deployment.md`. If the snapshot is missing, obtain it from `web-platform` before implementing.

- Keep pages decoupled from the CMS through `src/lib/content/`. Follow `docs/shared-guidance/08-content-and-validation.md`: maintain contract, adapter, schema and tests together; do not assume a provider switch is automatic. Use targeted Zod validation and keep server-side Go validation independent.
