import { VideoPlayer } from '@/components/video/VideoPlayer'
import { youtubeId } from '@/domain/youtube'
import { toVideoView } from '@/lib/video-view'
import type { Video, VideoBlock as VideoBlockProps } from '@/payload-types'
import { cn } from '@/utilities/ui'

/** A video inside a Journal story. A draft video (not populated for visitors) shows nothing. */
export function VideoBlockComponent({ video, youtubeUrl, caption, className }: VideoBlockProps & { className?: string }) {
  const v = video && typeof video === 'object' ? toVideoView(video as Video) : null
  const yt = v?.youtubeId ?? youtubeId(youtubeUrl)
  const file = v?.fileUrl ?? null
  if (!yt && !file) return null
  const title = v?.title ?? caption ?? 'Video'
  return (
    <figure className={cn('not-prose my-10', className)}>
      <VideoPlayer title={title} youtubeId={file ? null : yt} fileUrl={file} posterUrl={v?.posterUrl} />
      {caption || v?.title ? (
        <figcaption className="mt-3 text-[0.9375rem] text-[var(--ink-soft)]">{caption ?? v?.title}</figcaption>
      ) : null}
    </figure>
  )
}
