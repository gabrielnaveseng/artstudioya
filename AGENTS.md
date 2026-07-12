# AGENTS.md — Studio OYA

Canonical reference for AI coding agents (Copilot, Cursor, Claude, Codex, etc.). Other instruction files (`.github/copilot-instructions.md`, `prompts/*.md`) are quick pointers back to this file — update **this file first**.

---

## Project overview
**Studio OYA** is a static portfolio / e-commerce showcase for handcrafted macramé jewellery, with a bilingual-plus blog. Deployed to GitHub Pages. No backend, no database.

Repository: `gabrielnaveseng/artstudioya`  
Live URL: `https://gabrielnaveseng.github.io/artstudioya/`

---

## Tech stack
| Layer | Technology |
|---|---|
| UI library | React 19 |
| Language | TypeScript ~6 |
| Bundler | Vite 8 |
| Styling | Tailwind CSS v3 |
| Routing | react-router-dom v7 |
| Translations | i18next + react-i18next |
| Animation | framer-motion |
| Icons | lucide-react |
| Markdown | react-markdown + remark-gfm + rehype-sanitize |
| Utilities | clsx |

---

## Development commands
```bash
npm run dev        # Vite dev server (base = /)
npm run build      # tsc && vite build (base = /artstudioya/)
npm run prerender  # post-build: injects per-route SEO head into dist/ (see below)
npm run preview    # serve the production dist/ locally
```

---

## Architecture at a glance
Full file tree lives in the repo — this is the map of *what each area is responsible for*:

| Path | Responsibility |
|---|---|
| `src/app/App.tsx` | Router root; every route is declared here |
| `src/components/layout/` | Page shell — `Layout`, `Header` (nav + language switcher), `Footer` |
| `src/components/ui/` | Stateless, reusable primitives (`Section`, `ButtonLink`, `OrganicThread`) |
| `src/features/products/` | `ProductCard` — renders a single `Product` |
| `src/features/blog/` | Blog system: `types.ts`, `loader.ts` (markdown → `BlogPost[]`), `BlogCard`, `VideoEmbed` |
| `src/features/atelier/` | Interactive atelier for designing custom earrings |
| `src/pages/` | One component per route: Home, Collection, About, Contact, Blog, BlogPost, Atelier |
| `src/data/products.ts` | Static `Product[]` catalogue |
| `src/content/blog/{en,fr,pt}/*.md` | Blog post content — one markdown file per locale per slug |
| `src/i18n/` | i18next init (`config.ts`) + locale JSON files |
| `src/hooks/useSeoMeta.ts` | Sets per-route `document.title` / meta tags client-side (for SPA navigation) |
| `scripts/prerender.mjs` | Post-`vite build` step: injects route-specific SEO head (title/description/OG/Twitter/canonical/hreflang/JSON-LD) into static HTML so crawlers don't need JS |
| `src/styles/index.css` | Tailwind directives + global base styles |

When adding a new route, update: `src/app/App.tsx`, `src/hooks/useSeoMeta.ts` (`ROUTE_TO_PAGE`), `scripts/prerender.mjs` (`ROUTES`), and the `seo.<page>` keys in all three locale files.

---

## TypeScript conventions
- Use `type Props = { … }` — **not** `interface Props`.
- Export named functions: `export function MyComponent(…)`.
- All component prop types live in the same file as the component.
- No `any`. Prefer explicit return types on non-trivial functions.

---

## Styling
Design tokens (colours, font families, shadows, background pattern, animations) are defined in [tailwind.config.js](tailwind.config.js) — treat it as the source of truth rather than duplicating values here.

Token names in use: colours `bark`, `canopy`, `moss`, `fern`, `clay`, `ember`, `river`, `mist`, `linen`, `ink`; fonts `font-display` (headings) / `font-sans` (body); shadows `shadow-soft` / `shadow-glow`; background `bg-weave`. Opacity is extended to a full 0–100 scale (e.g. `text-bark/72`).

---

## Internationalisation (i18n)
- Languages: **English (`en`)**, **French (`fr`)**, **Portuguese (`pt`)** — see `src/i18n/config.ts`.
- Default / fallback: `en`. Preference persisted in `localStorage` key `studio-oya-language`.
- **Rule — three-locale parity:** every new translation key must be added to `en.json`, `fr.json`, **and** `pt.json`. Dot-notation namespaced by feature (`nav.home`, `products.arcSara.name`, `seo.collection.title`, `atelier.title`).

---

## Data & content patterns

### Products
`src/data/products.ts` exports `Product[]`:
```ts
export type Product = {
  id: string              // kebab-case slug
  image: string           // `${import.meta.env.BASE_URL}images/…`
  translationKey: string  // e.g. "products.arcSara" → resolves .name / .description
  tags: string[]          // keys into the "tags" i18n namespace
}
```

### Blog
- Content: `src/content/blog/{lang}/{slug}.md` — one file per locale per post, with frontmatter (`title`, `date`, `excerpt`, `coverImage`) plus a markdown body.
- Loading: `src/features/blog/loader.ts` reads all files at build time via `import.meta.glob`, parses frontmatter itself (no external frontmatter library), groups by slug, and falls back to the `en` version when a locale is missing.
- Rendering: `BlogPostPage` renders the body with `react-markdown` + `remark-gfm`, sanitized via `rehype-sanitize`. Videos are YouTube/Vimeo embeds only (`VideoEmbed`), never raw `<iframe>`/HTML in markdown. Cover/inline images use `import.meta.env.BASE_URL`.
- Routes: `/blog` (list, `BlogPage`) and `/blog/:slug` (detail, `BlogPostPage`).

---

## Hard constraints
1. **Static only.** No Express, Next.js API routes, Supabase, Firebase, or any server-side runtime. GitHub Pages serves pre-built HTML/JS/CSS.
2. **No runtime secrets.** `.env` variables are baked in at build time and visible in the bundle — do not store tokens or credentials.
3. **Asset base.** Production base is `/artstudioya/`. Always reference public assets via `import.meta.env.BASE_URL`, never hardcoded absolute paths.
4. **No new dependencies without discussion.** Prefer utilities already in the stack (clsx, framer-motion, lucide-react) before adding new packages.
5. **Markdown content must stay sanitized.** Don't remove `rehype-sanitize` or allow raw HTML/iframes through blog content.

---

## Keeping this file up to date
A GitHub Actions workflow ([.github/workflows/docs-agent.yml](.github/workflows/docs-agent.yml)) runs after PRs are merged to `main`. When a merged PR looks like it changed user-facing behaviour or the architecture described above, it opens a documentation PR proposing updates to this file for a maintainer to review and approve — it never commits directly to `main`. See that workflow for the exact trigger rules and override labels (`docs:skip`, `docs:force`).
