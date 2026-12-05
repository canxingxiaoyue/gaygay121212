'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { HeartOff, History, Loader2 } from 'lucide-react'
import { useUser } from '@clerk/nextjs' // Sử dụng Clerk để nhận diện tài khoản
import { getUserFavorites } from '@/app/actions/favorites' // Import hàm lấy yêu thích từ Database Vercel
import { Button } from '@/components/ui/button'
import { StoryCard } from '@/components/story-card'
import { useApp } from '@/components/favorites-provider'
import type { Story } from '@/lib/stories' // Import kiểu dữ liệu Story

export function FavoritesList({ allStories }: { allStories: Story[] }) { // <-- Nhận prop allStories từ trang cha truyền xuống
  const { user, isSignedIn } = useUser()
  const { history, hydrated } = useApp() // Giữ lại history và hydrated từ localStorage cũ

  const [dbFavorites, setDbFavorites] = useState<string[]>([])
  const [dbLoading, setDbLoading] = useState(true)

  // 1. Tải danh sách truyện yêu thích từ Vercel Postgres theo tài khoản đang đăng nhập của bạn
  useEffect(() => {
    async function load() {
      if (isSignedIn && user?.id) {
        const favs = await getUserFavorites(user.id)
        setDbFavorites(favs)
      } else {
        setDbFavorites([])
      }
      setDbLoading(false)
    }
    load()
  }, [isSignedIn, user?.id])

  // Trạng thái đang tải (Hiện bộ khung xương màu kem nhẹ nhàng)
  if (!hydrated || dbLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[3/4] animate-pulse rounded-xl bg-sky-100 dark:bg-[#1E2C50]/50"
          />
        ))}
      </div>
    )
  }

  // LỌC RA DANH SÁCH TRUYỆN YÊU THÍCH TỪ MẢNG TRUYỆN ĐÃ GỘP (allStories)
  const favStories = allStories.filter((s) => dbFavorites.includes(s.slug))
  
  // Lọc danh sách đang đọc dở từ mảng truyện đã gộp
  const reading = history
    .map((h) => ({ progress: h, story: allStories.find((s) => s.slug === h.storySlug) }))
    .filter((x) => x.story)
    .slice(0, 6) // Chỉ hiển thị tối đa 6 truyện đang đọc dở

  return (
    <div className="flex flex-col gap-12">
      {/* PHẦN 1: TRUYỆN YÊU THÍCH (LẤY TỪ DATABASE VERCEL ĐỒNG BỘ VỚI TÀI KHOẢN) */}
      <section>
        <h2 className="mb-4 font-serif text-2xl font-bold text-[#0c4a6e] dark:text-[#E8EFFB]">
          Truyện yêu thích ({favStories.length})
        </h2>
        {favStories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {favStories.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#bae6fd] dark:border-[#2A3757]/60 p-12 text-center bg-white/60 dark:bg-[#151F3B]/50">
            <HeartOff className="size-10 text-sky-400 dark:text-sky-700" />
            <p className="text-stone-500 dark:text-[#8FA0C0] font-medium text-sm">
              Bạn chưa thêm truyện nào vào yêu thích.
            </p>
            <Button asChild className="bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-full">
              <Link href="/truyen">Khám phá tủ truyện</Link>
            </Button>
          </div>
        )}
      </section>

      {/* PHẦN 2: ĐANG ĐỌC DỞ (GIỮ NGUYÊN LƯU Ở LOCALSTORAGE) */}
      {reading.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 font-serif text-2xl font-bold text-[#0c4a6e] dark:text-[#E8EFFB]">
            <History className="size-5 text-[#0284c7] dark:text-[#75C9EF]" />
            Đang đọc dở
          </h2>
          <div className="flex flex-col gap-2">
            {reading.map(({ progress, story }) => (
              <Link
                key={progress.storySlug}
                href={`/truyen/${progress.storySlug}/${progress.chapter}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-white dark:bg-[#151F3B] px-4 py-3 transition-colors hover:border-[#38bdf8] hover:bg-sky-50 dark:hover:bg-[#1E2C50]/40"
              >
                <span className="font-semibold text-stone-800 dark:text-[#D0DAF0]">{story!.title}</span>
                <span className="shrink-0 text-sm text-stone-500 dark:text-[#8FA0C0]">
                  Đọc tiếp chương {progress.chapter} / {story!.chapters.length}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}