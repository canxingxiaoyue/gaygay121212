// Icon bình luận pixel: khung thoại có trái tim, đổi màu theo nền sáng/tối
export function PixelCommentIcon({ dark, className }: { dark: boolean; className?: string }) {
  const c = dark
    ? { line: '#8FC8F5', bubble: '#1D2D55', heart: '#5E8FD6', shine: '#E5EEFF' }
    : { line: '#3A6EA5', bubble: '#FFFFFF', heart: '#B5D9F5', shine: '#FFFFFF' }

  return (
    <svg viewBox="0 0 17 12" width="34" height="24" className={className} shapeRendering="crispEdges" role="img" aria-label="Bình luận">
      <path fill={c.bubble} d="M2 1h13v1h1v5h-1v1H9v1H8v1H7v1H6V8H2V7H1V2h1z" />
      <path fill={c.line} d="M2 0h13v1H2zM1 1h1v1H1zM15 1h1v1h-1zM0 2h1v5H0zM16 2h1v5h-1zM1 7h1v1H1zM15 7h1v1h-1zM2 8h4v1H2zM9 8h6v1H9zM5 9h1v3H5zM8 9h1v1H8zM7 10h1v1H7zM6 11h1v1H6z" />
      <path fill={c.heart} d="M5 2h2v1h1v1h1V3h1V2h2v1h1v2h-1v1h-1v1H7V6H6V5H5V4H4V3h1z" />
      <path fill={c.shine} d="M5 3h1v1H5z" />
    </svg>
  )
}
