<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Admin UI design system

- Use the shadcn/ui Dashboard 01 design system for every route under `/admin`, including new routes.
- Reuse components from `src/components/ui/` and shared Admin components from `src/features/admin-shell/components/`; do not recreate buttons, cards, tables, form controls, dialogs, or navigation styles.
- Keep the Admin theme, typography, spacing, borders, and responsive sidebar consistent with Dashboard 01. Use the existing neutral CSS variables and design tokens; do not introduce a separate theme.
- Keep shadcn theme styling scoped to `.admin-design-system`. Do not apply Admin-specific global styles or tokens to the public storefront.
- Preserve existing route behavior, Supabase access, server actions, and Cloudflare configuration while changing presentation.
