# Website deployment with Forgejo and the shared API

This is a procedure, not an enabled workflow. The generic starter does not contain a publication workflow, FTP client, configured runner or credentials. Every website has its own repository, domain, build settings, permissions, publication workflow and rollback procedure. The shared API is deployed separately from `web-platform`. Never deploy or publish a site, change DNS or configure credentials without authorization.

## 1. Select and verify a target

1. Agree the target, URL, canonical hostname, hosting capability, deployment method, staging/prod separation, runner network and operator. For static hosting, produce `dist/` with Astro and transfer only the reviewed output. Keep Keystatic development-only and out of public artifacts.
2. Prefer encrypted SFTP or HTTPS-based deployment if the actual provider supports it. Infomaniak's Page Web basique/Starter documentation specifies plain FTP on port 21 without TLS for that offer. Plain FTP exposes credentials and contents in transit; Forgejo secrets do not encrypt that connection. Check the provider's current offer and alternatives before deciding: https://www.infomaniak.com/fr/support/faq/446/comprendre-les-protocoles-de-transfert-web
3. An FTP host, user, password, remote directory, port and active/passive mode are distinct settings. The remote directory must be verified with the actual account; `/` is not automatically the website root. Do not infer SFTP or FTPS support from a port or change a plain-FTP client to another protocol by changing only the port. Verify available space and file permissions.

## 2. Prepare the website repository

1. Add a project-specific Forgejo verification workflow, runner label and pinned reviewed checkout action. Verify Node/npm versions, outbound registry access and actual Forgejo/runner compatibility. An example verification sequence is:

```sh
npm ci
npm run check
npm run build
npm test
npm audit --audit-level=high
```

Tests may need a production build first. Run project-specific tests, artifact inspection and security checks as well. An audit is time-dependent and does not prove safety. Review trusted lockfiles and dependency scripts.
2. Supply `SITE_URL` and any deliberately implemented public settings, such as `PUBLIC_CONTACT_API_URL`, to the **actual build job**. Public variables are embedded in the output and are not secrets. Confirm the generated canonical URLs, sitemap, noindex/indexing state and real contact behavior; a configuration in a local `.env` does not automatically reach Forgejo.
3. Store deployment credentials in the protected Forgejo secret mechanism available on the instance. Organization-scoped secrets can be accessible beyond one repository; project-specific names are useful but do not enforce isolation. Use dedicated least-privilege accounts, protect the repository, branches, workflows, runner and secrets, and verify the real permissions. Never commit or print secrets or put them in a remote Git URL.
4. Configure and test a publication workflow for the chosen protocol and destination. Start with a manual action and explicit approval; protect who can modify or run it. Do not enable automatic production publication merely by adding a CI job. A typed confirmation is not a security boundary. Keep verification and deployment distinct; use a protected test destination before production.

## 3. Publish and recover safely

1. Before deploying, validate project content, asset rights, accessibility, legal notices, tracking/consent, form endpoint and actual delivery, SEO/indexing, redirects and domain. A `noindex` tag is not a preview access control.
2. Inventory the destination and make a restorable backup outside the publication root. Test rollback and verify capacity and permissions. Know exactly what a transfer script replaces, leaves behind and deletes; avoid destructive mirror/delete behavior unless specifically reviewed. Plain FTP or per-file replacement is not an atomic release and an interruption can leave a mixed version. Coordinate concurrent jobs.
3. After explicit approval, deploy the verified commit. Test public HTTPS, routes, pages, canonical URLs, sitemap, links, assets, form behavior, CSP and any enabled tracking/consent. Confirm the actual target and inspect errors. Handle stale files and redirects deliberately; a new build does not necessarily remove old files.
4. On failure stop concurrent deployment, restore the tested backup according to the project's procedure, and verify the public site. Preserve logs without credentials or form data. Record the deployed revision and outcome. Do not assume automatic rollback exists.

## 4. API deployment and monitoring are separate

The `web-platform` repository contains the Go API source, Compose examples, `docs/API-DEPLOYMENT.md` and its own Forgejo workflow. Site publication must not rebuild or deploy the API implicitly. The API workflow's infrastructure and security must be checked against the real deployment; it is not implied by this recipe. Configuration, site allowlists and SMTP secrets belong on the VPS, not in website repositories. Verify health, routing, CORS and SMTP separately. `/health` confirms service response, not delivery; external monitoring requires an explicitly designed reachable route and access controls.

## Existing reference

With access to the separate `bacworks-www` repository, inspect `docs/FORGEJO-DEPLOIEMENT.md`, `.forgejo/workflows/verification.yml`, `.forgejo/workflows/publication.yml` and `scripts/deploy_ftp.py`. They document one site's manual plain-FTP approach and are not included in or automatically inherited by the generic starter. The cited archive may differ from the deployed site; review its current revision, provider support, license, runner and destination before adapting. Do not copy bacworks credentials, destinations or organization secrets to another project.
