'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { Story } from '@/lib/stories'
import { StoryCard } from '@/components/story-card'

/* ------------------------------------------------------------------ */
/*  Nơ mini (giữ nguyên) – dùng ở hai đầu thanh tiến trình              */
/* ------------------------------------------------------------------ */
function MiniBow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      {/* hai dải ruy băng */}
      <path d="M15 17 L9.5 28 L13 26.4 L15.2 29.4 L16.6 18 Z" fill="currentColor" opacity="0.72" />
      <path d="M17 17 L22.5 28 L19 26.4 L16.8 29.4 L15.4 18 Z" fill="currentColor" opacity="0.72" />
      {/* cánh trái */}
      <path
        d="M16 14.5 C12.5 9.2 6.8 6.6 3.4 8.6 C0.8 10.2 1.2 15.6 3.6 18.4 C6.4 21.6 12.2 18.6 16 15.5 Z"
        fill="currentColor"
      />
      {/* cánh phải */}
      <path
        d="M16 14.5 C19.5 9.2 25.2 6.6 28.6 8.6 C31.2 10.2 30.8 15.6 28.4 18.4 C25.6 21.6 19.8 18.6 16 15.5 Z"
        fill="currentColor"
      />
      {/* nếp gấp trên cánh */}
      <path d="M14 14.8 C10.8 11.6 7.6 11 5.4 11.6" stroke="#fff" strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M18 14.8 C21.2 11.6 24.4 11 26.6 11.6" stroke="#fff" strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
      {/* nút thắt */}
      <rect x="12.6" y="12.4" width="6.8" height="6.2" rx="3.1" fill="currentColor" />
      <rect x="12.6" y="12.4" width="6.8" height="6.2" rx="3.1" stroke="#fff" strokeOpacity="0.8" strokeWidth="1" />
      <circle cx="14.6" cy="14.4" r="0.9" fill="#fff" opacity="0.85" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Nơ satin Oversized Coquette (nằm ngang, đuôi ruy băng chảy ra ngoài  */
/*  bên TRÁI). Bản bên phải chỉ lật SVG này, không lật cả button.        */
/* ------------------------------------------------------------------ */
function SatinBow({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const wing = `${uid}-wing`
  const tail = `${uid}-tail`
  const knot = `${uid}-knot`
  const fold = `${uid}-fold`
  const edge = '#3f9fd6'

  return (
    <svg
      viewBox="0 0 96 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={wing} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#eefaff" />
          <stop offset="0.45" stopColor="#b3e1f7" />
          <stop offset="1" stopColor="#6cc2ec" />
        </linearGradient>
        <linearGradient id={tail} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4eafb" />
          <stop offset="1" stopColor="#5fb9e8" />
        </linearGradient>
        <linearGradient id={knot} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6f1fc" />
          <stop offset="1" stopColor="#58b2e4" />
        </linearGradient>
        <linearGradient id={fold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd0f0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#4aa8dc" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* đuôi ruy băng ngắn (phía sau) */}
      <path
        d="M47 30 C45 40 38 49 29 55.5 L34.1 55.3 L35.4 60.3 C44 50 52 42 52 31 Z"
        fill={`url(#${tail})`}
        stroke={edge}
        strokeOpacity="0.35"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* đuôi ruy băng dài, mềm, chảy ra ngoài */}
      <path
        d="M44 29 C36 40 24 50 9 55 L14.2 56.6 L13.8 62 C30 60 45 46 53 32 Z"
        fill={`url(#${tail})`}
        stroke={edge}
        strokeOpacity="0.35"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path d="M45 33 C37 43 26 51 14 55.5" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />

      {/* cánh trái */}
      <path
        d="M43 22 C36 8 18 2 8 9 C-1 16 2 36 12 40 C22 44 36 32 43 27 Z"
        fill={`url(#${wing})`}
        stroke={edge}
        strokeOpacity="0.4"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* cánh phải */}
      <path
        d="M53 22 C60 8 78 2 88 9 C97 16 94 36 84 40 C74 44 60 32 53 27 Z"
        fill={`url(#${wing})`}
        stroke={edge}
        strokeOpacity="0.4"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* bóng gấp bên trong cánh (độ phồng của satin) */}
      <path d="M42 24 C34 15 22 12 14 17 C8 22 10 31 17 33 C26 35 36 30 42 26 Z" fill={`url(#${fold})`} />
      <path d="M54 24 C62 15 74 12 82 17 C88 22 86 31 79 33 C70 35 60 30 54 26 Z" fill={`url(#${fold})`} />

      {/* highlight trắng xanh trên cánh */}
      <path d="M15 12 C21 7 30 7 37 13" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M81 12 C75 7 66 7 59 13" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 22 C7 27 8 31 11 34" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M88 22 C89 27 88 31 85 34" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />

      {/* nút thắt ở giữa */}
      <rect x="41" y="16.5" width="14" height="17" rx="6.5" fill={`url(#${knot})`} stroke={edge} strokeOpacity="0.45" strokeWidth="0.9" />
      <path d="M44.5 19.5 C44 24 44 27 44.8 30.5" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M52 20 C52.4 24 52.2 27 51.6 30" stroke="#3f9fd6" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

function Sparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className}>
      <path d="M6 0 L7.3 4.7 L12 6 L7.3 7.3 L6 12 L4.7 7.3 L0 6 L4.7 4.7 Z" fill="currentColor" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Nút điều hướng hình nơ                                             */
/* ------------------------------------------------------------------ */
function BowButton({
  direction,
  disabled,
  onStep,
  onHoldStart,
  onHoldEnd,
}: {
  direction: 'prev' | 'next'
  disabled: boolean
  onStep: () => void
  onHoldStart: () => void
  onHoldEnd: () => void
}) {
  const isPrev = direction === 'prev'
  return (
    <button
      type="button"
      aria-label={isPrev ? 'Xem các truyện phía trước' : 'Xem các truyện tiếp theo'}
      aria-disabled={disabled}
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        onHoldStart()
      }}
      onPointerUp={onHoldEnd}
      onPointerLeave={onHoldEnd}
      onPointerCancel={onHoldEnd}
      // Giữ lâu trên điện thoại không bật menu của trình duyệt
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        // Bàn phím (Enter/Space) có detail = 0; chuột/chạm đã xử lý ở pointerdown
        if (e.detail === 0) onStep()
      }}
      className={[
        'rb-bow-btn group absolute top-[34%] z-30 flex h-10 w-14 -translate-y-1/2 touch-manipulation select-none items-center justify-center rounded-3xl sm:h-14 sm:w-[76px]',
        isPrev ? '-left-3 sm:-left-6' : '-right-3 sm:-right-6',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] focus-visible:ring-offset-2',
        'transition-opacity duration-200 motion-reduce:transition-none',
        disabled ? 'pointer-events-none opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      {/* Chỉ lật SVG của nơ (nơ phải = gương của nơ trái), không lật button */}
      <span className="rb-bow-art flex h-full w-full items-center justify-center">
        <SatinBow className={`h-full w-full ${isPrev ? '' : '-scale-x-100'}`} />
      </span>
    </button>
  )
}

/* ------------------------------------------------------------------ */
/*  Carousel chính                                                      */
/* ------------------------------------------------------------------ */
export function RibbonCarousel({ stories }: { stories: Story[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const [thumb, setThumb] = useState({ size: 100, offset: 0 }) // % của track
  const [dragging, setDragging] = useState(false)

  const dragState = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScroll: 0,
    pointerId: -1,
  })
  const suppressClick = useRef(false)
  const holdTimers = useRef<{ delay?: number; repeat?: number }>({})
  const holdDir = useRef<1 | -1 | 0>(0)

  const prefersReduced = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---- cập nhật trạng thái đầu/cuối + tiến trình ---- */
  const update = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const hasOverflow = max > 2
    setOverflowing(hasOverflow)
    setCanPrev(el.scrollLeft > 2)
    setCanNext(el.scrollLeft < max - 2)
    const size = hasOverflow ? Math.max(18, (el.clientWidth / el.scrollWidth) * 100) : 100
    const ratio = hasOverflow ? el.scrollLeft / max : 0
    setThumb({ size, offset: ratio * (100 - size) })
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(onScroll)
    ro.observe(el)
    Array.from(el.children).forEach((c) => ro.observe(c))
    update()
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
      ro.disconnect()
    }
  }, [update, stories.length])

  /* ---- cuộn bằng nút: 1 card (mobile) hoặc 2 card (>= sm) ---- */
  const getStep = () => {
    const el = scrollerRef.current
    if (!el || !el.firstElementChild) return 0
    const card = el.firstElementChild as HTMLElement
    const gap = parseFloat(getComputedStyle(el).columnGap || '16') || 16
    const perStep = window.innerWidth >= 640 ? 2 : 1
    return (card.offsetWidth + gap) * perStep
  }

  const scrollStep = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollBy({ left: dir * getStep(), behavior: prefersReduced() ? 'auto' : 'smooth' })
  }

  const stopHold = () => {
    window.clearTimeout(holdTimers.current.delay)
    window.clearInterval(holdTimers.current.repeat)
    holdTimers.current = {}
    holdDir.current = 0
  }

  const startHold = (dir: 1 | -1) => {
    stopHold()
    holdDir.current = dir
    scrollStep(dir)
    holdTimers.current.delay = window.setTimeout(() => {
      holdTimers.current.repeat = window.setInterval(() => scrollStep(dir), 420)
    }, 450)
  }

  useEffect(() => stopHold, [])

  // Dừng cuộn liên tục khi chạm đầu/cuối
  useEffect(() => {
    if ((holdDir.current === -1 && !canPrev) || (holdDir.current === 1 && !canNext)) stopHold()
  }, [canPrev, canNext])

  /* ---- kéo bằng chuột (cảm ứng/trackpad dùng cuộn gốc) ---- */
  const snapToNearest = () => {
    const el = scrollerRef.current
    if (!el || !el.firstElementChild) return
    const card = el.firstElementChild as HTMLElement
    const gap = parseFloat(getComputedStyle(el).columnGap || '16') || 16
    const unit = card.offsetWidth + gap
    const target = Math.round(el.scrollLeft / unit) * unit
    el.scrollTo({ left: target, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = scrollerRef.current
    if (!el) return
    dragState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      pointerId: e.pointerId,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragState.current
    const el = scrollerRef.current
    if (!s.active || !el) return
    const dx = e.clientX - s.startX
    if (!s.moved && Math.abs(dx) > 6) {
      s.moved = true
      setDragging(true)
      try {
        el.setPointerCapture(s.pointerId)
      } catch {}
    }
    if (s.moved) el.scrollLeft = s.startScroll - dx
  }

  const endDrag = () => {
    const s = dragState.current
    if (!s.active) return
    s.active = false
    if (s.moved) {
      suppressClick.current = true // chặn click nhầm vào card sau khi kéo
      window.setTimeout(() => (suppressClick.current = false), 0)
      setDragging(false)
      requestAnimationFrame(snapToNearest)
    }
  }

  /* ---- thanh tiến trình ribbon: kéo hoặc bấm để cuộn ---- */
  const scrollToRatio = (ratio: number, smooth = false) => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    el.scrollTo({
      left: Math.min(1, Math.max(0, ratio)) * max,
      behavior: smooth && !prefersReduced() ? 'smooth' : 'auto',
    })
  }

  const ratioFromPointer = (clientX: number) => {
    const track = trackRef.current
    if (!track) return 0
    const rect = track.getBoundingClientRect()
    const thumbPx = (thumb.size / 100) * rect.width
    const usable = rect.width - thumbPx
    if (usable <= 0) return 0
    return (clientX - rect.left - thumbPx / 2) / usable
  }

  const trackDrag = useRef(false)
  const onTrackDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    trackDrag.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    scrollToRatio(ratioFromPointer(e.clientX))
  }
  const onTrackMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (trackDrag.current) scrollToRatio(ratioFromPointer(e.clientX))
  }
  const onTrackUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackDrag.current) return
    trackDrag.current = false
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    snapToNearest()
  }
  const onTrackKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      scrollStep(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      scrollStep(1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      scrollToRatio(0, true)
    } else if (e.key === 'End') {
      e.preventDefault()
      scrollToRatio(1, true)
    }
  }

  return (
    <div className="relative">
      {/* Nút nơ trái / phải */}
      {overflowing && (
        <>
          <BowButton
            direction="prev"
            disabled={!canPrev}
            onStep={() => scrollStep(-1)}
            onHoldStart={() => startHold(-1)}
            onHoldEnd={stopHold}
          />
          <BowButton
            direction="next"
            disabled={!canNext}
            onStep={() => scrollStep(1)}
            onHoldStart={() => startHold(1)}
            onHoldEnd={stopHold}
          />
        </>
      )}

      {/* Dải card ngang */}
      <div
        ref={scrollerRef}
        role="region"
        aria-label="Danh sách truyện mới cập nhật"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        className={[
          'rb-scroller flex gap-4 overflow-x-auto overscroll-x-contain',
          // chừa chỗ cho hover nâng card + bóng đổ, không bị cắt
          '-mx-1 -mt-2 -mb-4 px-1 pt-2 pb-6 scroll-px-1',
          dragging ? 'cursor-grabbing snap-none' : 'snap-x snap-mandatory sm:cursor-grab',
        ].join(' ')}
      >
        {stories.map((story) => (
          <div
            key={story.slug}
            className={[
              'snap-start min-w-0 shrink-0 basis-[calc(50%-0.5rem)] sm:basis-[calc((100%-2rem)/3)]',
              dragging ? 'pointer-events-none' : '',
            ].join(' ')}
          >
            <StoryCard story={story} />
          </div>
        ))}
      </div>

      {/* Thanh tiến trình dạng ribbon */}
      {overflowing && (
        <div className="mt-3 flex items-center justify-center gap-2.5 select-none">
          <MiniBow className="size-4 text-[#7cc6ea] dark:text-[#83CFFF]/80" />
          <Sparkle className="rb-twinkle size-2 text-[#9bd8f3] dark:text-[#83CFFF]/70" />

          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Thanh trượt danh sách truyện"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(thumb.size >= 100 ? 0 : (thumb.offset / (100 - thumb.size)) * 100)}
            onPointerDown={onTrackDown}
            onPointerMove={onTrackMove}
            onPointerUp={onTrackUp}
            onPointerCancel={onTrackUp}
            onKeyDown={onTrackKey}
            className="relative h-2 w-full max-w-[220px] cursor-pointer touch-none rounded-full bg-[#d6eef8] shadow-[inset_0_1px_2px_rgba(56,169,220,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] focus-visible:ring-offset-2 dark:bg-[#1D2D55]"
          >
            <div
              className="absolute inset-y-0 rounded-full bg-gradient-to-r from-[#9bdcf7] to-[#4fb8ea] shadow-[0_1px_4px_rgba(56,169,220,0.45)] transition-[left,width] duration-150 ease-out motion-reduce:transition-none"
              style={{ width: `${thumb.size}%`, left: `${thumb.offset}%` }}
            >
              <span className="absolute inset-x-2 top-[1.5px] h-[2px] rounded-full bg-white/60" />
            </div>
          </div>

          <Sparkle className="rb-twinkle rb-twinkle--late size-2 text-[#9bd8f3] dark:text-[#83CFFF]/70" />
          <MiniBow className="size-4 -scale-x-100 text-[#7cc6ea] dark:text-[#83CFFF]/80" />
        </div>
      )}
    </div>
  )
}
