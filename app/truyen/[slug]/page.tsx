import Link from 'next/link'
import { notFound } from 'next/navigation'
import { after } from 'next/server'
import { getChapterTitles } from '@/lib/chapter-data'
import { Eye, BookOpen, ChevronRight, Home } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { ReadActions } from '@/components/read-actions'
import { StoryRating } from '@/components/story-rating'
import { formatViews } from '@/lib/stories'
import { CommentSection } from '@/components/comment-section'
import { AddChapterButton } from '@/components/add-chapter-button' 
import { incrementViews } from '@/app/actions/views'
import { getMergedStories, getStoryVolumes, getStoryBySlug } from '@/app/actions/admin'
import { AdminStoryControls } from '@/components/admin-story-controls'
import { ChapterVolumeList } from '@/components/chapter-volume-list' 
import { StoryPasswordGuard } from '@/components/story-password-guard'
import { auth } from '@clerk/nextjs/server' 

export async function generateStaticParams() {
  const stories = await getMergedStories()
  if (!stories || stories.length === 0) return []
  return stories.map((s) => ({ slug: s.slug }))
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  
  // 🌟 GIẢI PHÁP TỐI ƯU SIÊU TỐC ĐỘ (Bắn 4 lệnh chạy SONG SONG cùng 1 lúc thay vì xếp hàng)
  const [authObj, story, volumes, dbChaptersResult] = await Promise.all([
    auth().catch(() => ({ userId: null })),
    getStoryBySlug(slug), // 🌟 Dùng hàm chuyên biệt chỉ quét 1 truyện
    getStoryVolumes(slug),
    getChapterTitles(slug).then((rows) => ({ rows })).catch(() => ({ rows: [] as any[] }))
  ])

  const userId = authObj?.userId
  const ADMIN_ID = process.env.NEXT_PUBLIC_ADMIN_ID
  const isAdmin = userId && userId === ADMIN_ID

  if (!story) notFound()

  // 🌟 KHÔNG ĐỢI DATABASE CỘNG LƯỢT XEM NỮA MÀ CHO CHẠY NGẦM BACKGROUND ĐỂ TRANG LOAD NGAY LẬP TỨC
  after(() => incrementViews(slug))

  const isPublic = (story as any).is_public !== false
  if (!isPublic && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-md flex-1 px-4 pt-20 pb-32 text-center font-sans">
          <h1 className="text-2xl font-bold text-stone-800 dark:text-[#E8EFFB]">Truyện tạm ẩn</h1>
          <p className="text-sm text-stone-500 mt-2">Truyện này đã được quản trị viên tạm thời ẩn khỏi chế độ công khai.</p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white px-5 py-2 text-sm font-semibold transition">
            Quay về trang chủ
          </Link>
        </main>
      </div>
    )
  }

  // Đồng bộ tiêu đề chương
  const dbChapters = dbChaptersResult.rows as any[]
  const mergedChapters = story.chapters.map((ch) => {
    const dbMatch = dbChapters.find((dbc) => dbc.chapter_number === ch.number)
    return {
      ...ch,
      title: dbMatch?.title && dbMatch.title.trim() !== "" ? dbMatch.title : ch.title
    }
  })

  const isFanficStory =
    (story.genres || []).some((g) => g.toLowerCase().includes('fanfic') || g.toLowerCase().includes('đồng nhân')) ||
    (story.tags || []).some((t) => t.toLowerCase().includes('fanfic') || t.toLowerCase().includes('đồng nhân'))

  // Tính lượt xem đã được cộng 1 (Do ta không await lệnh cộng views ở trên nữa nên lấy thủ công + 1)
  const displayViews = (story.views || 0) + 1

  return (
    <div className="flex min-h-screen flex-col font-sans bg-[#EAF5F8] dark:bg-transparent">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-32">
        <nav className="mb-5 flex items-center gap-1 text-sm text-muted-foreground">
          <Link href="/" className="flex items-center gap-1 hover:text-foreground">
            <Home className="size-3.5" /> Trang chủ
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href={isFanficStory ? "/fanfic" : "/tim-kiem"} className="hover:text-foreground">
            {isFanficStory ? "Góc Fanfic" : "Tủ truyện"}
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground line-clamp-1">{story.title}</span>
        </nav>

        <StoryPasswordGuard
          password={(story as any).password}
          storySlug={story.slug}
          isAdmin={!!isAdmin}
        >
          <div className="grid gap-6 md:grid-cols-[260px_1fr] items-start">
            <div className="relative mx-auto w-full max-w-[260px] overflow-hidden rounded-[22px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-sky-50 dark:bg-[#10182F] shadow-md self-start shrink-0">
              <img
                src={story.cover || '/placeholder.svg'}
                alt={`Bìa truyện ${story.title}`}
                className="w-full h-auto block select-none"
              />
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <h1 className="font-serif text-3xl font-bold leading-tight md:text-4xl text-[#0c4a6e] dark:text-[#E8EFFB]">
                  {story.title}
                </h1>
                <p className="mt-1 text-stone-600 dark:text-[#8FA0C0]">
                  Tác giả: <span className="font-semibold text-stone-800 dark:text-[#D0DAF0]">{story.author}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {story.genres.map((g) => {
                  const targetHref = isFanficStory
                    ? `/fanfic?tag=${encodeURIComponent(g)}`
                    : `/tim-kiem?genre=${encodeURIComponent(g)}`

                  return (
                    <Link
                      key={g}
                      href={targetHref}
                      className="rounded-full border border-[#bae6fd] dark:border-[#344467] bg-[#E0F2FE] dark:bg-[#1E2C50]/60 px-3 py-1 text-xs font-medium text-[#0369a1] dark:text-[#75C9EF] hover:border-[#0284c7] hover:text-[#0284c7] transition-colors"
                    >
                      {g}
                    </Link>
                  )
                })}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-stone-600 dark:text-[#8FA0C0]">
                <div className="flex items-center gap-1.5">
                  <StoryRating storySlug={story.slug} showCount />
                  <span>/ 5</span>
                </div>
                <span className="flex items-center gap-1.5">
                  <Eye className="size-4" /> {formatViews(displayViews)} lượt đọc
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="size-4" /> {story.chapters.length} chương
                </span>
              </div>

              <div className="mt-2 space-y-4">
                <div className="text-sm leading-relaxed text-stone-700 dark:text-[#AAB8D2] whitespace-pre-line text-pretty">
                  {story.description}
                </div>
                
                {story.link && (
                  <div className="text-sm font-medium text-stone-600 dark:text-[#8FA0C0]">
                    Link bản gốc: <a href={story.link} target="_blank" rel="noopener noreferrer" className="text-[#0284c7] dark:text-[#75C9EF] hover:underline font-bold">Tại đây</a>
                  </div>
                )}
              </div>

              <ReadActions slug={story.slug} />
            </div>
          </div>

          {isAdmin && (
            <AdminStoryControls story={story} />
          )}

          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-[#0c4a6e] dark:text-[#E8EFFB]">
                Danh sách chương
              </h2>
              <AddChapterButton storySlug={story.slug} currentCount={story.chapters.length} />
            </div>

            <ChapterVolumeList 
              storySlug={story.slug}
              chapters={mergedChapters}
              volumes={volumes}
              isAdmin={!!isAdmin}
            />
          </section>

          <CommentSection storySlug={story.slug} />
        </StoryPasswordGuard>
      </main>
    </div>
  )
}