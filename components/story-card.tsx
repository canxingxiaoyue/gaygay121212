'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Eye, BookOpen, Star, EyeOff } from 'lucide-react'
import type { Story } from '@/lib/stories'
import { FavoriteButton } from '@/components/favorite-button'

export function StoryCard({ story }: { story: Story }) {
  const isHidden = (story as any).is_public === false

  return (
    <div className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#cbebf0] dark:border-[#7FA3E0]/10 bg-white dark:bg-[#17264A]/70 dark:backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(2,132,199,0.18)] dark:hover:shadow-[0_14px_32px_rgba(95,100,190,0.28)] dark:hover:border-[#7FA3E0]/40 hover:border-[#38bdf8] dark:hover:border-[#83CFFF]/80 dark:hover:shadow-[0_8px_25px_rgba(131,207,255,0.15)] select-none">
      {/* 🌟 HUY HIỆU TẠM ẨN DÀNH CHO ADMIN */}
      {isHidden && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 rounded-full bg-[#151F3B]/85 backdrop-blur-md border border-[#38bdf8]/50 px-3 py-1 text-[11px] font-bold text-[#bae6fd] shadow-md transition-all">
          <EyeOff className="size-3.5 text-[#7dd3fc]" />
          <span>Tạm ẩn 🌙</span>
        </div>
      )}

      {/* 🌟 NÚT YÊU THÍCH THẬT (ĐẶT NGOÀI THẺ LINK ĐỂ BẤM THẢ TIM KHÔNG BỊ NHẢY TRANG) */}
      <div className="absolute top-2.5 right-2.5 z-20">
        <FavoriteButton storySlug={story.slug} variant="icon" />
      </div>

      {/* LINK BỌC ẢNH BÌA & THÔNG TIN TRUYỆN */}
      <Link href={`/truyen/${story.slug}`} className="flex flex-1 flex-col">
        {/* KHUNG ẢNH BÌA TRÀN VIỀN */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-sky-50 dark:bg-[#111B3A]">
          <Image
            src={story.cover || '/placeholder.svg'}
            alt={`Bìa truyện ${story.title}`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* NỘI DUNG THÔNG TIN TRUYỆN */}
        <div className="flex flex-1 flex-col p-4 text-left font-sans">
          <h3 className="font-serif text-base font-bold text-[#0c4a6e] dark:text-[#E5EEFF] line-clamp-1 group-hover:text-[#0284c7] dark:group-hover:text-[#83CFFF] transition-colors">
            {story.title}
          </h3>

          <p className="mt-1 text-xs text-[#475569] dark:text-[#B8E1FF]/70 line-clamp-1 font-medium">
            {story.author || 'Ẩn danh'}
          </p>

          <div className="mt-3 flex flex-nowrap gap-1.5 overflow-hidden">
            {(story.genres || []).slice(0, 2).map((genre) => (
              <span
                key={genre}
                title={genre}
                className="min-w-0 truncate rounded-lg bg-[#E0F2FE] dark:bg-[#1D2D55]/60 border border-[#bae6fd] dark:border-[#526FA8]/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0369a1] dark:text-[#83CFFF]"
              >
                {genre}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-3 flex items-center justify-between text-[11px] border-t border-[#e0f2fe] dark:border-[#7FA3E0]/10">
            <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-[#B5A5F5]">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span>{story.rating ? Number(story.rating).toFixed(1) : "5.0"}</span>
            </div>

            <div className="flex items-center gap-3 text-[#475569] dark:text-[#B8E1FF]/70 font-medium">
              <span className="flex items-center gap-1">
                <Eye className="size-3 text-sky-400 dark:text-[#83CFFF]/70" />
                <span className="dark:text-[#E5EEFF]">{story.views || 0}</span>
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="size-3 text-sky-400 dark:text-[#83CFFF]/70" />
                <span className="dark:text-[#E5EEFF]">{story.chapters?.length || (story as any).chapter_count || 0}</span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  )
}