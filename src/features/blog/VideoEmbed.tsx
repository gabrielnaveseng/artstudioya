type Props = {
  url: string
}

function getEmbedUrl(url: string): string | null {
  // YouTube: youtu.be/<id> or youtube.com/watch?v=<id> or youtube.com/shorts/<id>
  const ytShort = /youtu\.be\/([A-Za-z0-9_-]{11})/.exec(url)
  if (ytShort) return `https://www.youtube.com/embed/${ytShort[1]}`
  const ytWatch = /youtube\.com\/(?:watch\?v=|shorts\/)([A-Za-z0-9_-]{11})/.exec(url)
  if (ytWatch) return `https://www.youtube.com/embed/${ytWatch[1]}`

  // Vimeo: vimeo.com/<id>
  const vimeo = /vimeo\.com\/(\d+)/.exec(url)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`

  return null
}

/**
 * Renders a YouTube or Vimeo URL as a responsive 16/9 iframe embed.
 * Returns null if the URL is not a recognisable video platform.
 */
export function VideoEmbed({ url }: Props) {
  const embedUrl = getEmbedUrl(url)
  if (!embedUrl) return null

  return (
    <div className="my-6 overflow-hidden rounded-2xl shadow-soft">
      <div className="relative" style={{ paddingBottom: '56.25%' }}>
        <iframe
          src={embedUrl}
          title="Video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </div>
  )
}

export function isVideoUrl(url: string): boolean {
  return getEmbedUrl(url) !== null
}
