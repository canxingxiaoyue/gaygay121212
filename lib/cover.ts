import { createHash } from 'crypto'

// Ảnh bìa dạng base64 quá lớn để cache (giới hạn 2MB) nên đổi thành link ngắn tới /api/cover
export function coverUrl(slug: string, cover: string) {
  if (!cover.startsWith('data:')) return cover
  const v = createHash('md5').update(cover).digest('hex').slice(0, 8)
  return `/api/cover/${encodeURIComponent(slug)}?v=${v}`
}
