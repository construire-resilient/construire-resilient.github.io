# Site configuration interview

- Before creating a site with `scripts/create-site.sh`, collect the configuration decisions below from the project owner. Do not guess: each decision changes the generated site and its publication posture. Write the approved values into the generated site's `.env` and configuration, and keep the source commit recorded in its `PROJECT-BASE.md`.

| Decision | Setting | Canonical source |
| :--- | :--- | :--- |
| Canonical site origin | `SITE_URL` | `templates/astro-site/.env.example` |
| Profile: landing only or landing plus documentation | `--profile default\|docs` | `scripts/create-site.sh` |
| Deployment prefix | `SITE_BASE_PATH` | `templates/astro-site/.env.example` |
| Indexing posture | `SITE_INDEXING` (keep `preview`) | `templates/astro-site/.env.example` |
| Multilingual docs and landings | `SITE_DOCS_LOCALES` (`none`, `fr,de` or a subset) | `templates/astro-site/.env.example`, `astro.config.mjs` |
| Versioned documentation | `starlight-versions` plugin configuration | `templates/profiles/docs/astro.config.mjs` |
| Local search on the landing | `SITE_SEARCH` (`on` or `off`) | `templates/astro-site/.env.example` |
| Umami analytics | `SITE_UMAMI_WEBSITE_ID`, `SITE_UMAMI_SRC_URL` | `templates/astro-site/.env.example` |
| Biskoui consent | `SITE_BISKOUI_CLIENT_ID`, `SITE_BISKOUI_PLAN` | `templates/astro-site/.env.example` |

- The table collects the decisions; the implementation recipes for contact forms, Umami and Biskoui are in `docs/agents/06-integrations.md`, and the privacy rules they require are in `docs/agents/03-contact-privacy.md`.
- Keep `SITE_INDEXING=preview` until the domain, legal notices, accessibility and approval are complete; switching to `public` is an explicit, approved act.
- Never enable analytics or consent tooling without the owner-provided identifier; an empty value disables the integration. Do not place tokens or private credentials in a site configuration.
- After the decisions are recorded, generate a fresh site and run `npm ci && npm run verify` there before any further work. Do not push, publish or deploy without explicit approval.
