# Content access and targeted validation

## Content provider boundary

A site built from `templates/astro-site` has a small content boundary in `src/lib/content/`:

- `types.ts` defines the `HomeContent` contract used by the page and the `ContentAdapter` interface for server-side reads.
- `index.ts` exposes `getHome()`, selects the adapter and validates its output against the site contract.
- `keystatic.ts` uses the Keystatic Reader API on the server or during the static build.
- `keystatic-editor.mjs` provides the editor integration and sitemap exclusion used by the Astro config in both profiles.
- `schema.ts` validates the contract with Zod. The initial home schema is strict and rejects missing, blank or unexpected properties.

Pages should use this boundary rather than importing the Keystatic Reader directly. When adding a project-specific content field, update the Keystatic editor schema, the contract, validation, adapter, rendering and tests together. Keep each model aligned with the approved content and editorial workflow. A new collection, resource model or additional interface is added only when required by that project.

To adopt a new provider, implement `ContentAdapter`, map its data to the website contract, and change the adapter import in `index.ts`. Update the editor integration in `astro.config.mjs`, the dependencies and the provider-specific tests as part of the same change. Do not assume the providers have interchangeable capabilities, media, drafts, permissions, languages or rendering modes. Test actual semantics and security. Do not implement speculative adapters, an authentication layer or a generic plugin system merely to anticipate a change. The adapter lives in the site repository; the built site does not require web-platform.

## Zod and trust boundaries

Zod is an explicit site dependency. The starter uses it to validate the home data and the `SITE_URL` configuration. `SITE_URL` must be a valid HTTPS origin without credentials, path, query or fragment. The reserved `https://example.invalid` default and `noindex` are deliberate safeguards, not production configuration or access control. Errors must not contain secrets or submitted personal data. A valid URL does not prove a real domain is controlled or safe.

Use validation at boundaries where it prevents real failures, such as configuration and external data. Avoid blindly duplicating the whole Keystatic editor schema. Review strictness and errors as models evolve; add tests for required data, invalid types, edge cases and the adapted provider. Validate values before rendering or use. A JavaScript form validator can improve accessible feedback when justified, but does not replace native HTML constraints or server-side controls; consider the browser bundle cost. The Go contact API keeps its own server validation and limits. Contract tests must reflect actual Go behavior rather than assuming JavaScript and Go rules match, including email, lengths, subjects, normalization and unknown fields.

## Build tools

Astro retains its normal Vite build pipeline. Do not replace it with tsdown. Consider tsdown only if there is a separately maintained TypeScript or JavaScript library that needs distribution in multiple projects, and test it independently. Do not add a package merely for anticipated reuse.
