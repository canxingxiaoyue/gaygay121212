'use server'

import { createHash } from 'crypto'
import { sql } from '@vercel/postgres'
import { auth, currentUser } from '@clerk/nextjs/server'
import { headers } from 'next/headers'

const ADMIN_ID = process.env.NEXT_PUBLIC_ADMIN_ID
const MAX_LENGTH = 500

// Dữ liệu trả về trình duyệt – KHÔNG bao giờ chứa user_id hay mã IP
export type ChatMessage = {
  id: number
  name: string
  avatar: string | null
  content: string
  createdAt: string
  isGuest: boolean
  isAdmin: boolean
  canDelete: boolean
  replyTo: { id: number; name: string } | null
  rootId: number // tin gốc của luồng trả lời
}

let tablesReady: Promise<unknown> | null = null

function ensureTables() {
  if (!tablesReady) {
    tablesReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS chat_messages (
          id SERIAL PRIMARY KEY,
          user_id TEXT,
          name TEXT NOT NULL,
          avatar TEXT,
          content TEXT NOT NULL,
          reply_to INT,
          ip_hash TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `
    })().catch((err) => {
      tablesReady = null
      throw err
    })
  }
  return tablesReady
}

// 1. LẤY 40 LUỒNG CÓ HOẠT ĐỘNG MỚI NHẤT (tin gốc + mọi phản hồi)
export async function getChatMessages(): Promise<ChatMessage[] | null> {
  try {
    await ensureTables()
    const { userId } = await auth()
    const { rows } = await sql`
      WITH RECURSIVE tree AS (
        SELECT c.id, c.id AS root_id FROM chat_messages c
        WHERE NOT EXISTS (SELECT 1 FROM chat_messages x WHERE x.id = c.reply_to)
        UNION ALL
        SELECT c.id, tree.root_id FROM chat_messages c JOIN tree ON c.reply_to = tree.id
      ),
      latest AS (
        SELECT root_id FROM tree GROUP BY root_id ORDER BY MAX(id) DESC LIMIT 40
      )
      SELECT m.id, m.user_id, m.name, m.avatar, m.content, m.created_at,
             tree.root_id, p.id AS p_id, p.name AS p_name
      FROM tree
      JOIN latest ON latest.root_id = tree.root_id
      JOIN chat_messages m ON m.id = tree.id
      LEFT JOIN chat_messages p ON p.id = m.reply_to
      ORDER BY m.id ASC
    `
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      avatar: r.avatar,
      content: r.content,
      createdAt: new Date(r.created_at).toISOString(),
      isGuest: !r.user_id,
      isAdmin: !!r.user_id && r.user_id === ADMIN_ID,
      canDelete: !!userId && (userId === r.user_id || userId === ADMIN_ID),
      replyTo: r.p_id ? { id: r.p_id, name: r.p_name } : null,
      rootId: r.root_id,
    }))
  } catch (error) {
    console.error('Lỗi lấy lời nhắn:', error)
    return null
  }
}

// 2. GỬI LỜI NHẮN / TRẢ LỜI
export async function sendChatMessage(input: {
  content: string
  replyTo?: number | null
  anonymous?: boolean
  guestName?: string
  website?: string // ô bẫy bot, người thật không nhìn thấy
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (input.website) return { success: true }

    const content = String(input.content || '').trim()
    if (!content) return { success: false, error: 'Bạn chưa viết gì cả.' }
    if (content.length > MAX_LENGTH) return { success: false, error: `Lời nhắn tối đa ${MAX_LENGTH} ký tự.` }

    await ensureTables()

    // Thông tin tài khoản lấy từ máy chủ, không tin dữ liệu trình duyệt gửi lên
    const { userId } = await auth()
    let ownerId: string | null = null
    let name = ''
    let avatar: string | null = null

    if (userId && !input.anonymous) {
      const user = await currentUser()
      ownerId = userId
      name = user?.fullName || user?.username || 'Độc giả'
      avatar = user?.imageUrl || null
    } else {
      name = String(input.guestName || '').trim().slice(0, 30)
      if (/feng\s*yu|admin/i.test(name)) return { success: false, error: 'Tên này dành cho chủ nhà rồi nè.' }
    }

    // Chống spam: tối đa 5 tin mỗi phút cho một người
    const h = await headers()
    const ip = h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
    const ipHash = createHash('sha256').update(ip + (process.env.CLERK_SECRET_KEY || '')).digest('hex')
    const recent = await sql`
      SELECT COUNT(*)::int AS n FROM chat_messages
      WHERE ip_hash = ${ipHash} AND created_at > NOW() - INTERVAL '1 minute'
    `
    if (recent.rows[0].n >= 5) return { success: false, error: 'Bạn gửi nhanh quá, chờ một chút nha.' }

    let parent: any = null
    if (input.replyTo) {
      const res = await sql`SELECT id, user_id FROM chat_messages WHERE id = ${input.replyTo}`
      parent = res.rows[0]
      if (!parent) return { success: false, error: 'Lời nhắn này đã bị xóa rồi.' }
    }

    await sql`
      INSERT INTO chat_messages (user_id, name, avatar, content, reply_to, ip_hash)
      VALUES (${ownerId}, ${name}, ${avatar}, ${content}, ${parent?.id ?? null}, ${ipHash})
    `

    // Lỗi ở phần thông báo không được làm mất lời nhắn đã lưu
    try {
      await notify({ parent, ownerId, name, avatar, content })
    } catch (error) {
      console.error('Lỗi gửi thông báo lời nhắn:', error)
    }

    return { success: true }
  } catch (error) {
    console.error('Lỗi gửi lời nhắn:', error)
    return { success: false, error: 'Chưa gửi được, bạn thử lại nha.' }
  }
}

async function notify(m: {
  parent: any
  ownerId: string | null
  name: string
  avatar: string | null
  content: string
}) {
  const { parent } = m
  const preview = m.content.length > 80 ? m.content.slice(0, 80) + '...' : m.content

  const addWebNotif = (recipient: string, type: string) => sql`
    INSERT INTO notifications (recipient_id, sender_name, sender_avatar, type, story_slug, chapter_number, preview_text, target_link, is_read, created_at)
    VALUES (${recipient}, ${m.name}, ${m.avatar || ''}, ${type}, '', 0, ${preview}, '/#tro-chuyen', false, NOW())
  `

  // Người được trả lời có tài khoản -> chuông trên web (khách ẩn danh thì không có chỗ nhận)
  if (parent?.user_id && parent.user_id !== m.ownerId) await addWebNotif(parent.user_id, 'CHAT_REPLY')

  // Chủ nhà nhận chuông cho mọi lời nhắn mới (trừ tin của chính mình, hoặc đã được báo ở trên)
  if (m.ownerId !== ADMIN_ID && !(parent?.user_id && parent.user_id === ADMIN_ID)) {
    await addWebNotif('ADMIN', 'CHAT_NEW')
  }
}

// 3. XÓA (chủ lời nhắn hoặc admin) – xóa luôn các phản hồi bên dưới, giống Facebook
export async function deleteChatMessage(id: number) {
  const { userId } = await auth()
  if (!userId) return { success: false }
  try {
    const res = await sql`
      WITH RECURSIVE doomed AS (
        SELECT id FROM chat_messages
        WHERE id = ${id} AND (user_id = ${userId} OR ${userId === ADMIN_ID}::boolean)
        UNION ALL
        SELECT c.id FROM chat_messages c JOIN doomed ON c.reply_to = doomed.id
      )
      DELETE FROM chat_messages WHERE id IN (SELECT id FROM doomed)
    `
    return { success: (res.rowCount ?? 0) > 0 }
  } catch (error) {
    console.error('Lỗi xóa lời nhắn:', error)
    return { success: false }
  }
}
