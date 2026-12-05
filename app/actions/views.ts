'use server'

import { sql } from '@vercel/postgres'

// Tạo bảng/cột chỉ 1 lần mỗi tiến trình (trước đây chạy 5 câu lệnh DDL mỗi lượt xem)
let viewsSchemaPromise: Promise<void> | null = null
function ensureViewsSchema(): Promise<void> {
  if (!viewsSchemaPromise) {
    viewsSchemaPromise = (async () => {
      try {
        await sql`CREATE TABLE IF NOT EXISTS story_views (story_slug TEXT PRIMARY KEY, views INT DEFAULT 0);`
        await Promise.all([
          sql`ALTER TABLE stories ADD COLUMN IF NOT EXISTS views INT DEFAULT 0;`,
          sql`ALTER TABLE story_metadata ADD COLUMN IF NOT EXISTS views INT DEFAULT 0;`,
          sql`ALTER TABLE story_views ADD COLUMN IF NOT EXISTS views INT DEFAULT 0;`,
        ])
      } catch (_) {
        viewsSchemaPromise = null
      }
    })()
  }
  return viewsSchemaPromise
}

// 🌟 ACTION: TĂNG LƯỢT XEM VÀ ĐỒNG BỘ THẲNG VÀO TẤT CẢ BẢNG DATABASE
export async function incrementViews(storySlug: string) {
  if (!storySlug) return { success: false }

  try {
    await ensureViewsSchema()

    // 3 lệnh ghi độc lập -> chạy song song
    await Promise.all([
      sql`
        INSERT INTO story_views (story_slug, views)
        VALUES (${storySlug}, 1)
        ON CONFLICT (story_slug)
        DO UPDATE SET views = COALESCE(story_views.views, 0) + 1
      `,
      sql`
        UPDATE stories 
        SET views = COALESCE(views, 0) + 1 
        WHERE slug = ${storySlug}
      `,
      sql`
        INSERT INTO story_metadata (slug, views)
        VALUES (${storySlug}, 1)
        ON CONFLICT (slug)
        DO UPDATE SET views = COALESCE(story_metadata.views, 0) + 1
      `,
    ])

    return { success: true }
  } catch (error) {
    console.error("Lỗi tăng lượt xem:", error)
    return { success: false }
  }
}

// ACTION: LẤY LƯỢT XEM THỰC TẾ CỦA TRUYỆN
export async function getStoryViews(storySlug: string) {
  if (!storySlug) return 0

  try {
    // Ép thêm cột lúc đọc luôn để an toàn tuyệt đối 100%
    try {
      await sql`ALTER TABLE story_views ADD COLUMN IF NOT EXISTS views INT DEFAULT 0;`
    } catch (_) {}

    const res = await sql`
      SELECT views FROM story_views WHERE story_slug = ${storySlug} LIMIT 1
    `
    if (res.rows.length > 0) {
      return Number(res.rows[0].views || 0)
    }
    return 0
  } catch (error) {
    return 0
  }
}