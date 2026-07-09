# AGENTS.md — Studio OYA

Canonical reference for AI coding agents (Copilot, Cursor, Claude, Codex, etc.).

---

## Project overview
**Studio OYA** is a static portfolio / e-commerce showcase for handcrafted macramé jewellery. Deployed to GitHub Pages. No backend, no database.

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
| Utilities | clsx |

---

## Development commands
```bash
npm run dev      # Vite dev server (base = /)
npm run build    # tsc && vite build (base = /artstudioya/)
npm run preview  # serve the production dist/ locally
```

---

## Source structure
```
src/
  app/
    App.tsx              # router root, imports all pages
  components/
    layout/
      Layout.tsx         # shell (header + outlet + footer)
      Header.tsx         # nav, language switcher
      Footer.tsx
    ui/                  # reusable, stateless primitives
      Section.tsx
      ButtonLink.tsx
      OrganicThread.tsx  # SVG decorative element
  features/
    products/
      ProductCard.tsx    # renders a single Product
  pages/
    HomePage.tsx
    CollectionPage.tsx
    AboutPage.tsx
    ContactPage.tsx
  data/
    products.ts          # Product[] static array
  i18n/
    config.ts            # i18next init, language list, localStorage persistence
    locales/
      en.json
      fr.json
      pt.json
  styles/
    index.css            # Tailwind directives + global base styles
```

---

## TypeScript conventions
- Use `type Props = { … }` — **not** `interface Props`.
- Export named functions: `export function MyComponent(…)`.
- All component prop types live in the same file as the component.
- No `any`. Prefer explicit return types on non-trivial functions.

---

## Tailwind design tokens
### Colours
| Name | Hex | Usage |
|---|---|---|
| `bark` | `#2f261f` | Default body text |
| `canopy` | `#173f35` | Primary brand green |
| `moss` | `#7d8c54` | Muted green accent |
| `fern` | `#c7d29a` | Light green accent |
| `clay` | `#b75f3d` | Terracotta accent |
| `ember` | `#d89262` | Warm highlight |
| `river` | `#457b83` | Teal accent |
| `mist` | `#f3efe6` | Card / surface background |
| `linen` | `#fbf7ec` | Page background |
| `ink` | `#191614` | Near-black |

Opacity is extended with a full 0–100 integer scale (e.g. `text-bark/72`).

### Typography
| Class | Family |
|---|---|
| `font-display` | Cormorant Garamond, Georgia, serif |
| `font-sans` | Inter, ui-sans-serif, system-ui |

### Utilities
- `shadow-soft` — card shadow
- `shadow-glow` — ember glow
- `bg-weave` — subtle diagonal brand pattern

---

## Internationalisation (i18n)
- Languages: **English (`en`)**, **French (`fr`)**, **Portuguese (`pt`)**
- Default / fallback: `en`
- Language preference persisted in `localStorage` key `studio-oya-language`

### Rule — three-locale parity
> **Every new translation key must be added to all three locale files: `en.json`, `fr.json`, and `pt.json`.**

Keys use dot-notation namespaced by feature:
```
nav.home
home.ctaPrimary
products.arcSara.name
tags.flexible
```

---

## Data patterns

### Products
Defined in `src/data/products.ts`:
```ts
export type Product = {
  id: string           // kebab-case slug
  image: string        // absolute URL built with BASE_URL
  translationKey: string  // e.g. "products.arcSara"
  tags: string[]       // keys into the "tags" i18n namespace
}

export const products: Product[] = [ … ]
```

- **Image paths** must use `import.meta.env.BASE_URL`:
  ```ts
  image: `${import.meta.env.BASE_URL}images/my-piece.png`
  ```
- **`translationKey`** resolves to `.name` and `.description` in each locale.

---

## Hard constraints
1. **Static only.** No Express, Next.js API routes, Supabase, Firebase, or any server-side runtime. GitHub Pages serves pre-built HTML/JS/CSS.
2. **No runtime secrets.** `.env` variables are baked in at build time and visible in the bundle — do not store tokens or credentials.
3. **Asset base.** Production base is `/artstudioya/`. Always reference public assets via `import.meta.env.BASE_URL`, never hardcoded absolute paths.
4. **No new dependencies without discussion.** Prefer utilities already in the stack (clsx, framer-motion, lucide-react) before adding new packages.
