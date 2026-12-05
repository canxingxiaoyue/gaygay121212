'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Story } from '@/lib/stories'
import { StoryCard } from '@/components/story-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { addManagedTag, deleteManagedTag } from '@/app/actions/admin'
import { Search, X, Plus, Loader2, Sparkles, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  stories: Story[]
  managedGenres: string[] // thể loại trong bảng thể loại (managed_tags)
  hiddenGenres: string[] // thể loại admin đã xóa
  isAdmin: boolean
  emptyText?: string
  initialQ?: string
}

export function StatusStoryBrowser({
  stories,
  managedGenres,
  hiddenGenres,
  isAdmin,
  emptyText = 'Không tìm thấy bộ truyện nào phù hợp.',
  initialQ = '',
}: Props) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState(initialQ)
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [newGenre, setNewGenre] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [removed, setRemoved] = useState<string[]>([])

  // 🌟 Thể loại = thể loại gõ tay ở từng truyện + thể loại trong bảng thể loại, trừ thể loại đã xóa
  const allGenres = useMemo(() => {
    const set = new Set<string>()
    stories.forEach((s) => (s.genres || []).forEach((g) => g && set.add(g)))
    managedGenres.forEach((g) => g && set.add(g))
    const hidden = new Set([...hiddenGenres, ...removed].map((g) => g.toLowerCase()))
    return Array.from(set)
      .filter((g) => !hidden.has(g.toLowerCase()))
      .sort((a, b) => a.localeCompare(b, 'vi'))
  }, [stories, managedGenres, hiddenGenres, removed])

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return stories.filter((story) => {
      const storyGenres = (story.genres || []).map((g) => g.toLowerCase())

      if (q) {
        const hit =
          story.title.toLowerCase().includes(q) ||
          (story.author || '').toLowerCase().includes(q) ||
          storyGenres.some((g) => g.includes(q)) ||
          (story.tags || []).some((t) => t.toLowerCase().includes(q))
        if (!hit) return false
      }

      if (selectedGenres.length > 0) {
        const ok = selectedGenres.every((sg) => storyGenres.includes(sg.toLowerCase()))
        if (!ok) return false
      }
      return true
    })
  }, [stories, searchTerm, selectedGenres])

  const toggleGenre = (g: string) =>
    setSelectedGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))

  const handleAdd = async () => {
    const name = newGenre.trim()
    if (!name) return
    setIsAdding(true)
    try {
      const res = await addManagedTag('genre', name)
      if (res.success) {
        setNewGenre('')
        setRemoved((prev) => prev.filter((x) => x.toLowerCase() !== name.toLowerCase()))
        router.refresh()
      } else {
        alert('Lỗi thêm thể loại: ' + res.error)
      }
    } finally {
      setIsAdding(false)
    }
  }

  const handleDelete = async (name: string) => {
    if (!confirm(`Bạn có chắc muốn xóa thể loại "${name}" khỏi danh sách thể loại?`)) return
    const res = await deleteManagedTag('genre', name)
    if (res.success) {
      setRemoved((prev) => [...prev, name])
      setSelectedGenres((prev) => prev.filter((x) => x !== name))
      router.refresh()
    } else {
      alert('Lỗi xóa thể loại: ' + res.error)
    }
  }

  const chipBase =
    'h-[36px] px-4 rounded-full text-[13px] font-semibold transition-all duration-200 select-none border flex items-center gap-1.5'
  const chipOn =
    'bg-[#0284c7] text-white border-[#0284c7] shadow-md dark:bg-gradient-to-r dark:from-[#A4DDF3] dark:to-[#75C9EF] dark:border-[#75C9EF] dark:text-[#10182F]'
  const chipOff =
    'bg-white dark:bg-[#1B2745] border-[#cbebf0] dark:border-[#8F9EDC]/10 text-stone-700 dark:text-[#E8EFFB] hover:border-[#38bdf8] hover:text-[#0284c7] dark:hover:border-[#75C9EF] dark:hover:text-[#75C9EF] hover:-translate-y-0.5 hover:shadow-sm'

  return (
    <div className="space-y-6 font-sans text-left pb-16">
      {/* KHUNG TÌM KIẾM + THỂ LOẠI */}
      <div className="p-5 sm:p-6 rounded-[28px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-white dark:bg-[#151F3B] shadow-[0_8px_30px_rgba(2,132,199,0.08)] space-y-5">
        <div className="relative">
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
              aria-label="Xóa tìm kiếm"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="space-y-3">
          <span className="text-sm font-semibold text-stone-500 dark:text-[#8FA0C0]">Thể loại:</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedGenres([])}
              className={cn(chipBase, selectedGenres.length === 0 ? chipOn : chipOff)}
            >
              Tất cả
            </button>

            {allGenres.map((g) => {
              const active = selectedGenres.includes(g)
              return (
                <div key={g} className="relative group inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className={cn(chipBase, active ? chipOn : chipOff)}
                  >
                    <span>+ {g}</span>
                    {isAdmin && (
                      <span
                        role="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(g)
                        }}
                        className="opacity-0 group-hover:opacity-100 ml-1 p-0.5 rounded-full hover:bg-rose-500 hover:text-white transition-opacity cursor-pointer"
                        title={`Xóa thể loại "${g}"`}
                      >
                        <X className="size-3" />
                      </span>
                    )}
                  </button>
                </div>
              )
            })}

            {isAdmin && (
              <div className="inline-flex items-center gap-1.5 ml-2">
                <Input
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  placeholder="Thêm thể loại mới..."
                  className="h-9 text-xs rounded-full border-[#cbebf0] dark:border-[#8F9EDC]/10 bg-white dark:bg-[#10182F] w-36 sm:w-48 px-3.5 focus-visible:ring-[#38bdf8]"
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAdd}
                  disabled={isAdding}
                  className="h-9 px-4 rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold shrink-0"
                >
                  {isAdding ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5 mr-1" />}
                  Thêm
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SỐ KẾT QUẢ */}
      <div className="text-[15px] font-medium text-stone-600 dark:text-[#8FA0C0] px-1">
        Tìm thấy{' '}
        <span className="font-bold text-[#0284c7] dark:text-[#75C9EF] text-lg">{filtered.length}</span> truyện
      </div>

      {/* LƯỚI TRUYỆN */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {filtered.map((s) => (
            <div key={s.slug} className="relative group">
              <StoryCard story={s} />
              {isAdmin && (s as any).is_public === false && (
                <div className="absolute top-2 right-2 z-10 bg-red-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1.5 rounded-lg shadow-md flex items-center gap-1.5 pointer-events-none">
                  <EyeOff className="size-3.5" /> Tạm ẩn
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-[#151F3B] rounded-[24px] border border-[#cbebf0] dark:border-[#8F9EDC]/10 p-8 max-w-md mx-auto shadow-[0_8px_30px_rgba(2,132,199,0.08)]">
          <Sparkles className="size-8 text-[#38bdf8] mx-auto mb-4 opacity-60" />
          <p className="text-[#0c4a6e] dark:text-[#E8EFFB] text-[15px] font-bold">{emptyText}</p>
          <p className="text-stone-500 dark:text-[#8FA0C0] text-sm mt-1.5">
            Thử đổi từ khóa hoặc bấm &quot;Tất cả&quot; xem sao nha!
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('')
              setSelectedGenres([])
            }}
            className="mt-6 px-5 py-2.5 rounded-full bg-[#0284c7] text-white text-[13px] font-bold hover:bg-[#0369a1] shadow-md transition-all"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      )}
    </div>
  )
}
