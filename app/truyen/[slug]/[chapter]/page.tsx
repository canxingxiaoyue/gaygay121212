import fs from 'fs'
import path from 'path'
import Link from 'next/link' // Bổ sung import Link
import { notFound } from 'next/navigation'
import { after } from 'next/server'
import { sql } from '@vercel/postgres'
import { auth } from '@clerk/nextjs/server'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ChapterReader } from '@/components/reader'
import { getMergedStories } from '@/app/actions/admin' // Import hàm gộp truyện từ DB
import { incrementViews } from '@/app/actions/views'

// Ép trang này luôn ở chế độ Dynamic để đọc dữ liệu PostgreSQL mới nhất, 
// tránh tuyệt đối lỗi cache/404 khi admin đăng truyện/chương mới bằng file.
export const dynamic = 'force-dynamic'

// ĐÃ SỬA: Lấy dữ liệu từ Database để tạo đường dẫn tự động cho các chương
export async function generateStaticParams() {
  const stories = await getMergedStories()
  if (!stories || stories.length === 0) return []

  return stories.flatMap((s) =>
    (s.chapters || []).map((c) => ({ slug: s.slug, chapter: String(c.number) }))
  )
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>
}) {
  const { slug, chapter } = await params

  // 1. Kiểm tra quyền Admin TỪ SỚM để dùng cho bức tường bảo mật
  const { userId } = await auth()
  const adminId = (process.env.NEXT_PUBLIC_ADMIN_ID || '').replace(/['"]/g, '')
  const isAdmin = userId === adminId
  
  const chapterNum = Number(chapter)

  // 2+3+7. Chạy SONG SONG: danh sách truyện, tiêu đề các chương, nội dung chương hiện tại
  const [allStories, dbChaptersResult, dbResultRaw] = await Promise.all([
    getMergedStories(false),
    sql`SELECT chapter_number, title FROM chapter_contents WHERE story_slug = ${slug}`.catch((error) => {
      console.error("Lỗi đọc dữ liệu chương từ Postgres:", error)
      return null
    }),
    sql`
      SELECT content, title FROM chapter_contents 
      WHERE story_slug = ${slug} AND chapter_number = ${chapterNum}
      LIMIT 1
    `.catch(() => null),
  ])

  const story = allStories.find((s) => s.slug === slug)
  if (!story) notFound()

  const dbChapters = (dbChaptersResult?.rows || []) as { chapter_number: number; title: string }[]

  // 4. Đồng bộ tiêu đề chương thực tế từ DB vào danh sách gốc
  const mergedChapters = story.chapters.map((ch) => {
    const dbMatch = dbChapters.find((dbc) => dbc.chapter_number === ch.number)
    return {
      ...ch,
      title: dbMatch?.title && dbMatch.title.trim() !== "" ? dbMatch.title : ch.title
    }
  })

  const storyWithMergedChapters = {
    ...story,
    chapters: mergedChapters
  }

  const found = mergedChapters.find((c) => c.number === chapterNum)
  if (!found) notFound()

  // 5. BỨC TƯỜNG BẢO MẬT: Chặn đọc chương nếu truyện đã bị tạm ẩn
  const isPublic = (story as any).is_public !== false
  if (!isPublic && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FBF7F0] dark:bg-transparent">
        <SiteHeader />
        <main className="mx-auto w-full max-w-md flex-1 px-4 pt-32 pb-32 text-center font-sans">
          <h1 className="text-2xl font-bold text-stone-800 dark:text-[#E8EFFB]">Chương truyện tạm ẩn</h1>
          <p className="text-sm text-stone-500 mt-2">Truyện này đang được bảo trì hoặc đã bị quản trị viên tạm ẩn khỏi hệ thống.</p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-amber-800 hover:bg-amber-900 text-white px-5 py-2 text-sm font-semibold transition">
            Quay về trang chủ
          </Link>
        </main>
        <SiteFooter />
      </div>
    )
  }

  // 6. Tăng lượt xem thực tế (CHỈ KHI ĐÃ LỌT QUA ĐƯỢC BỨC TƯỜNG BẢO MẬT MỚI TÍNH VIEW)
  // Chạy sau khi đã trả trang cho người đọc -> không làm chậm việc mở chương
  after(() => incrementViews(slug))

  let dbResult: any = null // <-- KHAI BÁO RỘNG BIẾN DB_RESULT Ở ĐÂY ĐỂ TRÁNH LỖI BLOCK-SCOPE
  let paragraphArray: string[] = []
  let chapterTitle = found.title // Mặc định dùng tên chương cũ
  let isHtmlContent = false // Biến xác định đây là nội dung HTML từ database

  try {
    // 7. Nội dung chương đã được nạp song song ở trên
    dbResult = dbResultRaw

    if (dbResult && dbResult.rows.length > 0) {
      const dbContent = dbResult.rows[0].content
      const dbTitle = dbResult.rows[0].title
      
      // Sử dụng tiêu đề bóc tách được từ file làm tiêu đề hiển thị
      if (dbTitle) {
        chapterTitle = dbTitle 
      }
      
      // Lấy trực tiếp chuỗi HTML làm nội dung chính
      paragraphArray = [dbContent]
      isHtmlContent = true
    } else {
      // 8. FALLBACK: ĐỌC TỪ FILE .TXT NHƯ CŨ
      let filePath = path.join(process.cwd(), 'public', 'chapters', slug, `vong-tron-${chapterNum}.txt`)
      if (!fs.existsSync(filePath)) {
        filePath = path.join(process.cwd(), 'public', 'chapters', slug, `${chapterNum}.txt`)
      }

      if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath, 'utf-8')
        // Tách các đoạn văn bằng Enter và bọc chúng lại
        paragraphArray = fileContent.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
      } else {
        // Nội dung hiển thị mẫu nếu cả DB và file .txt tĩnh đều chưa được tạo
        paragraphArray = [
          `Nội dung chương ${chapterNum} chưa được cập nhật.`,
          `Bạn có thể đăng nhập bằng tài khoản Admin để bắt đầu viết nội dung trực tiếp trên trang này!`
        ]
      }
    }
  } catch (error) {
    paragraphArray = ['Đã xảy ra lỗi trong quá trình đọc nội dung chương truyện.']
  }

  // 9. KIỂM TRA MỐC TÀNG HÌNH: Đã kiểm tra an toàn biến dbResult tồn tại trước khi đọc rows
  const isPlaceholder = (!dbResult || !dbResult.rows.length) && !fs.existsSync(path.join(process.cwd(), 'public', 'chapters', slug, `vong-tron-${chapterNum}.txt`)) && !fs.existsSync(path.join(process.cwd(), 'public', 'chapters', slug, `${chapterNum}.txt`))

  // Nạp tiêu đề mới, nội dung và mốc isPlaceholder vào object chapter
  const chapterWithContent = {
    ...found,
    title: chapterTitle,
    content: paragraphArray,
    isPlaceholder: isPlaceholder,
    isHtml: isHtmlContent, // Truyền cờ báo hiệu cho ChapterReader biết đây là HTML thuần để render trực tiếp
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-8">
        {/* Truyền thêm prop isAdmin lấy trực tiếp từ Server xuống và object truyện đã gộp tiêu đề */}
        <ChapterReader story={storyWithMergedChapters as any} chapter={chapterWithContent as any} isAdmin={!!isAdmin} />
      </main>
      <SiteFooter />
    </div>
  )
}