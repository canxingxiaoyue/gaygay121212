'use client'

import { createPortal } from 'react-dom'

// Vị trí bảng emoji: nổi ngay trên (hoặc dưới) nút vừa bấm, không tràn màn hình
export function popupPosition(button: Element) {
  const r = button.getBoundingClientRect()
  const height = 208
  const top = r.top > height + 8 ? r.top - height - 8 : Math.min(r.bottom + 8, window.innerHeight - height - 8)
  return { left: Math.max(8, Math.min(r.left, window.innerWidth - 272)), top: Math.max(8, top) }
}

export function StickerPopup({
  position,
  stickers,
  onPick,
  onClose,
}: {
  position: { left: number; top: number }
  stickers: readonly { id: string; url: string; label: string }[]
  onPick: (id: string) => void
  onClose: () => void
}) {
  return createPortal(
    // Chặn sự kiện lan ra ngoài để bấm đóng bảng emoji không đóng luôn khung bình luận
    <div onClick={(e) => e.stopPropagation()}>
      <div className="fixed inset-0 z-[100000]" onClick={onClose} />
      <div style={position} className="fixed z-[100001] grid h-52 w-64 grid-cols-5 content-start gap-0.5 overflow-y-auto no-scrollbar rounded-2xl border border-[#cbebf0] dark:border-[#526FA8] bg-white dark:bg-[#111B3A] p-2 shadow-xl">
        {stickers.map((s) => (
          <button key={s.id} type="button" title={s.label} onClick={() => onPick(s.id)} className="rounded-lg p-1 hover:bg-[#E0F2FE] dark:hover:bg-[#1D2D55]">
            <img src={s.url} alt={s.label} loading="lazy" className="size-10 rounded-md object-contain" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}
