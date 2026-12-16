# Website integrations: forms, Umami and Biskoui

This guide is an implementation recipe, not an enabled integration. The generic Astro starter ships an opt-in Biskoui loader. Contact forms and Umami tracking require project-level integration. A new website must implement, configure and test them in its own repository. The shared `web-platform` repository maintains this guidance and a separately deployed `services/web-api/`; website builds must not require access to a neighboring repository. Use the approved project brief, applicable provider documentation and a real test environment. Never copy another website's private configuration, credentials, identity or legal claims.

## 1. Contact form and shared web API

### Contract and decisions

The existing API exposes `POST /v1/contact/` and CORS preflight at the exact same path. It accepts JSON with the string fields `name`, `email`, `reason`, `message` and `website`. `name`, `email` and `message` are required. `reason` may be empty, otherwise it must exactly match a configured reason for the origin. `website` is the honeypot and must be empty. Unknown JSON fields are rejected. These constraints describe the supplied contact API: confirm the actual deployed version before integrating.

The API identifies the website from the exact `Origin` request header and the server-side site configuration; it does not trust a source name from the browser. Email includes that server-selected site name and the matching origin. Sites share the SMTP sender, the default `SMTP_TO` recipient and a global in-memory ceiling; a site entry may declare its own `recipient` and `rateLimitPerMinute`, derived server-side from the validated origin (never visitor-selected). Agree the recipient, form purpose, content and retention for each project before onboarding it. Origin and CORS are not authentication; direct clients can spoof `Origin`.

### Implementation steps

1. In the website repository, implement accessible labels, constraints, keyboard navigation, visible validation, loading, success and failure states. Add a no-JavaScript or failure contact alternative. Do not promise an email was sent unless the API accepts the request. Provide a hidden honeypot that is not focusable and does not trigger browser autofill. Document how input is processed.
2. Implement an explicit JSON mapping of exactly the accepted fields. Do not automatically send every form field. Extra fields for a resource submission need an agreed mapping into `message` or a separately specified and tested API extension; avoid silently losing information. The current API has no file-upload endpoint. Server-side validation and rate limits remain essential; neither a honeypot nor a browser check stops all spam.
3. A suggested public build variable is `PUBLIC_CONTACT_API_URL`, e.g. `https://api.example.org/v1/contact/`. This is a convention, **not implemented by the starter**. If adopted, explicitly read it in Astro, validate the URL and ensure the same value is supplied in the actual build and Forgejo job. Public build variables appear in generated HTML and must never contain secrets. With no configured endpoint, disable submission or clearly label a demonstration; do not silently simulate success.
4. On the API host, safely update the existing private `sites.json`: preserve other entries, register each exact HTTPS website origin without a path or trailing slash, and copy each reason exactly from the website form, including punctuation and accents. Older API builds support one `origin` per entry; a separately updated build may support an `origins` array. Verify the deployed version before choosing the syntax. Save a rollback copy and restart or recreate the existing container using its real Compose configuration; file replacement can require container recreation. Never expose SMTP credentials or print resolved Compose configuration into logs.
5. If the website has a CSP, explicitly allow the real API origin in `connect-src`. Check HTTPS, Traefik route and middleware, rate limits and anti-spam behavior, correct client IP handling, email delivery, logs and backups. API preflight tests do not send email:

```sh
curl -i -X OPTIONS 'https://api.example.org/v1/contact/' \
  -H 'Origin: https://www.example.org' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

Expect a successful response with `Access-Control-Allow-Origin` equal to the requesting origin. Repeat for each supported hostname. An upstream error can omit CORS headers. Test a permitted actual submission only with authorization and non-sensitive test data. A `204` means SMTP accepted the message, not that it reached the mailbox. Check the inbox. Verify blank and non-empty reasons, unknown origins, malformed requests, no JavaScript, honeypot, 429 and SMTP failure. Rate limits are shared and restart resets the in-memory limit. Record observed failures without personal data.

6. If multiple site forms need different fields, categories or destinations, establish and test the contract before changing the shared service. Coordinate API versioning, backward compatibility, recipients and cross-site regression tests. Never assume that a second site has a separate recipient or quota unless its server-side entry declares them.

Reference pattern, if the owner provides access to the separate `bacworks-www` repository: `src/components/ContactForm.astro`, `.env.example`, and `services/web-api/README.md` in `web-platform`. These are examples to review, not automatic dependencies or a guarantee that a deployed version matches.

## 2. Optional self-hosted Umami

Default for a new site: no tracker and no Umami requests. If the project elects to measure traffic:

1. Install and secure the actual Umami instance, create a site in its administration, and obtain the HTTPS tracker script URL, the site ID and the measured website hostnames. Protect the dashboard; test access to the collection endpoint separately. These tracker values are public, not credentials. Version, hosting, data, logs, retention and access must be assessed for the actual instance.
2. In the site repository, use a disabled-by-default configuration. The generic starter ships an env-gated tracker (`SITE_UMAMI_WEBSITE_ID`, optional `SITE_UMAMI_SRC_URL` for self-hosting) that injects the deferred script only when an identifier is set and fails the build on invalid values; a project needing `domains` restrictions or consent-gated loading can adapt that inclusion point or keep its own `content/analytics.json` (`enabled`, `scriptUrl`, `websiteId`, `domains`) as in the `bacworks-www` reference below. Do not place tokens or private credentials in a site configuration. `domains` contains site hostnames, such as `www.example.org`, not the analytics server hostname.
3. Add one tracker inclusion point in the common page layout and load it only in the chosen, reviewed mode. For the preferred consent-controlled setup, load the script **after actual authorization**, not merely after the banner is displayed. Exclude search parameters and fragments where supported; never deliberately send form data or personal identifiers as analytics events. Verify tracker attributes against the installed Umami version.
4. `data-domains` limits tracker execution but does not guarantee that the script is never fetched on an unwanted hostname. Disable the integration for local/staging builds unless they are intentionally configured for isolated tests. If a CSP is present, review the actual required `script-src` and `connect-src` origins for the site, without relaxing unrelated global policies.
5. Update the privacy notice for the actual processing, hosting, logs, retention and choices before activation. Obtain the appropriate legal review. No blanket cookie-free, anonymous, Swiss-hosted or consent-exempt claim is implied. See the official tracker configuration: https://docs.umami.is/docs/tracker-configuration

For an existing reference, `bacworks-www` contains `content/analytics.json`, `src/components/Umami.astro`, `src/lib/umami.mjs`, `src/lib/tracking.mjs` and `docs/UMAMI.md`. Review its current revision and license before adapting; those files are not in the starter or automatically synchronized.

## 3. Optional Biskoui consent manager

Default for a new site: Biskoui is not loaded. When consent management is required or chosen, determine the services, legal basis, purposes, jurisdictions and account plan before selecting behavior.

1. Register the relevant production and protected staging domains in Biskoui. Obtain the public `clientId` and use the installation snippet and SDK URL appropriate to the actual account plan. Consult https://developers.biskoui.ch/docs/install/script-snippet. Do not put account credentials or administrative API keys into the website.
2. In a generated site, set `SITE_BISKOUI_CLIENT_ID` to the public dashboard identifier and `SITE_BISKOUI_PLAN` to `standard` or `pro` according to the installation snippet. The starter initializes the SDK once per page and shows a keyboard-accessible preferences button after the SDK is ready. Keep any service keys in the project’s integration settings. Verify actual availability and naming of services in the account.
3. Choose exactly one owner for script injection: either Biskoui injects the tracker, or the website does so when the SDK confirms consent. Do not do both. For a website-owned integration, register handlers before loading the asynchronous SDK; on `biskoui:ready`, check `biskoui.hasAcceptedService(serviceKey)`, and on `biskoui:<service_key>_activated`, check again before loading exactly once. Fail closed if consent is absent, the SDK is blocked or initialization fails. Verify the current API at https://developers.biskoui.ch/docs/developer/javascript-sdk and with the actual account and SDK.
4. Design withdrawal deliberately: an already executed script cannot simply be unexecuted. Stop future collection using a tested vendor-supported mechanism or an appropriate page reload after a changed choice. Reopening preferences must remain possible. Do not claim instant synchronization across open tabs unless implemented and tested.
5. On protected staging, test a fresh browser: no Umami request before a decision or after rejection; one tracker load after acceptance; persistence after reload; reopening and withdrawal; no further collection after withdrawal; SDK failure, ad blockers, no JavaScript, mobile and keyboard. Inspect browser requests and the real Umami dashboard. Check the real CSP and ensure the consent banner itself is accessible. No automated test alone establishes compliance.
6. Update the site's privacy and cookie information for Biskoui and Umami only when actually enabled. Identify provider, subprocessors, hosting and transfers, data, purposes, retention and choices based on evidence and review. A config change cannot automatically establish legal compliance.

The separate `bacworks-www` reference contains `content/consent.json`, `src/lib/tracking.mjs`, `src/components/Umami.astro`, `docs/CONSENTEMENT.md`, and `docs/CONFIDENTIALITE-SERVICES.md`. The reference implementation was tested with a simulated SDK; validate the current real provider version and account before reuse. The loader handles Biskoui consent preferences. Each site configures services such as Umami separately.
