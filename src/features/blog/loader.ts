import type { BlogPost } from './types'

// All markdown files keyed by their relative path from the project root.
// import.meta.glob is evaluated at build time by Vite.
const rawFiles = import.meta.glob('/src/content/blog/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

type Frontmatter = {
  title?: string
  date?: string
  excerpt?: string
  coverImage?: string
}

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function parseFrontmatter(raw: string): { data: Frontmatter; content: string } {
  if (!raw.startsWith('---')) {
    return { data: {}, content: raw }
  }

  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, content: raw }
  }

  const [, block, content] = match
  const data: Frontmatter = {}

  for (const line of block.split(/\r?\n/)) {
    const separatorIndex = line.indexOf(':')
    if (separatorIndex === -1) continue

    const key = line.slice(0, separatorIndex).trim()
    const value = stripWrappingQuotes(line.slice(separatorIndex + 1))

    if (key === 'title' || key === 'date' || key === 'excerpt' || key === 'coverImage') {
      data[key] = value
    }
  }

  return { data, content }
}

function parseFile(raw: string, slug: string, lang: string): BlogPost {
  const { data, content } = parseFrontmatter(raw)
  return {
    slug,
    lang,
    title: String(data['title'] ?? slug),
    date: String(data['date'] ?? ''),
    excerpt: String(data['excerpt'] ?? ''),
    coverImage: data['coverImage'] ? String(data['coverImage']) : undefined,
    content,
  }
}

// Build a map: slug → { lang → BlogPost }
const postMap = new Map<string, Map<string, BlogPost>>()

for (const [path, raw] of Object.entries(rawFiles)) {
  // path shape: /src/content/blog/{lang}/{slug}.md
  const match = /\/src\/content\/blog\/([^/]+)\/([^/]+)\.md$/.exec(path)
  if (!match) continue
  const [, lang, slug] = match
  if (!postMap.has(slug)) postMap.set(slug, new Map())
  postMap.get(slug)!.set(lang, parseFile(raw, slug, lang))
}

/**
 * Returns all posts for a given language, falling back to `en` when a
 * translation is missing. Posts are sorted by date descending.
 */
export function getPosts(lang: string): BlogPost[] {
  const results: BlogPost[] = []
  for (const [, langs] of postMap) {
    const post = langs.get(lang) ?? langs.get('en')
    if (post) results.push(post)
  }
  return results.sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Returns a single post by slug for the given language, with `en` fallback.
 */
export function getPost(slug: string, lang: string): BlogPost | undefined {
  const langs = postMap.get(slug)
  if (!langs) return undefined
  return langs.get(lang) ?? langs.get('en')
}

/** Returns all unique slugs across all languages. */
export function getAllSlugs(): string[] {
  return Array.from(postMap.keys())
}
