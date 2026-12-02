<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Shared styles

Use `src/app/globals.css` as the source of truth for shared typography and design tokens. Apply its semantic typography classes, such as `text-h3`, `text-label`, `text-body`, and `text-small`, to keep font sizes, weights, line heights, and letter spacing consistent across pages. Inherit the site's font family and reuse existing tokens in page and component styles.
