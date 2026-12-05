'use client'

import { useState, useMemo, useEffect } from 'react'
import type { Story } from '@/lib/stories'
import { StoryCard } from '@/components/story-card'
import { Search, X, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SearchFilterSection({ 
  originalStories, 
  initialQ, 
  initialGenre 
}: { 
  originalStories: Story[]
  initialQ: string
  initialGenre?: string 
}) {
  const [searchTerm, setSearchTerm] = useState(initialQ)
  
  // 🌟 NẾU CÓ genre TỪ URL TRUYỀN VÀO THÌ KÍCH HOẠT SÁNG NÚT CHIP
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    initialGenre && initialGenre.trim() ? [initialGenre.trim()] : []
  )

  const [selectedStatus, setSelectedStatus] = useState('')
  const [sortBy, setSortBy] = useState('views')

  const [activeTab, setActiveTab] = useState<'genre' | 'status' | 'sort'>('genre')

  // ĐỒNG BỘ NẾU URL THAY ĐỔI
  useEffect(() => {
    setSearchTerm(initialQ)
  }, [initialQ])

  useEffect(() => {
    if (initialGenre && initialGenre.trim()) {
      setSelectedGenres([initialGenre.trim()])
      setActiveTab('genre') // Mở sẵn tab Tất cả thể loại
    }
  }, [initialGenre])

  // TRÍCH XUẤT THỂ LOẠI
  const { allGenres } = useMemo(() => {
    const genreSet = new Set<string>()
    originalStories.forEach((s) => {
      (s.genres || []).forEach((g) => genreSet.add(g))
    })
    return { allGenres: Array.from(genreSet).sort() }
  }, [originalStories])

  // CẤU HÌNH TABS
  const TABS = [
    { 
      id: 'genre', 
      label: selectedGenres.length > 0 
        ? (selectedGenres.length === 1 ? selectedGenres[0] : `Thể loại (${selectedGenres.length})`) 
        : 'Tất cả thể loại' 
    },
    { 
      id: 'status', 
      label: selectedStatus === 'ongoing' ? 'Đang tiến hành' : selectedStatus === 'completed' ? 'Hoàn thành' : selectedStatus === 'paused' ? 'Tạm ngưng' : 'Tất cả trạng thái' 
    },
    { 
      id: 'sort', 
      label: sortBy === 'newest' ? 'Mới cập nhật' : sortBy === 'rating' ? 'Đánh giá cao' : 'Đọc nhiều nhất' 
    }
  ] as const

  const optionsMap: Record<string, string[]> = {
    genre: ['Tất cả', ...allGenres],
    status: ['Tất cả', 'Đang tiến hành', 'Hoàn thành', 'Tạm ngưng'],
    sort: ['Đọc nhiều nhất', 'Mới cập nhật', 'Đánh giá cao'],
  }

  const isPillActive = (opt: string) => {
    if (activeTab === 'genre') return opt === 'Tất cả' ? selectedGenres.length === 0 : selectedGenres.includes(opt)
    if (activeTab === 'status') {
      if (opt === 'Tất cả' && !selectedStatus) return true
      if (opt === 'Đang tiến hành' && selectedStatus === 'ongoing') return true
      if (opt === 'Hoàn thành' && selectedStatus === 'completed') return true
      if (opt === 'Tạm ngưng' && selectedStatus === 'paused') return true
      return false
    }
    if (activeTab === 'sort') {
      if (opt === 'Đọc nhiều nhất' && sortBy === 'views') return true
      if (opt === 'Mới cập nhật' && sortBy === 'newest') return true
      if (opt === 'Đánh giá cao' && sortBy === 'rating') return true
      return false
    }
    return false
  }

  const handleSelectOption = (opt: string) => {
    const isAll = opt === 'Tất cả'
    if (activeTab === 'genre') {
      if (isAll) setSelectedGenres([])
      else setSelectedGenres(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt])
    }
    if (activeTab === 'status') {
      if (opt === 'Đang tiến hành') setSelectedStatus('ongoing')
      else if (opt === 'Hoàn thành') setSelectedStatus('completed')
      else if (opt === 'Tạm ngưng') setSelectedStatus('paused')
      else setSelectedStatus('')
    }
    if (activeTab === 'sort') {
      if (opt === 'Mới cập nhật') setSortBy('newest')
      else if (opt === 'Đánh giá cao') setSortBy('rating')
      else setSortBy('views')
    }
  }

  // THUẬT TOÁN LỌC
  const filtered = useMemo(() => {
    return originalStories
      .filter((story) => {
        const storyGenres = (story.genres || []).map(g => g.toLowerCase())

        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase().trim()
          const matchTitle = story.title.toLowerCase().includes(q)
          const matchAuthor = story.author.toLowerCase().includes(q)
          const matchDesc = (story.description || '').toLowerCase().includes(q)
          const matchGenres = storyGenres.some((g) => g.includes(q))
          const matchTags = (story.tags || []).some((t) => t.toLowerCase().includes(q))

          if (!matchTitle && !matchAuthor && !matchDesc && !matchGenres && !matchTags) return false
        }

        if (selectedGenres.length > 0) {
          const hasAllGenres = selectedGenres.every(sg => storyGenres.includes(sg.toLowerCase()))
          if (!hasAllGenres) return false
        }

        if (selectedStatus) {
          if (selectedStatus === 'ongoing' && story.status !== 'Đang ra') return false
          if (selectedStatus === 'completed' && story.status !== 'Hoàn thành') return false
          if (selectedStatus === 'paused' && story.status !== 'Tạm ngưng') return false
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'views') return (b.views || 0) - (a.views || 0)
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
        return 0 
      })
  }, [originalStories, searchTerm, selectedGenres, selectedStatus, sortBy])

  return (
    <div className="space-y-6 font-sans text-left pb-16">
      
      <div className="p-6 sm:p-7 rounded-[28px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-white dark:bg-[#151F3B] shadow-[0_8px_30px_rgba(2,132,199,0.08)] space-y-6">
        
        {/* Ô Nhập Tìm kiếm */}
        <div className="relative z-0">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-stone-400 dark:text-[#8292B1]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên truyện, tác giả hoặc thể loại..."
            className="w-full h-[52px] rounded-[18px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-white dark:bg-[#1B2745] pl-12 pr-10 text-[15px] font-medium text-stone-800 dark:text-[#E8EFFB] placeholder:text-stone-400 focus:outline-none focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-[#E8EFFB] transition-colors"
            >
              <X className="size-4.5" />
            </button>
          )}
        </div>

        {/* DÃY CÁC TAB CHUYỂN ĐỔI CHIP */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
          <span className="font-semibold text-stone-500 dark:text-[#8FA0C0] whitespace-nowrap">Lọc nhanh:</span>
          
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map(tab => {
              const isActiveTab = activeTab === tab.id
              const hasSelection = tab.label !== 'Tất cả trạng thái' && 
                                   tab.label !== 'Đọc nhiều nhất' && 
                                   tab.label !== 'Tất cả thể loại'

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "h-[38px] px-4 rounded-full text-[13px] font-bold transition-all duration-200 select-none border",
                    isActiveTab
                      ? "bg-white dark:bg-[#151F3B] border-[#38bdf8] text-[#0284c7] dark:text-[#75C9EF] shadow-[0_2px_10px_rgba(56,189,248,0.2)]" 
                      : hasSelection
                        ? "bg-[#f0f9ff] dark:bg-[#2A3A63] border-[#38bdf8]/40 text-[#0284c7] dark:text-[#75C9EF]" 
                        : "bg-white dark:bg-[#151F3B] border-[#cbebf0] dark:border-[#8F9EDC]/10 text-stone-600 dark:text-[#8FA0C0] hover:border-[#38bdf8]/60 hover:text-[#0284c7] dark:hover:text-[#75C9EF]"
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* KHU VỰC CHIPS TÙY CHỌN */}
        <div key={activeTab} className="flex flex-wrap gap-2 pt-2 animate-in fade-in slide-in-from-top-1 duration-250 fill-mode-both">
          {optionsMap[activeTab].map((opt) => {
            const isActive = isPillActive(opt)
            const isAll = opt === 'Tất cả'
            
            const displayText = isAll 
              ? 'Tất cả' 
              : (activeTab === 'status' || activeTab === 'sort') 
                  ? opt 
                  : `+ ${opt}`

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectOption(opt)}
                className={cn(
                  "h-[36px] px-4 rounded-full text-[13px] font-semibold transition-all duration-200 select-none border",
                  isActive
                    ? "bg-[#0284c7] text-white border-[#0284c7] shadow-md dark:bg-gradient-to-r dark:from-[#A4DDF3] dark:to-[#75C9EF] dark:border-[#75C9EF] dark:text-[#10182F]"
                    : "bg-white dark:bg-[#1B2745] border-[#cbebf0] dark:border-[#8F9EDC]/10 text-stone-700 dark:text-[#E8EFFB] hover:border-[#38bdf8] hover:text-[#0284c7] dark:hover:border-[#75C9EF] dark:hover:text-[#75C9EF] hover:-translate-y-0.5 hover:shadow-sm"
                )}
              >
                {displayText}
              </button>
            )
          })}
        </div>
      </div>

      {/* SỐ KẾT QUẢ TÌM THẤY */}
      <div className="text-[15px] font-medium text-stone-600 dark:text-[#8FA0C0] px-1 pt-2">
        Tìm thấy <span className="font-bold text-[#0284c7] dark:text-[#75C9EF] text-lg">{filtered.length}</span> truyện
      </div>

      {/* DANH SÁCH LƯỚI TRUYỆN */}
      <div className="relative z-0">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#151F3B] rounded-[24px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 p-8 max-w-md mx-auto shadow-[0_8px_30px_rgba(2,132,199,0.08)]">
            <Sparkles className="size-8 text-[#38bdf8] mx-auto mb-4 opacity-60" />
            <p className="text-[#0c4a6e] dark:text-[#E8EFFB] text-[15px] font-bold">Không tìm thấy truyện nguyên tác nào phù hợp.</p>
            <p className="text-stone-500 dark:text-[#8FA0C0] text-sm mt-1.5">Thử đổi lựa chọn hoặc bấm "Tất cả" xem sao nha!</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setSelectedGenres([])
                setSelectedStatus('')
                setSortBy('views')
                setActiveTab('genre')
              }}
              className="mt-6 px-5 py-2.5 rounded-full bg-[#0284c7] text-white text-[13px] font-bold hover:bg-[#0369a1] shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              Đặt lại toàn bộ bộ lọc
            </button>
          </div>
        )}
      </div>
    </div>
  )
}