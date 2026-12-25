// Lượt đọc + bình chọn sao theo TỪNG CHƯƠNG. Chỉ dùng ở phía server.
import { sql } from '@vercel/postgres'

let schemaPromise: Promise<void> | null = null

export function ensureChapterStatsSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS chapter_views (
          story_slug TEXT NOT NULL,
          chapter_number INT NOT NULL,
          views INT NOT NULL DEFAULT 0,
          PRIMARY KEY (story_slug, chapter_number)
        )
      `
      // chapter_number = 0 là phiếu cho cả truyện
      await sql`
        CREATE TABLE IF NOT EXISTS chapter_star_votes (
          story_slug TEXT NOT NULL,
          chapter_number INT NOT NULL,
          user_id TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          PRIMARY KEY (story_slug, chapter_number, user_id)
        )
      `
    })().catch((err) => {
      schemaPromise = null
      throw err
    })
  }
  return schemaPromise
}

export async function incrementChapterViews(slug: string, chapterNum: number) {
  try {
    await ensureChapterStatsSchema()
    await sql`
      INSERT INTO chapter_views (story_slug, chapter_number, views)
      VALUES (${slug}, ${chapterNum}, 1)
      ON CONFLICT (story_slug, chapter_number)
      DO UPDATE SET views = chapter_views.views + 1
    `
  } catch (error) {
    console.error('Lỗi tăng lượt đọc chương:', error)
  }
}

export async function getChapterStats(slug: string, chapterNum: number, userId: string | null) {
  try {
    await ensureChapterStatsSchema()
    const [viewsRes, votesRes] = await Promise.all([
      sql`SELECT views FROM chapter_views WHERE story_slug = ${slug} AND chapter_number = ${chapterNum}`,
      sql`
        SELECT COUNT(*) AS votes, COALESCE(BOOL_OR(user_id = ${userId || ''}), FALSE) AS voted
        FROM chapter_star_votes
        WHERE story_slug = ${slug} AND chapter_number = ${chapterNum}
      `,
    ])
    return {
      views: Number(viewsRes.rows[0]?.views || 0),
      votes: Number(votesRes.rows[0]?.votes || 0),
      voted: Boolean(votesRes.rows[0]?.voted),
    }
  } catch (error) {
    console.error('Lỗi đọc thống kê chương:', error)
    return { views: 0, votes: 0, voted: false }
  }
}

// Khi admin xóa chương, các chương phía sau được đánh số lại -> thống kê phải đi theo.
export async function removeChapterStats(slug: string, deleted: number[]) {
  const nums = [...new Set(deleted.map(Number).filter(Number.isInteger))]
  if (nums.length === 0) return
  try {
    await ensureChapterStatsSchema()
    const list = nums.join(',') // chỉ gồm số nguyên đã lọc ở trên
    for (const table of ['chapter_views', 'chapter_star_votes']) {
      await sql.query(`DELETE FROM ${table} WHERE story_slug = $1 AND chapter_number IN (${list})`, [slug])
      // Đổi sang số âm trước để không đụng khóa chính trong lúc dồn số
      await sql.query(
        `UPDATE ${table} t
         SET chapter_number = -(t.chapter_number -
           (SELECT COUNT(*) FROM unnest(ARRAY[${list}]) d WHERE d < t.chapter_number))
         WHERE story_slug = $1 AND chapter_number > 0`,
        [slug],
      )
      await sql.query(`UPDATE ${table} SET chapter_number = -chapter_number WHERE story_slug = $1 AND chapter_number < 0`, [slug])
    }
  } catch (error) {
    console.error('Lỗi cập nhật thống kê chương:', error)
  }
}
