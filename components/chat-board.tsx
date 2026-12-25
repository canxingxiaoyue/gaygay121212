'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Itim } from 'next/font/google'
import { SignInButton, useUser } from '@clerk/nextjs'
import { ChevronDown, ChevronUp, Crown, Loader2, Reply, Send, Trash2, X } from 'lucide-react'
import { deleteChatMessage, getChatMessages, sendChatMessage, type ChatMessage } from '@/app/actions/chat'
import { EmojiPicker, renderEmojiText } from '@/components/reader/emoji-picker'
import { cn } from '@/lib/utils'
import { Bow, Cat, Rings } from '@/components/chat-decor'

const hand = Itim({ subsets: ['latin', 'vietnamese'], weight: '400', display: 'swap' })

const GUEST_KEY = 'chat-guest'
const field =
  'w-full min-w-0 rounded-full border border-[#a8c9d1] dark:border-[#526FA8] bg-[#fffdf8] dark:bg-[#111B3A] px-3 py-1.5 text-base sm:text-xs text-[#44596a] dark:text-[#E5EEFF] outline-none focus:ring-2 focus:ring-[#79b6d8]'

function formatTime(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  return d.toDateString() === new Date().toDateString()
    ? time
    : `${d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} ${time}`
}

export function ChatBoard() {
  const { user, isSignedIn } = useUser()
  const [messages, setMessages] = useState<ChatMessage[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null)
  const [anonymous, setAnonymous] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [website, setWebsite] = useState('')
  const [replyText, setReplyText] = useState('')
  const [opened, setOpened] = useState<number[]>([]) // các luồng đang mở phản hồi
  const [needName, setNeedName] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<{ at: number; message: string } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)

  const asGuest = !isSignedIn || anonymous

  const load = useCallback(async () => {
    try {
      const data = await getChatMessages()
      if (data) setMessages(data)
      setFailed(!data)
    } catch {
      setFailed(true)
    }
  }, [])

  // Tải lại mỗi 30 giây, chỉ khi đang mở tab
  useEffect(() => {
    load()
    const timer = setInterval(() => !document.hidden && load(), 30000)
    return () => clearInterval(timer)
  }, [load, user?.id])

  // Nhớ tên của khách trên máy của họ
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GUEST_KEY) || '{}')
      setGuestName(saved.name || '')
    } catch {}
  }, [])

  useEffect(() => {
    const el = listRef.current
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight
  }, [messages])

  async function handleSend(e: React.FormEvent, target: ChatMessage | null) {
    e.preventDefault()
    const content = target ? replyText : text
    if (sending || !content.trim()) return
    setSending(true)
    setError(null)
    const at = target?.id ?? 0
    try {
      const res = await sendChatMessage({ content, replyTo: target?.id, anonymous, guestName, website })
      if (res.success) {
        if (target) {
          setReplyText('')
          setReplyTo(null)
          setOpened((list) => [...list, target.rootId])
          stickToBottom.current = false // đứng yên tại luồng đang trả lời
        } else {
          setText('')
          stickToBottom.current = true
        }
        if (asGuest) {
          try {
            localStorage.setItem(GUEST_KEY, JSON.stringify({ name: guestName }))
          } catch {}
        }
        await load()
      } else {
        setError({ at, message: res.error || 'Chưa gửi được.' })
      }
    } catch {
      setError({ at, message: 'Mất kết nối, bạn thử lại nha.' })
    }
    setSending(false)
  }

  function startReply(m: ChatMessage) {
    stickToBottom.current = false
    setReplyTo(m)
    setReplyText('')
    setNeedName(!guestName.trim())
    setError(null)
    setOpened((list) => [...list, m.rootId])
  }

  async function handleDelete(id: number) {
    if (!confirm('Xóa lời nhắn này?')) return
    const res = await deleteChatMessage(id)
    if (res.success) load()
  }

  const roots = messages?.filter((m) => m.id === m.rootId) ?? []

  const renderMessage = (m: ChatMessage, small = false) => (
    <article className="flex gap-2 text-left">
      {m.avatar ? (
        <img loading="lazy" decoding="async" src={m.avatar} alt="" className={cn('shrink-0 rounded-full object-cover', small ? 'size-6' : 'size-8')} />
      ) : (
        <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-[#dceef2] dark:bg-[#1D2D55] text-xs font-bold text-[#3A6EA5] dark:text-[#8FC8F5]', small ? 'size-6' : 'size-8')}>
          {m.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px]">
          <span className="break-all font-bold text-[#44596a] dark:text-[#E5EEFF]">{m.name}</span>
          {m.isAdmin && <span className="inline-flex items-center gap-1 rounded-full bg-[#79b6d8] dark:bg-[#6a5fb0] px-2 py-0.5 text-[10px] text-white"><Crown className="size-3" /> Chủ nhà</span>}
          {m.isGuest && <span className="text-[11px] text-[#687c8b] dark:text-[#A8B8D6]">ẩn danh</span>}
          <time className="text-[11px] text-[#687c8b] dark:text-[#A8B8D6]">{formatTime(m.createdAt)}</time>
        </p>
        <div className="mt-0.5 inline-block max-w-full rounded-2xl rounded-tl-sm border border-[#dceef2] dark:border-[#3d5488] bg-[#f2f9fa] dark:bg-[#1D2D55] px-4 py-2 text-sm leading-relaxed text-[#44596a] dark:text-[#E5EEFF]">
          <p className="whitespace-pre-wrap break-words">
            {m.replyTo && m.replyTo.id !== m.rootId && <b className="mr-1 text-sky-700 dark:text-[#83CFFF]">{m.replyTo.name}</b>}
            {renderEmojiText(m.content)}
          </p>
        </div>
        <div className="flex gap-3 text-xs text-[#687c8b] dark:text-[#A8B8D6]">
          <button type="button" onClick={() => startReply(m)} className="flex items-center gap-1 py-0.5 hover:text-sky-600">
            <Reply className="size-3" /> Trả lời
          </button>
          {m.canDelete && (
            <button type="button" onClick={() => handleDelete(m.id)} className="flex items-center gap-1 py-0.5 hover:text-red-500">
              <Trash2 className="size-3" /> Xóa
            </button>
          )}
        </div>
      </div>
    </article>
  )

  const nameInput = (
    <input value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={30} required placeholder="Tên của bạn" aria-label="Tên" className={field} />
  )

  return (
    <section
      id="tro-chuyen"
      aria-label="Lời nhắn cho Fengyu"
      className={cn(hand.className, 'cb-book scroll-mt-24')}
    >
      <h3 className="sr-only">Lời nhắn cho Fengyu</h3>
      <Bow className="cb-bow" />
      <Cat className="cb-cat-top" hang />
      <Rings />
      <span className="cb-spark right-3 top-3" aria-hidden="true">✦</span>
      <span className="cb-spark right-4 top-1/3" aria-hidden="true">♡</span>
      <span className="cb-spark right-5 top-2/3" aria-hidden="true">✧</span>
      <span className="cb-spark left-4 top-1/2" aria-hidden="true">✧</span>

      <div className="cb-page">
      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60
        }}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-2"
      >
        {messages === null ? (
          <p className="pt-10 text-center text-xs italic text-[#687c8b] dark:text-[#A8B8D6]">
            {failed ? 'Chưa tải được lời nhắn.' : 'Đang tải lời nhắn...'}
          </p>
        ) : messages.length === 0 ? (
          <p className="pt-10 text-center text-xs italic text-[#687c8b] dark:text-[#A8B8D6]">Chưa có lời meo meo nào ~</p>
        ) : (
          roots.map((root) => {
            const replies = messages.filter((m) => m.rootId === root.id && m.id !== root.id)
            const open = opened.includes(root.id)
            const replying = replyTo?.rootId === root.id ? replyTo : null
            return (
              <div key={root.id}>
                {renderMessage(root)}
                {(replies.length > 0 || replying) && (
                  <div className="ml-4 space-y-2 border-l border-[#a8c9d1] dark:border-[#526FA8] pl-3 pt-2">
                    {!open && replies.length > 0 && (
                      <button type="button" onClick={() => setOpened((list) => [...list, root.id])} className="flex items-center gap-1 text-[11px] font-bold text-[#687c8b] dark:text-[#A8B8D6] hover:text-sky-600">
                        <ChevronDown className="size-3.5" /> Xem {replies.length} phản hồi
                      </button>
                    )}
                    {open && replies.map((m) => <div key={m.id}>{renderMessage(m, true)}</div>)}
                    {open && replies.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpened((list) => list.filter((id) => id !== root.id))
                          if (replying) setReplyTo(null)
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-[#687c8b] dark:text-[#A8B8D6] hover:text-sky-600"
                      >
                        <ChevronUp className="size-3.5" /> Ẩn phản hồi
                      </button>
                    )}
                    {replying && (
                      <form onSubmit={(e) => handleSend(e, replying)} className="space-y-1.5">
                        {asGuest && needName && nameInput}
                        <div className="flex items-center gap-1">
                          <EmojiPicker value={replyText} onChange={setReplyText} />
                          <input autoFocus value={replyText} onChange={(e) => setReplyText(e.target.value)} maxLength={500} placeholder={`Trả lời ${replying.name}`} aria-label="Phản hồi" className={field} />
                          <button type="submit" disabled={sending || !replyText.trim()} aria-label="Gửi phản hồi" className="shrink-0 p-1 text-[#0c4a6e] disabled:opacity-40">
                            <Send className="size-4" />
                          </button>
                          <button type="button" onClick={() => setReplyTo(null)} aria-label="Hủy trả lời" className="shrink-0 p-1 text-[#687c8b] dark:text-[#A8B8D6]">
                            <X className="size-3.5" />
                          </button>
                        </div>
                        {error?.at === replying.id && <p role="alert" className="text-[11px] font-semibold text-red-500">{error.message}</p>}
                      </form>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
      </div>

      <form onSubmit={(e) => handleSend(e, null)} className="cb-foot space-y-2 p-3">
        <Cat className="cb-cat-bottom" hang />
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#687c8b] dark:text-[#A8B8D6]">
          {isSignedIn ? (
            <label className="flex cursor-pointer items-center gap-1.5">
              <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
              Gửi ẩn danh
            </label>
          ) : (
            <>
              <span>Bạn đang gửi ẩn danh</span>
              <SignInButton mode="modal">
                <button type="button" className="font-bold text-sky-700 dark:text-[#83CFFF] underline">Đăng nhập</button>
              </SignInButton>
            </>
          )}
        </div>

        {asGuest && (
          <>
            {nameInput}
            <input value={website} onChange={(e) => setWebsite(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          </>
        )}

        <div className="flex items-center gap-1.5">
          {/* EmojiPicker chèn vào ô nhập đứng ngay sau nó */}
          <EmojiPicker value={text} onChange={setText} />
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Trò chuyện" aria-label="Lời nhắn" className={field} />
          <button type="submit" disabled={sending || !text.trim()} aria-label="Gửi" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#79b6d8] dark:bg-[#6a5fb0] text-white disabled:opacity-60 active:scale-95">
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </button>
        </div>
        {error?.at === 0 && <p role="alert" className="text-[11px] font-semibold text-red-500">{error.message}</p>}
      </form>
    </section>
  )
}
