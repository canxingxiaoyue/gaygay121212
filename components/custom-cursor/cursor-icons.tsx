import type { CursorStyle } from '@/lib/cursor-settings'

/**
 * Bộ icon con trỏ (SVG, viewBox 32x32, tâm icon = điểm click).
 * Dùng chung cho con trỏ thật và phần xem trước trong bảng cài đặt.
 * id gradient có tiền tố `uid` để nhiều bản sao trên một trang không đè nhau.
 */

const STROKE = '#ffffff'

export function PawIcon({ uid = 'p' }: { uid?: string }) {
  const g = `${uid}-paw`
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <g fill={`url(#${g})`} stroke={STROKE} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M16 15.2c-3.9 0-7.4 3.6-7.4 7.1 0 2.4 1.7 3.9 3.7 3.9 1.5 0 2.4-.7 3.7-.7s2.2.7 3.7.7c2 0 3.7-1.5 3.7-3.9 0-3.5-3.5-7.1-7.4-7.1z" />
        <ellipse cx="6.9" cy="13.4" rx="2.6" ry="3.3" transform="rotate(-22 6.9 13.4)" />
        <ellipse cx="12" cy="8.3" rx="2.8" ry="3.6" transform="rotate(-8 12 8.3)" />
        <ellipse cx="20" cy="8.3" rx="2.8" ry="3.6" transform="rotate(8 20 8.3)" />
        <ellipse cx="25.1" cy="13.4" rx="2.6" ry="3.3" transform="rotate(22 25.1 13.4)" />
      </g>
      <g fill="#ffffff" opacity=".6">
        <ellipse cx="13.6" cy="19" rx="2" ry="1.1" transform="rotate(-25 13.6 19)" />
        <ellipse cx="11.4" cy="6.7" rx=".9" ry="1.3" />
        <ellipse cx="19.4" cy="6.7" rx=".9" ry="1.3" />
      </g>
    </svg>
  )
}

export function CatIcon({ uid = 'p' }: { uid?: string }) {
  const g = `${uid}-cat`
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" />
          <stop offset="1" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      <g fill={`url(#${g})`} stroke={STROKE} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M5.4 15.2 4.9 4.6 13.2 8.6z" />
        <path d="M26.6 15.2 27.1 4.6 18.8 8.6z" />
        <path d="M5 16.4c0-5.6 4.9-8.8 11-8.8s11 3.2 11 8.8c0 5.7-4.6 9.6-11 9.6S5 22.1 5 16.4z" />
      </g>
      <path d="M7.4 11.6 7.2 7.6l3.4 1.7z" fill="#c4b5fd" />
      <path d="M24.6 11.6 24.8 7.6l-3.4 1.7z" fill="#c4b5fd" />
      <ellipse cx="9" cy="19.6" rx="2.2" ry="1.4" fill="#c4b5fd" opacity=".7" />
      <ellipse cx="23" cy="19.6" rx="2.2" ry="1.4" fill="#c4b5fd" opacity=".7" />
      <circle cx="11.6" cy="16.2" r="1.7" fill="#0c4a6e" />
      <circle cx="20.4" cy="16.2" r="1.7" fill="#0c4a6e" />
      <circle cx="12.2" cy="15.6" r=".55" fill="#fff" />
      <circle cx="21" cy="15.6" r=".55" fill="#fff" />
      <path d="M14.9 18.7h2.2l-1.1 1.2z" fill="#e0e7ff" stroke="#0c4a6e" strokeWidth=".5" strokeLinejoin="round" />
      <path d="M13.6 20.7q1.2 1.2 2.4 0 1.2 1.2 2.4 0" fill="none" stroke="#0c4a6e" strokeWidth=".8" strokeLinecap="round" />
      <g stroke="#ffffff" strokeWidth=".9" strokeLinecap="round" opacity=".85">
        <path d="M3 18.6l4.2.5M3.3 21.6l4-1" />
        <path d="M29 18.6l-4.2.5M28.7 21.6l-4-1" />
      </g>
    </svg>
  )
}

export function StarIcon({ uid = 'p' }: { uid?: string }) {
  const g = `${uid}-star`
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e0e7ff" />
          <stop offset=".55" stopColor="#a5b4fc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <polygon
        points="16,5.5 18.82,12.62 26.46,13.1 20.56,17.98 22.47,25.4 16,21.3 9.53,25.4 11.44,17.98 5.54,13.1 13.18,12.62"
        fill={`url(#${g})`}
        stroke={STROKE}
        strokeWidth="2.4"
        strokeLinejoin="round"
        paintOrder="stroke"
      />
      <ellipse cx="14.2" cy="12.6" rx="1.3" ry=".8" fill="#fff" opacity=".8" transform="rotate(-30 14.2 12.6)" />
    </svg>
  )
}

export function GlowIcon({ uid = 'p' }: { uid?: string }) {
  const halo = `${uid}-halo`
  const core = `${uid}-core`
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        <radialGradient id={halo}>
          <stop offset="0" stopColor="#7dd3fc" stopOpacity=".75" />
          <stop offset=".55" stopColor="#a5b4fc" stopOpacity=".3" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={core} cx=".38" cy=".34" r=".8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#bae6fd" />
          <stop offset="1" stopColor="#38bdf8" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill={`url(#${halo})`} />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#7dd3fc" strokeWidth="1" opacity=".7" />
      <circle cx="16" cy="16" r="5.2" fill={`url(#${core})`} stroke={STROKE} strokeWidth="1.4" />
    </svg>
  )
}

export function CursorIcon({ style, uid }: { style: CursorStyle; uid?: string }) {
  switch (style) {
    case 'cat':
      return <CatIcon uid={uid} />
    case 'star':
      return <StarIcon uid={uid} />
    case 'glow':
      return <GlowIcon uid={uid} />
    default:
      return <PawIcon uid={uid} />
  }
}

export const CURSOR_STYLE_LABELS: Record<CursorStyle, string> = {
  paw: 'Bàn chân mèo',
  cat: 'Mèo xanh',
  star: 'Ngôi sao',
  glow: 'Vòng phát sáng',
}
