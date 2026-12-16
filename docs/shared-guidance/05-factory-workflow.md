# Website factory workflow

- Follow `docs/SITE-FACTORY.md` in web-platform when initializing an independent website; keep a local snapshot of shared guidance and record its source commit in the site. Website runtime and builds must not depend on a neighboring repository.
- Before creating a site, collect its configuration decisions with the interview in `docs/agents/10-site-configuration.md`; to update an existing site from an older template generation, follow `docs/agents/11-site-updates.md`.
- Start from the approved project's brief and mockup. Customize the generic starter, including the content language and design. Do not transfer another project's identity, data or permissions.
- Use the simplest editorial model that supports the actual workflow: singleton for one-off pages or settings, collection for repeatable entries. Keep Keystatic local and test editing and saving. Introduce extra components and services only for a demonstrated need.
- Starter `noindex` is a publication safeguard, not authentication. The placeholder domain, metadata and content must be changed before publication. Confirm preview access, asset rights, legal copy, accessibility and deployment readiness with the project owner.
- Review dependencies and locks, then run installation, check, build and tests. Test editorial workflows and important browser states. Do not promise WCAG compliance or SEO/GEO results.
- Shared improvements go into the base for future projects; document versions and migration.
