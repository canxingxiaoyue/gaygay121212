'use server'

import { sql } from '@vercel/postgres'
import { auth } from '@clerk/nextjs/server'
import { ensureGuestId } from '@/app/voter-id'
import { getIpKey, hitLimit } from '@/lib/rate-limit'
import { getStoryBySlug } from '@/app/actions/admin'
import { ensureChapterStatsSchema, getChapterStats } from '@/lib/chapter-stats'

// Bật / tắt bình chọn. chapterNum = 0 là bình chọn cho cả truyện.
export async function setVote(slug: string, chapterNum: number, voted: boolean) {
  const { userId } = await auth()
  try {
    const story = await getStoryBySlug(slug)
    if (!story || (chapterNum !== 0 && !story.chapters.some((c) => c.number === chapterNum))) {
      return { success: false as const, error: 'Bình chọn không hợp lệ!' }
    }

    await ensureChapterStatsSchema()
    // Khách không đăng nhập vẫn bình chọn được, mỗi trình duyệt tính 1 phiếu
    const voterId = userId ?? (await ensureGuestId())
    // Khách: mỗi IP tối đa 5 lượt bình chọn / ngày cho một chương (hoặc cả truyện)
    if (voted && !userId && !(await hitLimit(`vote:${slug}:${chapterNum}:${await getIpKey()}`, 5, 86400))) {
      return { success: false as const, error: 'Mạng này đã bình chọn nhiều lần hôm nay rồi nhé!' }
    }
    if (voted) {
      await sql`
        INSERT INTO chapter_star_votes (story_slug, chapter_number, user_id)
        VALUES (${slug}, ${chapterNum}, ${voterId})
        ON CONFLICT DO NOTHING
      `
    } else {
      await sql`
        DELETE FROM chapter_star_votes
        WHERE story_slug = ${slug} AND chapter_number = ${chapterNum} AND user_id = ${voterId}
      `
    }
    const { votes } = await getChapterStats(slug, chapterNum, voterId)
    return { success: true as const, votes, voted }
  } catch (error) {
    console.error('Lỗi bình chọn:', error)
    return { success: false as const, error: 'Chưa gửi được bình chọn, bạn thử lại nhé!' }
  }
}
