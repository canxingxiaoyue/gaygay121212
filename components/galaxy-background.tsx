/**
 * Nền Galaxy cho Dark Theme (ẩn hoàn toàn ở Light Theme bằng CSS).
 * Chỉ vài thẻ div cố định; toàn bộ sao / bụi / mây là ảnh SVG + CSS gradient trong app/globals.css.
 */
export function GalaxyBackground() {
  return (
    <div className="galaxy-bg" aria-hidden="true">
      <div className="gx-nebula" />
      <div className="gx-clouds" />
      <div className="gx-stars-far" />
      <div className="gx-stars-a" />
      <div className="gx-stars-b" />
      <div className="gx-shoot gx-shoot-1" />
      <div className="gx-shoot gx-shoot-2" />
    </div>
  )
}
