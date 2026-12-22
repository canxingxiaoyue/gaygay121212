/**
 * Nền đêm trăng cho Dark Theme (ẩn ở Light Theme bằng CSS).
 * Ảnh SVG nằm trong public/galaxy, style trong app/globals.css.
 */
export function GalaxyBackground() {
  return (
    <div className="galaxy-bg" aria-hidden="true">
      <div className="gx-decor" />
      <div className="gx-moon" />
      <div className="gx-stars-a" />
      <div className="gx-stars-b" />
      <div className="gx-clouds" />
      <div className="gx-land" />
      <div className="gx-veil" />
    </div>
  )
}
