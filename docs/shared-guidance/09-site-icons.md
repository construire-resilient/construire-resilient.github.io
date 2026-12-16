# Site icons

The Astro starter ships with `public/favicon.svg`, a neutral temporary icon. Its shared layout declares the icon with `rel="icon"`. This placeholder is not a project identity and must be replaced with an approved project-specific icon before publication. Do not copy another project's logo or use an asset without the necessary rights.

- Prefer a simple, self-contained SVG that remains recognisable at favicon sizes. Avoid scripts, external references, fonts and unnecessary metadata in the SVG.
- Test the actual icon on light and dark browser chrome, at small sizes and on representative browsers. Allow for browser icon caching when checking changes.
- If compatibility requires a raster favicon or an Apple touch icon, export the appropriate PNG or ICO from the approved asset and declare it in the site's shared layout. Do not add a web app manifest solely to provide a favicon.
- Keep paths compatible with the site's deployment base. Build the site and verify that the generated HTML points to an icon that exists in the output; update tests when the project's icon setup changes.
- `public/favicon.svg` is a starter asset, not an editor field or a secret. An existing site is not updated automatically when the factory changes.
