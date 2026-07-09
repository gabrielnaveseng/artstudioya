import rehypeSanitize from 'rehype-sanitize'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { Section } from '../components/ui/Section'
import { getPost } from '../features/blog/loader'
import { VideoEmbed, isVideoUrl } from '../features/blog/VideoEmbed'

export function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? 'en'
  const post = getPost(slug, lang)

  if (!post) {
    return (
      <Section>
        <div className="mx-auto max-w-3xl px-5 sm:px-8 lg:px-12 py-20 text-center">
          <h1 className="font-display text-4xl font-bold text-canopy mb-4">
            {t('blog.notFound')}
          </h1>
          <Link to="/blog" className="text-clay underline underline-offset-4 text-sm font-semibold">
            ← {t('blog.backToList')}
          </Link>
        </div>
      </Section>
    )
  }

  return (
    <Section>
      <article className="mx-auto max-w-3xl px-5 sm:px-8 lg:px-12">
        <Link
          to="/blog"
          className="mb-8 inline-block text-xs font-bold uppercase tracking-[0.18em] text-clay hover:text-canopy transition"
        >
          ← {t('blog.backToList')}
        </Link>

        {post.coverImage && (
          <div className="mb-8 overflow-hidden rounded-3xl">
            <img src={post.coverImage} alt={post.title} className="w-full object-cover max-h-96" />
          </div>
        )}

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-clay">
          {post.date}
        </p>
        <h1 className="mb-6 font-display text-4xl font-bold leading-tight text-canopy sm:text-5xl">
          {post.title}
        </h1>
        <p className="mb-10 text-lg leading-relaxed text-bark/70 border-l-4 border-ember pl-5">
          {post.excerpt}
        </p>

        <div className="prose prose-bark max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSanitize]}
            components={{
              // Render standalone YouTube/Vimeo links as video embeds
              a({ href, children, ...props }) {
                const url = href ?? ''
                const isStandaloneVideo =
                  isVideoUrl(url) &&
                  typeof children === 'string' &&
                  (children === url || children === '')
                if (isStandaloneVideo) {
                  return <VideoEmbed url={url} />
                }
                return (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-clay underline underline-offset-4 hover:text-canopy transition"
                    {...props}
                  >
                    {children}
                  </a>
                )
              },
              // Local images using BASE_URL
              img({ src, alt }) {
                const resolvedSrc = src?.startsWith('http') ? src : `${import.meta.env.BASE_URL}${src?.replace(/^\//, '')}`
                return (
                  <img
                    src={resolvedSrc}
                    alt={alt ?? ''}
                    className="my-6 w-full rounded-2xl object-cover shadow-soft"
                  />
                )
              },
              h2({ children }) {
                return (
                  <h2 className="mt-10 mb-4 font-display text-3xl font-bold text-canopy">
                    {children}
                  </h2>
                )
              },
              h3({ children }) {
                return (
                  <h3 className="mt-8 mb-3 font-display text-2xl font-bold text-canopy">
                    {children}
                  </h3>
                )
              },
              p({ children }) {
                return <p className="mb-5 leading-relaxed text-bark/80">{children}</p>
              },
              ul({ children }) {
                return <ul className="mb-5 list-disc pl-6 space-y-2 text-bark/80">{children}</ul>
              },
              ol({ children }) {
                return <ol className="mb-5 list-decimal pl-6 space-y-2 text-bark/80">{children}</ol>
              },
              blockquote({ children }) {
                return (
                  <blockquote className="my-6 border-l-4 border-ember pl-5 italic text-bark/70">
                    {children}
                  </blockquote>
                )
              },
              code({ children }) {
                return (
                  <code className="rounded bg-mist px-1.5 py-0.5 font-mono text-sm text-clay">
                    {children}
                  </code>
                )
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </article>
    </Section>
  )
}
