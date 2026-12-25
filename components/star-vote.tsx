'use client'

import { useState } from 'react'
import { setVote } from '@/app/actions/votes'
import { cn } from '@/lib/utils'

// Sao 5 cánh bo góc mềm (nét viền dày + stroke-linejoin round)
const STAR_PATH = 'M24 5 L29.5 16.5 L42 18.2 L33 27 L35.3 39.5 L24 33.5 L12.7 39.5 L15 27 L6 18.2 L18.5 16.5 Z'

function StarIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
    </svg>
  )
}

// Hạt bắn ra: [góc (độ), quãng bay (px), kích thước (px), loại]
const PARTICLES = [
  [0, 22, 5, 'dot'], [45, 20, 7, 'spark'], [90, 23, 3, 'dot'], [135, 19, 6, 'spark'],
  [180, 22, 5, 'dot'], [225, 21, 7, 'spark'], [270, 20, 3, 'dot'], [315, 23, 6, 'spark'],
] as const

function StarBurst() {
  return (
    <span aria-hidden className="star-burst">
      <span className="star-ring" />
      {PARTICLES.map(([angle, distance, size, kind]) => (
        <span
          key={angle}
          className={`star-particle star-particle-${kind}`}
          style={{ '--a': `${angle + 20}deg`, '--d': `${distance}px`, '--s': `${size}px` } as React.CSSProperties}
        />
      ))}
    </span>
  )
}

export function VoteButton({
  storySlug,
  chapterNumber,
  initial,
  activeClassName = 'text-primary',
}: {
  storySlug: string
  chapterNumber: number // 0 = cả truyện
  initial: { votes: number; voted: boolean }
  activeClassName?: string // màu nhấn theo theme khi đã vote
}) {
  const [state, setState] = useState(initial)
  const [burst, setBurst] = useState(0) // đổi key để chạy lại hiệu ứng
  const [pending, setPending] = useState(false)

  async function handleClick() {
    if (pending) return
    const before = state
    const voted = !before.voted
    // Đổi ngay trên màn hình, lỗi thì trả về như cũ
    setState({ voted, votes: Math.max(0, before.votes + (voted ? 1 : -1)) })
    setBurst((n) => n + 1)
    setPending(true)
    try {
      const res = await setVote(storySlug, chapterNumber, voted)
      if (res.success) setState({ votes: res.votes, voted: res.voted })
      else {
        setState(before)
        alert(res.error)
      }
    } catch {
      setState(before)
      alert('Chưa gửi được bình chọn, bạn thử lại nhé!')
    }
    setPending(false)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={state.voted}
      aria-label={`${state.voted ? 'Bỏ bình chọn' : 'Bình chọn'}, hiện có ${state.votes} phiếu`}
      className={cn('inline-flex cursor-pointer touch-manipulation select-none items-center gap-1 -m-2 p-2', state.voted && activeClassName)}
    >
      <span className="relative inline-flex">
        <span key={burst} className={cn('inline-flex', burst > 0 && state.voted && 'animate-star-bounce')}>
          <StarIcon />
        </span>
        {burst > 0 && state.voted && <StarBurst key={`b${burst}`} />}
      </span>
      <span>{state.votes.toLocaleString('vi-VN')}</span>
    </button>
  )
}
