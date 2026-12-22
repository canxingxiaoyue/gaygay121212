'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Smile } from 'lucide-react'
import { KLEIN_STICKERS } from './reader-constants'

// Emoji được lưu trong bình luận dưới dạng [Tên], khi hiển thị đổi thành ảnh
export function renderEmojiText(text: string) {
  return text.split(/(\[[^\[\]]+\])/).map((part, i) => {
    const sticker = KLEIN_STICKERS.find((s) => `[${s.label}]` === part)
    return sticker ? (
      <img key={i} src={`/stickers/${sticker.file}`} alt={sticker.label} title={sticker.label} className="inline-block size-9 rounded-md object-contain align-middle mx-0.5" />
    ) : (
      part
    )
  })
}

// Nút chọn emoji: chèn vào đúng vị trí con trỏ của ô nhập nằm ngay sau nút
export function EmojiPicker({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const btnRef = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  const toggle = () => {
    if (pos) return setPos(null)
    const r = btnRef.current!.getBoundingClientRect()
    const height = 208
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - 272)),
      top: r.top > height + 8 ? r.top - height - 8 : r.bottom + 8,
    })
  }

  const insert = (emoji: string) => {
    const input = btnRef.current?.nextElementSibling as HTMLInputElement | null
    const start = input?.selectionStart ?? value.length
    const end = input?.selectionEnd ?? value.length
    onChange(value.slice(0, start) + emoji + value.slice(end))
    requestAnimationFrame(() => {
      input?.focus()
      input?.setSelectionRange(start + emoji.length, start + emoji.length)
    })
  }

  return (
    <>
      <button ref={btnRef} type="button" onClick={toggle} aria-label="Chèn emoji" className="shrink-0 p-1 text-[#3A6EA5] dark:text-[#8FC8F5] active:scale-90">
        <Smile className="size-5" />
      </button>
      {pos && createPortal(
        <>
          <div className="fixed inset-0 z-[100000]" onClick={() => setPos(null)} />
          <div style={pos} className="fixed z-[100001] grid h-52 w-64 grid-cols-5 content-start gap-0.5 overflow-y-auto no-scrollbar rounded-2xl border border-[#cbebf0] dark:border-[#526FA8] bg-white dark:bg-[#111B3A] p-2 shadow-xl">
            {KLEIN_STICKERS.map((st) => (
              <button key={st.id} type="button" title={st.label} onClick={() => insert(`[${st.label}]`)} className="rounded-lg p-1 hover:bg-[#E0F2FE] dark:hover:bg-[#1D2D55]">
                <img src={`/stickers/${st.file}`} alt={st.label} loading="lazy" className="size-10 rounded-md object-contain" />
              </button>
            ))}
          </div>
        </>,
        document.body
      )}
    </>
  )
}
