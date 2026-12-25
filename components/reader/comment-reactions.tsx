'use client'

import { useCallback, useEffect, useState } from 'react'
import { toggleCommentReaction, getCommentReactions } from '@/app/actions/comments'
import { cn } from '@/lib/utils'
import { StickerPopup, popupPosition } from './sticker-popup'
import { KLEIN_STICKERS } from '@/components/comment-section'

type Reactions = Record<number, Record<string, { count: number; userReacted: boolean }>>

export function useCommentReactions(ids: number[]) {
  const [reactions, setReactions] = useState<Reactions>({})
  const key = ids.join(',')

  const load = useCallback(async () => {
    if (key) setReactions(await getCommentReactions(key.split(',').map(Number)))
  }, [key])

  useEffect(() => { load() }, [load])

  const toggle = async (commentId: number, stickerId: string) => {
    const res = await toggleCommentReaction(commentId, stickerId)
    if (!res.success) alert(res.error)
    await load()
  }

  return { reactions, toggle }
}

export function CommentReactions({
  data = {},
  onToggle,
  buttonClassName,
  theme,
}: {
  data?: Reactions[number]
  onToggle: (stickerId: string) => void
  buttonClassName?: string
  theme?: { activeBadge: string; inactiveBadge: string } // màu huy hiệu theo nền đang đọc
}) {
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null)

  return (
    <>
      <button type="button" onClick={(e) => setPosition(popupPosition(e.currentTarget))} className={cn('px-2 py-1 rounded-[6px]', buttonClassName)}>
        Thả dấu chân
      </button>

      {Object.entries(data).map(([id, { count, userReacted }]) => {
        const sticker = KLEIN_STICKERS.find((s) => s.id === id)
        if (!sticker || count <= 0) return null
        return (
          <button
            key={id}
            type="button"
            onClick={() => onToggle(id)}
            title={sticker.label}
            className={cn(
              'flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-bold',
              userReacted ? cn(theme?.activeBadge, 'ring-1 ring-current') : theme?.inactiveBadge,
            )}
          >
            <img loading="lazy" decoding="async" src={sticker.url} alt={sticker.label} className="size-4 object-contain" />
            {count}
          </button>
        )
      })}

      {position && (
        <StickerPopup
          position={position}
          stickers={KLEIN_STICKERS}
          onPick={(id) => { setPosition(null); onToggle(id) }}
          onClose={() => setPosition(null)}
        />
      )}
    </>
  )
}
