# Copilot Instructions — Studio OYA

## Stack
React 19 · TypeScript · Vite · Tailwind CSS v3 · react-i18next · react-router-dom v7 · framer-motion · lucide-react · clsx

## Commands
```
npm run dev      # start dev server
npm run build    # tsc + vite build
npm run preview  # preview production build
```

## Project structure
```
src/
  app/          # App.tsx (router root)
  components/
    layout/     # Layout, Header, Footer
    ui/         # reusable primitives (Section, ButtonLink, OrganicThread…)
  features/     # domain slices — products/ProductCard, etc.
  pages/        # route-level components (HomePage, CollectionPage, AboutPage, ContactPage)
  data/         # static data (products.ts)
  i18n/         # config.ts + locales/{en,fr,pt}.json
  styles/       # index.css (global)
```

## TypeScript style
Use `type Props = { … }` (not `interface`). Export named functions.

## Tailwind design tokens
| Token | Value |
|---|---|
| `bark` | `#2f261f` (dark brown text) |
| `canopy` | `#173f35` (deep green primary) |
| `moss` | `#7d8c54` |
| `fern` | `#c7d29a` |
| `clay` | `#b75f3d` |
| `ember` | `#d89262` (warm accent) |
| `river` | `#457b83` |
| `mist` | `#f3efe6` (card bg) |
| `linen` | `#fbf7ec` (page bg) |
| `ink` | `#191614` |
| `font-display` | Cormorant Garamond (headings) |
| `font-sans` | Inter (body) |

Custom shadows: `shadow-soft`, `shadow-glow`. Background: `bg-weave`.

## i18n rule
Every new translation key **must exist in all three locales**: `en`, `fr`, and `pt`.
Keys follow dot-notation (e.g. `products.arcSara.name`).
Supported languages: `en`, `pt`, `fr` (see `src/i18n/config.ts`).

## Data patterns
- Products: `Product[]` from `src/data/products.ts`
- Each product has `id`, `image`, `translationKey`, `tags[]`
- Images use `import.meta.env.BASE_URL` prefix (e.g. `${import.meta.env.BASE_URL}images/file.png`)
- `translationKey` maps to `products.<key>.name` / `products.<key>.description`

## Constraints
- **No backend, no database.** This is a static site deployed to GitHub Pages.
- No server-side rendering. No API routes. No environment secrets at runtime.
- `base` in vite.config.ts is `/artstudioya/` in production; use `import.meta.env.BASE_URL` for asset paths.
