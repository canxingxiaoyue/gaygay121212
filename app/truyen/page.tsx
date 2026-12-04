import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { StatusStoryBrowser } from '@/components/status-story-browser'
import { getMergedStories, getManagedTags } from '@/app/actions/admin'
import { Home, ChevronRight } from 'lucide-react'
import { auth } from '@clerk/nextjs/server'

// Trăng non  = truyện chưa hoàn thành  (?status=ongoing)
// Trăng tròn = truyện đã hoàn thành    (?status=completed)
const VIEWS = {
  ongoing: {
    crumb: 'Trăng non',
    title: 'Trăng non 🌙',
    desc: 'Những bộ truyện còn đang trên đường đến ngày trăng tròn.',
    empty: 'Chưa có bộ truyện nào đang ra.',
  },
  completed: {
    crumb: 'Trăng tròn',
    title: 'Trăng tròn 🌕',
    desc: 'Những bộ truyện đã hoàn thành, đọc một mạch không lo hụt hơi.',
    empty: 'Chưa có bộ truyện nào hoàn thành.',
  },
} as const

export default async function TruyenPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  const { q, status } = await searchParams
  const mode = status === 'ongoing' || status === 'completed' ? status : null
  const view = mode ? VIEWS[mode] : null

  const { userId } = await auth()
  const isAdmin = !!userId && userId === process.env.NEXT_PUBLIC_ADMIN_ID

  // Admin thấy cả truyện đang ẩn, người thường thì không
  const allStories = await getMergedStories(!isAdmin)
  const tags = await getManagedTags()

  // Trăng non / Trăng tròn không chứa fanfic (fanfic có trang riêng)
  const isFanfic = (s: (typeof allStories)[number]) =>
    [...(s.genres || []), ...(s.tags || [])].some((x) => {
      const t = x.toLowerCase()
      return t.includes('fanfic') || t.includes('đồng nhân')
    })

  const stories = allStories.filter((s) => {
    if (mode && isFanfic(s)) return false
    if (mode === 'completed') return s.status === 'Hoàn thành'
    if (mode === 'ongoing') return s.status !== 'Hoàn thành' // Đang ra + Tạm ngưng
    return true
  })

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF5F8] dark:bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <nav className="mb-6 flex items-center gap-1 text-sm text-stone-500">
          <Link href="/" className="flex items-center gap-1 hover:text-[#0284c7]">
            <Home className="size-3.5" /> Trang chủ
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-[#0c4a6e] dark:text-sky-200 font-semibold">
            {view ? view.crumb : 'Tủ truyện'}
          </span>
        </nav>

        <header className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-[#0c4a6e] dark:text-[#e0f2fe] md:text-4xl">
            {view ? view.title : 'Tủ truyện của chủ nhà'}
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-stone-400">
            {view ? view.desc : 'Nơi lưu trữ tất cả các bộ truyện.'}
          </p>
        </header>

        {/* key để đổi Trăng non <-> Trăng tròn thì reset bộ lọc */}
        <StatusStoryBrowser
          key={mode ?? 'all'}
          stories={stories}
          managedGenres={tags.genres}
          hiddenGenres={tags.hiddenGenres}
          isAdmin={isAdmin}
          initialQ={q || ''}
          emptyText={view ? view.empty : undefined}
        />
      </main>
      <SiteFooter />
    </div>
  )
}