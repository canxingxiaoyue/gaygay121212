import { Eye } from 'lucide-react'
import { VoteButton } from '@/components/star-vote'
import { formatViews } from '@/lib/stories'

export type ChapterStatsData = { views: number; votes: number; voted: boolean }

export function ChapterStats({
  storySlug,
  chapterNumber,
  initial,
  accentClassName,
}: {
  storySlug: string
  chapterNumber: number
  initial: ChapterStatsData
  accentClassName?: string
}) {
  return (
    <div className="mt-3 flex items-center justify-center gap-4 text-sm opacity-80">
      <span className="inline-flex items-center gap-1" title="Lượt đọc">
        <Eye className="size-4" aria-hidden /> {formatViews(initial.views)}
        <span className="sr-only">lượt đọc</span>
      </span>
      <VoteButton storySlug={storySlug} chapterNumber={chapterNumber} initial={initial} activeClassName={accentClassName} />
    </div>
  )
}
