import { useTranslation } from 'react-i18next'
import { Section } from '../components/ui/Section'
import { BlogCard } from '../features/blog/BlogCard'
import { getPosts } from '../features/blog/loader'

export function BlogPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? 'en'
  const posts = getPosts(lang)

  return (
    <Section>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-clay">
          {t('blog.eyebrow')}
        </p>
        <h1 className="mb-4 font-display text-4xl font-bold text-canopy sm:text-5xl">
          {t('blog.title')}
        </h1>
        <p className="mb-12 max-w-2xl text-base leading-relaxed text-bark/70">
          {t('blog.intro')}
        </p>

        {posts.length === 0 ? (
          <p className="text-bark/60">{t('blog.empty')}</p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </div>
    </Section>
  )
}
