'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Edit, Eye, EyeOff, Trash2, Upload, Loader2, X, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Story } from '@/lib/stories'
import { togglePublishStory, deleteStory, updateFullStoryInfo, uploadImage } from '@/app/actions/admin'
import { cn } from '@/lib/utils'

export function AdminStoryControls({ story }: { story: Story }) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  // State chỉnh sửa thông tin truyện
  const [title, setTitle] = useState(story.title)
  const [author, setAuthor] = useState(story.author)
  const [cover, setCover] = useState(story.cover)
  const [description, setDescription] = useState(story.description)
  const [link, setLink] = useState(story.link || '')
  const [genres, setGenres] = useState((story.genres || []).join(', '))
  const [password, setPassword] = useState((story as any).password || '')

  // 🌟 STATE MỚI: QUẢN LÝ TRẠNG THÁI TRUYỆN (Đang ra / Hoàn thành / Tạm ngưng)
  const [status, setStatus] = useState((story as any).status || 'Đang ra')

  const isPublic = (story as any).is_public !== false

  // Toggle Ẩn / Hiện
  const handleTogglePublish = async () => {
    if (!confirm(isPublic ? 'Bạn có chắc chắn muốn TẠM ẨN truyện này khỏi độc giả không?' : 'Bạn có chắc chắn muốn CÔNG KHAI lại truyện này?')) return
    setIsPending(true)
    try {
      const res = await togglePublishStory(story.slug, isPublic)
      if (res.success) router.refresh()
      else alert('Lỗi: ' + res.error)
    } finally {
      setIsPending(false)
    }
  }

  // Xóa truyện
  const handleDeleteStory = async () => {
    if (!confirm(`CẢNH BÁO: Bạn có chắc chắn muốn XÓA VĨNH VIỄN truyện "${story.title}" cùng toàn bộ chương truyện không?`)) return
    setIsPending(true)
    try {
      const res = await deleteStory(story.slug)
      if (res.success) {
        alert('Đã xóa truyện thành công!')
        router.push('/')
      } else alert('Lỗi xóa truyện: ' + res.error)
    } finally {
      setIsPending(false)
    }
  }

  // Upload ảnh bìa mới
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await uploadImage(formData)
      if (res.success && res.url) {
        setCover(res.url)
      } else {
        alert('Lỗi upload ảnh: ' + (res.error || 'Không thể tải ảnh'))
      }
    } catch (err: any) {
      alert('Lỗi kết nối upload ảnh: ' + (err.message || 'Vui lòng thử lại'))
    } finally {
      setIsUploading(false)
      if (e.target) e.target.value = ''
    }
  }

  // Lưu thông tin đầy đủ
  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsPending(true)
    try {
      const res = await updateFullStoryInfo(story.slug, {
        title: title.trim(),
        author: author.trim(),
        cover: cover.trim(),
        description: description.trim(),
        link: link.trim(),
        genres: genres.trim(),
        password: password.trim(),
        status: status.trim() // 🌟 GỬI TRẠNG THÁI TRUYỆN LÊN SERVER
      })
      if (res.success) {
        setIsModalOpen(false)
        router.refresh()
      } else alert('Lỗi cập nhật: ' + res.error)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="mt-8 p-4 rounded-2xl bg-sky-50/40 dark:bg-[#151F3B]/60 border border-sky-200/60 dark:border-[#344467] flex flex-wrap items-center justify-between gap-3 text-left font-sans">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-[#75C9EF]">Công cụ Admin:</span>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[#222F50] border border-stone-200 dark:border-[#41537A] text-stone-600 dark:text-[#AAB8D2]">
          {isPublic ? '🟢 Đang công khai' : '🔴 Đã ẩn'}
        </span>
        {(story as any).password && (story as any).password.trim() !== '' && (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-[#1E2C50]/60 text-sky-800 dark:text-[#75C9EF] border border-sky-300 dark:border-[#344467] flex items-center gap-1">
            <Lock className="size-3" /> Có mật khẩu
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="h-8 px-3 rounded-xl border-sky-300 text-sky-900 dark:text-[#75C9EF] hover:bg-sky-100 text-xs font-bold gap-1.5"
        >
          <Edit className="size-3.5" /> Sửa thông tin
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleTogglePublish}
          disabled={isPending}
          className="h-8 px-3 rounded-xl border-sky-300 bg-white text-sky-900 hover:bg-sky-100 hover:text-sky-900 dark:border-[#41537A] dark:bg-transparent dark:text-inherit dark:hover:bg-accent text-xs font-semibold gap-1.5"
        >
          {isPublic ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          {isPublic ? 'Tạm ẩn truyện' : 'Công khai truyện'}
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={handleDeleteStory}
          disabled={isPending}
          className="h-8 px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold gap-1.5"
        >
          <Trash2 className="size-3.5" /> Xóa truyện
        </Button>
      </div>

      {/* MODAL SỬA THÔNG TIN TRUYỆN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#0A1022]/50 backdrop-blur-xs" onClick={() => !isPending && setIsModalOpen(false)} />

          <div className="relative w-full max-w-lg p-6 sm:p-7 rounded-[28px] border border-stone-200 dark:border-[#344467] bg-white dark:bg-[#151F3B] shadow-2xl z-10 space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-[#344467]">
              <h3 className="font-serif font-bold text-lg text-stone-800 dark:text-[#E8EFFB]">Chỉnh sửa thông tin truyện</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600 rounded-full p-1">
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInfo} className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Tên truyện:</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="h-9 rounded-xl text-xs bg-stone-50 dark:bg-[#10182F]" />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Tác giả:</label>
                <Input value={author} onChange={(e) => setAuthor(e.target.value)} required className="h-9 rounded-xl text-xs bg-stone-50 dark:bg-[#10182F]" />
              </div>

              {/* ẢNH BÌA */}
              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Ảnh bìa:</label>
                <div className="flex gap-2">
                  <Input 
                    value={cover} 
                    onChange={(e) => setCover(e.target.value)} 
                    placeholder="/covers/ten-anh.png hoặc dán link URL..." 
                    className="h-9 rounded-xl text-xs bg-stone-50 dark:bg-[#10182F] flex-1" 
                  />
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()} 
                    disabled={isUploading} 
                    className="h-9 text-xs rounded-xl border-stone-200 dark:border-[#344467] shrink-0 font-bold"
                  >
                    {isUploading ? <Loader2 className="size-3.5 animate-spin mr-1 text-sky-800" /> : <Upload className="size-3.5 mr-1" />} 
                    {isUploading ? 'Đang tải...' : 'Tải ảnh'}
                  </Button>
                </div>
                {cover && (
                  <div className="mt-2 relative w-20 aspect-[3/4] rounded-lg overflow-hidden border border-stone-200 shadow-xs">
                    <img src={cover} alt="Bìa preview" className="object-cover w-full h-full" />
                  </div>
                )}
              </div>

              {/* 🌟 NÚT CHỌN TRẠNG THÁI TRUYỆN: ĐANG TIẾN HÀNH / HOÀN THÀNH / TẠM NGƯNG */}
              <div className="space-y-1.5 p-3 rounded-2xl bg-[#f0f9ff] dark:bg-[#10182F] border border-[#cbebf0] dark:border-[#344467]">
                <label className="font-bold text-[#0c4a6e] dark:text-[#E8EFFB] block">Trạng thái truyện:</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { id: 'Đang ra', label: 'Đang tiến hành' },
                    { id: 'Hoàn thành', label: 'Hoàn thành' },
                    { id: 'Tạm ngưng', label: 'Tạm ngưng' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatus(st.id)}
                      className={cn(
                        "h-8 px-4 rounded-full text-xs font-bold transition-all border select-none",
                        status === st.id
                          ? "bg-[#0284c7] text-white border-[#0284c7] shadow-xs"
                          : "bg-stone-50 dark:bg-[#151F3B] border-stone-200 dark:border-[#344467] text-stone-600 dark:text-[#8FA0C0] hover:border-[#38bdf8] hover:text-[#0284c7]"
                      )}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ô NHẬP MẬT KHẨU BẢO VỆ TRUYỆN */}
              <div className="space-y-1 p-3 rounded-xl bg-sky-50/60 dark:bg-[#1B2745]/60 border border-sky-200/60 dark:border-[#344467]">
                <label className="font-bold text-sky-900 dark:text-[#75C9EF] flex items-center gap-1.5">
                  <Lock className="size-3.5" /> Mật khẩu bảo vệ truyện (Để trống nếu công khai):
                </label>
                <Input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ví dụ: leoklein (để trống nếu không đặt pass)"
                  className="h-9 rounded-xl text-xs font-semibold bg-white dark:bg-[#151F3B] border-sky-200 dark:border-[#344467]"
                />
                <p className="text-[10px] text-stone-400 italic">
                  * Độc giả khi vào truyện này sẽ phải gõ đúng mật khẩu mới xem được nội dung.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Thể loại (Tag - cách nhau bằng dấu phẩy):</label>
                <Input value={genres} onChange={(e) => setGenres(e.target.value)} className="h-9 rounded-xl text-xs bg-stone-50 dark:bg-[#10182F]" />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Link bản gốc (Nếu có):</label>
                <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." className="h-9 rounded-xl text-xs bg-stone-50 dark:bg-[#10182F]" />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 dark:text-[#AAB8D2]">Tóm tắt / Giới thiệu:</label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-[90px] rounded-xl text-xs bg-stone-50 dark:bg-[#10182F] p-2.5" />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-200 dark:border-[#344467]">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isPending} className="h-9 text-xs rounded-xl">
                  Hủy
                </Button>
                <Button type="submit" disabled={isPending} className="h-9 px-5 text-xs font-bold rounded-xl bg-sky-800 hover:bg-sky-700 text-white">
                  {isPending ? <Loader2 className="size-3.5 animate-spin mr-1" /> : null} Lưu thông tin
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}