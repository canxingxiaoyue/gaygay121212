import { createHash } from 'crypto'
import { headers } from 'next/headers'
import { sql } from '@vercel/postgres'

// Giới hạn tần suất, lưu trong database để mọi instance server dùng chung.
let tableReady: Promise<unknown> | null = null

function ensureTable() {
  tableReady ??= sql`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT NOT NULL,
      window_start BIGINT NOT NULL,
      hits INT NOT NULL DEFAULT 1,
      PRIMARY KEY (key, window_start)
    )
  `.catch((err) => {
    tableReady = null // lần sau thử lại
    throw err
  })
  return tableReady
}

// IP của khách, chỉ lưu bản băm. Trên Vercel hai header này do hạ tầng gán.
export async function getIpKey() {
  const h = await headers()
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  return 'ip:' + createHash('sha256').update(ip).digest('hex').slice(0, 32)
}

// Ghi nhận 1 lượt. Trả về false nếu đã vượt `limit` lượt trong `seconds` giây.
export async function hitLimit(key: string, limit: number, seconds: number) {
  await ensureTable()
  const now = Math.floor(Date.now() / 1000)
  const windowStart = now - (now % seconds)
  const { rows } = await sql`
    INSERT INTO rate_limits (key, window_start) VALUES (${key}, ${windowStart})
    ON CONFLICT (key, window_start) DO UPDATE SET hits = rate_limits.hits + 1
    RETURNING hits
  `
  // Thỉnh thoảng dọn bản ghi cũ hơn 2 ngày
  if (Math.random() < 0.01) await sql`DELETE FROM rate_limits WHERE window_start < ${now - 172800}`
  return Number(rows[0].hits) <= limit
}

// Bình luận: khách bị tính theo cả cookie lẫn IP (xóa cookie vẫn bị chặn). Admin được miễn.
export async function allowPost(userId: string | null, ownerId: string, kind: 'comment' | 'reaction') {
  if (userId && userId === process.env.NEXT_PUBLIC_ADMIN_ID) return true
  const perMinute = kind === 'comment' ? 5 : 30
  if (!(await hitLimit(`${kind}:${ownerId}`, perMinute, 60))) return false
  // IP cho rộng hơn vì nhiều người có thể dùng chung mạng
  if (!userId && !(await hitLimit(`${kind}:${await getIpKey()}`, perMinute * 3, 60))) return false
  return true
}
