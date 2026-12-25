import { createHash, randomUUID } from 'crypto'
import { cookies } from 'next/headers'

// Mã định danh cho khách không đăng nhập: cookie ngẫu nhiên, database chỉ lưu bản băm
// (bản băm có lộ ra trình duyệt cũng không dùng để giả làm người khác được).
const COOKIE = 'guest_id'

const toGuestId = (raw: string) => 'guest:' + createHash('sha256').update(raw).digest('hex').slice(0, 32)

// Chỉ đọc – dùng được trong trang (Server Component)
export async function readGuestId(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value
  return raw ? toGuestId(raw) : null
}

// Đọc hoặc tạo mới – chỉ gọi trong Server Action
export async function ensureGuestId(): Promise<string> {
  const store = await cookies()
  let raw = store.get(COOKIE)?.value
  if (!raw) {
    raw = randomUUID()
    store.set(COOKIE, raw, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    })
  }
  return toGuestId(raw)
}
