# Website and editorial practices

- Keep each site independent, with its own identity, content, configuration, tests and publication. Shared files must not become build requirements without an explicit decision.
- For Astro and local Keystatic, separate editorial data and schemas. Limit collections and singletons to current needs. Test editing, saving and previews. Keystatic and its admin routes must not appear in public builds.
- Aim for WCAG 2.2 AA: semantic structure, labels, keyboard operation, visible focus, contrast, errors, reduced motion and no-JavaScript access where appropriate. Combine automated and manual testing; do not claim compliance without a complete assessment.
- For search and AI visibility, use clear titles and descriptions, absolute canonical URLs, sitemap, robots rules, accurate structured data and authorized share images. Never promise rankings or citations. `noindex` and robots rules are not access controls.
- Verify permissions for references, images, fonts and logos. Optional logos should remain invisible when absent; provide appropriate alternative text when included.
