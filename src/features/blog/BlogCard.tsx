import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { BlogPost } from './types'

type Props = {
  post: BlogPost
}

export function BlogCard({ post }: Props) {
  const { t } = useTranslation()

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group block rounded-3xl border border-canopy/10 bg-mist p-6 shadow-soft transition hover:shadow-glow"
    >
      {post.coverImage && (
        <div className="mb-5 overflow-hidden rounded-2xl">
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-clay">
        {post.date}
      </p>
      <h3 className="mb-3 font-display text-2xl font-bold leading-snug text-canopy group-hover:text-clay transition">
        {post.title}
      </h3>
      <p className="text-sm leading-relaxed text-bark/70">{post.excerpt}</p>
      <span className="mt-4 inline-block text-xs font-bold uppercase tracking-[0.18em] text-canopy underline underline-offset-4 transition group-hover:text-clay">
        {t('blog.readMore')}
      </span>
    </Link>
  )
}
