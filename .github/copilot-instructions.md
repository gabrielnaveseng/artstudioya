# Copilot Instructions — Studio OYA

Full, canonical project documentation lives in [AGENTS.md](../AGENTS.md) — read that file first. This file only adds Copilot-specific notes.

## Quick facts
- React 19 · TypeScript · Vite · Tailwind CSS v3 · react-router-dom v7 · i18next · framer-motion · lucide-react
- `npm run dev` / `npm run build` / `npm run prerender` / `npm run preview`
- Static site only — no backend, no server-side rendering, no secrets at runtime.

## Rules Copilot must always follow
- Use `type Props = { … }`, never `interface Props`.
- Any new i18n key must be added to **all three** locales: `en`, `fr`, `pt` (see [AGENTS.md](../AGENTS.md#internationalisation-i18n)).
- Asset paths use `import.meta.env.BASE_URL`, never hardcoded absolute paths.
- Don't add new dependencies without discussion.
- Don't loosen markdown sanitization for blog content (`rehype-sanitize` must stay).

For architecture, data patterns (products/blog), styling tokens, and full constraints, see [AGENTS.md](../AGENTS.md).
