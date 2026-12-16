# Updating an existing site

- An existing site is a snapshot of the templates at its recorded source commit, not a live dependency. Never overwrite its files blindly with the current templates; port deliberately and keep its local adaptations.
- Read the site's `PROJECT-BASE.md` first: it records the template version, the source commit and the profile used. Then run `node scripts/site-updates.mjs <site-dir>` from the web-platform repository to list the template files changed since that commit, mapped to their paths in the site. The tool is read-only. In a shallow clone, run `git fetch --unshallow` first so the recorded commit resolves.
- Port the listed files one by one: modified files to review against the site's local adaptations, upstream additions to consider copying, upstream removals to review before deleting locally. After porting, run `npm ci && npm run verify` inside the site.
- When a template `package.json` changed, resynchronize the site's lockfile with `npm install` inside the site, then confirm `npm ci && npm run verify` still passes.
- Finish by updating the site's `PROJECT-BASE.md`: template version, new source commit and the refreshed `docs/shared-guidance/` snapshot. Do not push or publish without explicit approval.
