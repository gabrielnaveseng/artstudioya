export type BlogPost = {
  slug: string
  lang: string
  title: string
  date: string // ISO 8601, e.g. "2025-06-01"
  excerpt: string
  coverImage?: string // path via BASE_URL, e.g. `${import.meta.env.BASE_URL}images/…`
  content: string // raw markdown body (without frontmatter)
}
