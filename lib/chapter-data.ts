import { unstable_cache } from 'next/cache'
import { sql } from '@vercel/postgres'

// Cache dữ liệu chương giữa các request. Tag 'stories' sẽ bị xóa ngay khi admin sửa dữ liệu
// (xem các hàm ghi trong app/actions/admin.ts); không thì tự làm mới sau 5 phút.
// Lỗi DB được ném ra ngoài nên KHÔNG bị cache.

export function getChapterTitles(slug: string) {
  return unstable_cache(
    async () => {
      const r = await sql`SELECT chapter_number, title FROM chapter_contents WHERE story_slug = ${slug}`
      return r.rows as { chapter_number: number; title: string }[]
    },
    ['chapter-titles-v1', slug],
    { revalidate: 300, tags: ['stories'] },
  )()
}

export function getChapterContent(slug: string, chapterNum: number) {
  return unstable_cache(
    async () => {
      const r = await sql`
        SELECT content, title FROM chapter_contents 
        WHERE story_slug = ${slug} AND chapter_number = ${chapterNum}
        LIMIT 1
      `
      return r.rows as { content: string; title: string }[]
    },
    ['chapter-content-v1', slug, String(chapterNum)],
    { revalidate: 300, tags: ['stories'] },
  )()
}
