## Application rules
- Use TanStack file routes for every public page and separate the admin shell from public navigation; preserve the platform router and SSR bootstrap.
- Keep editable mock content in a shared React context backed by TypeScript fixtures; changes last only for the current page session and never call a persistence service.
- Keep semantic color, typography, image-overlay and interaction styles in src/styles.css; shared controls use the design-system Button.
- Client forms validate with Zod and only show demo results; never imply that a request has reached the business.

- Reference uploaded site photos through CDN asset pointers in the shared fixtures so public pages and demo editors use the same media.

- Keep gallery descriptions on shared GalleryItem fixtures and handle keyboard navigation within the gallery/dialog, restoring focus to its opener to avoid global keyboard interference.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
