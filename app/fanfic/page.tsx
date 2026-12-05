import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { FanficSearchFilter } from '@/components/fanfic-search-filter'
import { getMergedStories } from '@/app/actions/admin'
import { ChevronRight, Home } from 'lucide-react'

export default async function FanficPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; genre?: string; tag?: string }>
}) {
  // 🌟 LẤY THAM SỐ tag HOẶC genre TỪ URL VỀ
  const { genre, tag } = await searchParams
  const allStories = await getMergedStories(true)
  
  // Lọc lấy các truyện thuộc dòng Fanfic / Đồng nhân
  const fanficStories = allStories.filter(s => 
    (s.genres || []).some(g => g.toLowerCase().includes('fanfic') || g.toLowerCase().includes('đồng nhân')) ||
    (s.tags || []).some(t => t.toLowerCase().includes('fanfic') || t.toLowerCase().includes('đồng nhân'))
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF5F8] dark:bg-transparent font-sans relative overflow-hidden">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 z-10 text-left">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-1 text-sm text-stone-500">
          <Link href="/" className="flex items-center gap-1 hover:text-[#0284c7] dark:hover:text-[#75C9EF]">
            <Home className="size-3.5" /> Trang chủ
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-[#0c4a6e] font-semibold dark:text-[#A4DDF3]">Fanfic</span>
        </nav>

        {/* Tiêu đề trang Góc Fanfic */}
        <div className="flex flex-col items-center justify-center mb-8 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0c4a6e] dark:text-[#E8EFFB]">
            Góc fanfic~
          </h1>
        </div>

        {/* 🌟 TRUYỀN THAM SỐ TAG TỪ URL XUỐNG BỘ LỌC TÌM KIẾM FANFIC */}
        <FanficSearchFilter 
          fanficStories={fanficStories} 
          initialGenre={genre || tag || ''} 
        />
      </main>

      <SiteFooter />
    </div>
  )
}