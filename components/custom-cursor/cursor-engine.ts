import type { CursorSettings } from '@/lib/cursor-settings'

/**
 * Engine con trỏ động (thuần DOM, không đi qua React trong mỗi khung hình).
 *
 *  - Một vòng requestAnimationFrame duy nhất, tự dừng khi mọi thứ đã đứng yên.
 *  - Chỉ dùng transform / opacity để dời con trỏ (không gây layout).
 *  - Hạt, dấu chân, ngôi sao, trái tim và gợn sóng vẽ lên MỘT canvas bằng pool cố định
 *    nên không tạo / huỷ DOM element liên tục.
 *  - Mọi listener chỉ được gắn khi con trỏ động thực sự hoạt động (chuột thật, đã bật).
 */

export interface CursorElements {
  /** Lớp bao ngoài: giữ data-attribute / biến CSS trạng thái cho cả root và ring */
  layer: HTMLElement
  /** Gốc của con trỏ, được dịch chuyển theo chuột */
  root: HTMLElement
  /** Lớp nghiêng / phóng to theo vận tốc */
  tilt: HTMLElement
  /** Vòng sáng đi theo sau, mượt hơn một chút */
  ring: HTMLElement
  canvas: HTMLCanvasElement
}

export type CursorState = 'default' | 'button' | 'link' | 'card' | 'disabled' | 'text'

export interface CursorEngine {
  update(settings: CursorSettings): void
  destroy(): void
}

/* -------------------------------------------------------------------------- */
/*  Nhận diện phần tử dưới con trỏ                                            */
/* -------------------------------------------------------------------------- */

const NON_TEXT_INPUTS = new Set([
  'button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'file', 'image', 'color', 'hidden',
])

const INTERACTIVE_SELECTOR = [
  'a[href]',
  '[role="link"]',
  'button',
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="combobox"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="slider"]',
  'summary',
  'select',
  'label',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="range"]',
  'input[type="file"]',
  '.cursor-pointer',
  '[data-radix-collection-item]',
].join(',')

const LINK_SELECTOR = 'a[href], [role="link"]'
const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"], [data-disabled]'

function isTextField(el: Element | null): boolean {
  if (!el) return false
  const field = el.closest('input, textarea, [contenteditable]')
  if (!field) return false
  if (field instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(field.type)
  if (field instanceof HTMLTextAreaElement) return true
  const ce = field.getAttribute('contenteditable')
  return ce === '' || ce === 'true' || ce === 'plaintext-only'
}

/** Thẻ truyện / bìa sách: liên kết tới /truyen/... có chứa ảnh, hoặc có data-cursor="card" */
function isStoryCard(a: Element): boolean {
  if (a.hasAttribute('data-cursor-card')) return true
  if (!(a instanceof HTMLAnchorElement)) return false
  if (a.origin !== window.location.origin) return false
  return a.pathname.startsWith('/truyen/') && a.querySelector('img') !== null
}

export function resolveCursorState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return 'default'
  if (target.closest(DISABLED_SELECTOR)) return 'disabled'
  if (isTextField(target)) return 'text'
  const hit = target.closest(INTERACTIVE_SELECTOR)
  if (!hit) return 'default'
  if (hit.matches(LINK_SELECTOR) && !hit.matches('[role="button"]')) {
    return isStoryCard(hit) ? 'card' : 'link'
  }
  return 'button'
}

/* -------------------------------------------------------------------------- */
/*  Hình vẽ cho canvas (cùng hình với icon SVG)                               */
/* -------------------------------------------------------------------------- */

interface Shapes {
  paw: Path2D
  star: Path2D
  heart: Path2D
}

let shapesCache: Shapes | null = null

function getShapes(): Shapes {
  if (shapesCache) return shapesCache
  // Bàn chân: viewBox 32x32, tâm (16,16)
  const paw = new Path2D(
    'M16 15.2c-3.9 0-7.4 3.6-7.4 7.1 0 2.4 1.7 3.9 3.7 3.9 1.5 0 2.4-.7 3.7-.7s2.2.7 3.7.7c2 0 3.7-1.5 3.7-3.9 0-3.5-3.5-7.1-7.4-7.1z',
  )
  const toes: [number, number, number, number, number][] = [
    [6.9, 13.4, 2.6, 3.3, -22],
    [12, 8.3, 2.8, 3.6, -8],
    [20, 8.3, 2.8, 3.6, 8],
    [25.1, 13.4, 2.6, 3.3, 22],
  ]
  for (const [cx, cy, rx, ry, deg] of toes) {
    const toe = new Path2D()
    toe.ellipse(cx, cy, rx, ry, (deg * Math.PI) / 180, 0, Math.PI * 2)
    paw.addPath(toe)
  }
  // Ngôi sao: viewBox 32x32
  const star = new Path2D(
    'M16 5.5L18.82 12.62L26.46 13.1L20.56 17.98L22.47 25.4L16 21.3L9.53 25.4L11.44 17.98L5.54 13.1L13.18 12.62Z',
  )
  // Trái tim: viewBox 24x24, tâm (12,12)
  const heart = new Path2D(
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  )
  shapesCache = { paw, star, heart }
  return shapesCache
}

/* -------------------------------------------------------------------------- */
/*  Pool hạt                                                                   */
/* -------------------------------------------------------------------------- */

const Kind = { Dot: 0, Print: 1, Star: 2, Heart: 3, Ring: 4 } as const
type Kind = (typeof Kind)[keyof typeof Kind]

interface Particle {
  active: boolean
  kind: Kind
  x: number
  y: number
  vx: number // px / ms
  vy: number
  age: number // ms, âm = đang chờ (delay)
  life: number
  size: number
  rot: number
  color: string
  alpha: number
  seed: number
}

const POOL_SIZE = 96
const DOT_COLORS = ['#7dd3fc', '#38bdf8', '#a5b4fc', '#c4b5fd', '#bae6fd', '#ffffff']
const HEART_COLORS = ['#7dd3fc', '#a5b4fc', '#c4b5fd', '#e0f2fe']
const RING_COLOR = '56,189,248'
const EDGE = 'rgba(14,116,144,0.35)'

function clamp(n: number, lo: number, hi: number) {
  return n < lo ? lo : n > hi ? hi : n
}

function pick<T>(arr: T[]): T {
  return arr[(Math.random() * arr.length) | 0]
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function easeOutBack(t: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

/* -------------------------------------------------------------------------- */
/*  Engine                                                                     */
/* -------------------------------------------------------------------------- */

export function createCursorEngine(els: CursorElements, initial: CursorSettings): CursorEngine {
  const { layer, root, tilt, ring, canvas } = els
  const html = document.documentElement
  const ctx = canvas.getContext('2d')
  const finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)')
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)')

  let settings = initial
  let listening = false
  let raf = 0
  let lastT = 0
  let dpr = 1
  let cssW = 0
  let cssH = 0

  // Vị trí / chuyển động
  let hasPos = false
  let tx = 0
  let ty = 0
  let prevX = 0
  let prevY = 0
  let ringX = 0
  let ringY = 0
  let rot = 0
  let scale = 1
  let speed = 0
  let visible = false
  let down = false
  let state: CursorState = 'default'
  let lastTarget: EventTarget | null = null

  // Phát hạt
  let trailAcc = 0
  let printAcc = 0
  let printSide = 1
  let trailCount = 0
  let lastCardEmit = 0
  let lastEmitX = 0
  let lastEmitY = 0

  const pool: Particle[] = Array.from({ length: POOL_SIZE }, () => ({
    active: false, kind: Kind.Dot, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1,
    size: 1, rot: 0, color: '#fff', alpha: 1, seed: 0,
  }))
  let alive = 0

  const isFine = () => finePointerMQ.matches
  const reduced = () => reducedMQ.matches
  const fxOn = () => settings.particles && !reduced()
  const mul = () => clamp(settings.intensity / 100, 0.1, 1)
  const sizeK = () => clamp(settings.size / 32, 0.7, 1.6)

  /* ---------- áp dụng cài đặt lên DOM ---------- */

  function applyAttributes() {
    layer.dataset.style = settings.style
    layer.dataset.reduced = reduced() ? '1' : '0'
    layer.dataset.fx = fxOn() ? '1' : '0'
    layer.style.setProperty('--cc-size', `${settings.size}px`)
    layer.style.setProperty('--cc-i', String(mul()))
    syncIcon()
  }

  function syncIcon() {
    layer.dataset.state = state
    // Hover liên kết / thẻ truyện luôn hiện bàn chân mèo, các trạng thái khác giữ kiểu người dùng chọn
    layer.dataset.icon = state === 'link' || state === 'card' ? 'paw' : settings.style
  }

  function setVisible(v: boolean) {
    if (visible === v) return
    visible = v
    layer.dataset.visible = v ? '1' : '0'
  }

  function setState(next: CursorState) {
    if (next === state) return
    const prev = state
    state = next
    syncIcon()
    // Text field: dùng con trỏ I-beam gốc, ẩn con trỏ tuỳ chỉnh để không bị hai con trỏ
    layer.classList.toggle('is-text', next === 'text')
    if (next === 'card' && prev !== 'card' && fxOn() && hasPos) burstCard()
  }

  /* ---------- canvas ---------- */

  function resizeCanvas(w: number, h: number) {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    cssW = w
    cssH = h
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
  }

  const ro =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver((entries) => {
          const r = entries[0]?.contentRect
          if (r) resizeCanvas(r.width, r.height)
        })
      : null
  ro?.observe(canvas)
  resizeCanvas(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight)

  function clearCanvas() {
    ctx?.setTransform(1, 0, 0, 1, 0, 0)
    ctx?.clearRect(0, 0, canvas.width, canvas.height)
  }

  /* ---------- phát hạt ---------- */

  function spawn(kind: Kind, x: number, y: number, p: Partial<Particle> & { life: number; size: number }) {
    for (let i = 0; i < POOL_SIZE; i++) {
      const q = pool[i]
      if (q.active) continue
      q.active = true
      q.kind = kind
      q.x = x
      q.y = y
      q.vx = p.vx ?? 0
      q.vy = p.vy ?? 0
      q.age = p.age ?? 0
      q.life = p.life
      q.size = p.size
      q.rot = p.rot ?? 0
      q.color = p.color ?? '#7dd3fc'
      q.alpha = p.alpha ?? 1
      q.seed = Math.random() * Math.PI * 2
      alive++
      return
    }
  }

  function emitDot(x: number, y: number) {
    const k = sizeK()
    const useStar = settings.style === 'star' && trailCount % 3 === 0
    const a = Math.random() * Math.PI * 2
    const v = 0.008 + Math.random() * 0.02
    spawn(useStar ? Kind.Star : Kind.Dot, x, y, {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 0.006,
      life: 520 + Math.random() * 280,
      size: (useStar ? 8 + Math.random() * 4 : 2.2 + Math.random() * 2.6) * k,
      rot: Math.random() * Math.PI,
      color: pick(DOT_COLORS),
      alpha: 0.95,
    })
    trailCount++
  }

  function emitPrint(x: number, y: number, dx: number, dy: number) {
    const len = Math.hypot(dx, dy) || 1
    // Dấu chân nằm lệch trái / phải so với hướng đi, đầu chân hướng theo chiều di chuyển
    const nx = -dy / len
    const ny = dx / len
    const off = 7 * sizeK() * printSide
    printSide = -printSide
    spawn(Kind.Print, x + nx * off, y + ny * off, {
      life: 900,
      size: 15 * sizeK(),
      rot: Math.atan2(dy, dx) + Math.PI / 2,
      color: '#7dd3fc',
      alpha: 0.75,
    })
  }

  function burstCard() {
    for (let i = 0; i < 3; i++) emitFloater(tx, ty, i * 70)
    lastCardEmit = performance.now()
  }

  function emitFloater(x: number, y: number, delay = 0) {
    const k = sizeK()
    const heart = Math.random() < 0.6
    spawn(heart ? Kind.Heart : Kind.Star, x + (Math.random() - 0.5) * 26 * k, y - 6 * k - Math.random() * 8, {
      vx: (Math.random() - 0.5) * 0.02,
      vy: -(0.035 + Math.random() * 0.025),
      life: 950 + Math.random() * 350,
      size: (heart ? 14 : 13) * k * (0.8 + Math.random() * 0.4),
      rot: (Math.random() - 0.5) * 0.5,
      color: pick(HEART_COLORS),
      alpha: 0.95,
      age: -delay,
    })
  }

  function emitRipple(x: number, y: number) {
    const k = sizeK()
    spawn(Kind.Ring, x, y, { life: 620, size: 46 * k, alpha: 0.7 })
    spawn(Kind.Ring, x, y, { life: 760, size: 70 * k, alpha: 0.4, age: -110 })
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.random()
      spawn(Kind.Dot, x, y, {
        vx: Math.cos(a) * 0.07,
        vy: Math.sin(a) * 0.07,
        life: 420,
        size: 2.4 * k,
        color: pick(DOT_COLORS),
        alpha: 0.9,
      })
    }
  }

  /* ---------- vẽ hạt ---------- */

  function drawParticle(c: CanvasRenderingContext2D, p: Particle, m: number) {
    const t = clamp(p.age / p.life, 0, 1)
    const shapes = getShapes()
    switch (p.kind) {
      case Kind.Dot: {
        const a = p.alpha * m * Math.pow(1 - t, 1.2)
        const r = p.size * (1 - t * 0.6)
        c.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr)
        c.globalAlpha = a * 0.3
        c.fillStyle = p.color
        c.beginPath()
        c.arc(0, 0, r * 2.1, 0, Math.PI * 2)
        c.fill()
        c.globalAlpha = a
        c.beginPath()
        c.arc(0, 0, r, 0, Math.PI * 2)
        c.fill()
        c.lineWidth = 0.8
        c.strokeStyle = EDGE
        c.stroke()
        break
      }
      case Kind.Print: {
        const fadeIn = Math.min(1, p.age / 90)
        const a = p.alpha * m * fadeIn * Math.pow(1 - t, 1.4)
        const s = p.size / 32
        c.setTransform(
          Math.cos(p.rot) * s * dpr, Math.sin(p.rot) * s * dpr,
          -Math.sin(p.rot) * s * dpr, Math.cos(p.rot) * s * dpr,
          p.x * dpr, p.y * dpr,
        )
        c.translate(-16, -16)
        c.globalAlpha = a
        c.fillStyle = p.color
        c.fill(shapes.paw)
        c.lineWidth = 1.6
        c.strokeStyle = EDGE
        c.stroke(shapes.paw)
        break
      }
      case Kind.Star:
      case Kind.Heart: {
        const isHeart = p.kind === Kind.Heart
        const box = isHeart ? 24 : 32
        const pop = easeOutBack(clamp(p.age / 240, 0, 1))
        const a = p.alpha * m * (t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45)
        const sway = Math.sin(p.age * 0.006 + p.seed) * 0.35
        const s = (p.size / box) * pop * (1 - t * 0.25)
        const r = p.rot + sway
        c.setTransform(
          Math.cos(r) * s * dpr, Math.sin(r) * s * dpr,
          -Math.sin(r) * s * dpr, Math.cos(r) * s * dpr,
          p.x * dpr, p.y * dpr,
        )
        c.translate(-box / 2, -box / 2)
        c.globalAlpha = a
        c.fillStyle = p.color
        const path = isHeart ? shapes.heart : shapes.star
        c.fill(path)
        c.lineWidth = isHeart ? 1.5 : 1.8
        c.strokeStyle = p.color === '#e0f2fe' ? 'rgba(56,189,248,0.7)' : '#ffffff'
        c.lineJoin = 'round'
        c.stroke(path)
        break
      }
      case Kind.Ring: {
        const e = easeOutCubic(t)
        const r = 6 + (p.size - 6) * e
        const a = p.alpha * m * (1 - t)
        c.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr)
        c.globalAlpha = a * 0.22
        c.fillStyle = `rgb(${RING_COLOR})`
        c.beginPath()
        c.arc(0, 0, r, 0, Math.PI * 2)
        c.fill()
        c.globalAlpha = a
        c.lineWidth = 1 + 2 * (1 - t)
        c.strokeStyle = `rgb(${RING_COLOR})`
        c.stroke()
        break
      }
    }
  }

  /* ---------- vòng lặp ---------- */

  function ensureLoop() {
    if (!raf && listening) {
      lastT = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  function frame(now: number) {
    raf = 0
    const dt = clamp(now - lastT, 1, 48)
    lastT = now
    const k60 = dt / 16.667
    const smooth = (k: number) => 1 - Math.pow(1 - k, k60)

    // Vị trí con trỏ chính: bám sát chuột, không trễ
    root.style.transform = `translate3d(${tx}px,${ty}px,0)`

    const dx = tx - prevX
    const dy = ty - prevY
    const frameDist = Math.hypot(dx, dy)
    prevX = tx
    prevY = ty

    // Nghiêng và phóng to nhẹ theo vận tốc
    if (reduced()) {
      rot = 0
      scale = 1
      speed = 0
    } else {
      const v = frameDist / k60
      speed += (v - speed) * smooth(0.25)
      const rotTarget = clamp((dx / k60) * 0.9, -16, 16)
      const scaleTarget = 1 + Math.min(speed / 120, 0.2)
      rot += (rotTarget - rot) * smooth(0.2)
      scale += (scaleTarget - scale) * smooth(0.18)
    }
    tilt.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`

    // Vòng sáng theo sau (lerp)
    const rk = reduced() ? 1 : smooth(0.2)
    ringX += (tx - ringX) * rk
    ringY += (ty - ringY) * rk
    ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`

    // Vệt hạt khi di chuyển
    if (fxOn() && visible && state !== 'text' && frameDist > 0.5) {
      const m = mul()
      const step = 34 - 16 * m
      trailAcc += frameDist
      let n = 0
      while (trailAcc >= step && n < 3) {
        trailAcc -= step
        n++
        const f = clamp(1 - trailAcc / frameDist, 0, 1)
        emitDot(lastEmitX + (tx - lastEmitX) * f, lastEmitY + (ty - lastEmitY) * f)
      }
      if (trailAcc > step) trailAcc = step

      if (settings.style === 'paw' || settings.style === 'cat') {
        printAcc += frameDist
        if (printAcc >= 150 - 40 * m) {
          printAcc = 0
          emitPrint(tx, ty, dx, dy)
        }
      }

      // Trái tim / ngôi sao khi lướt qua thẻ truyện
      if (state === 'card' && now - lastCardEmit > 190 / (0.5 + m)) {
        lastCardEmit = now
        emitFloater(tx, ty)
      }
    }
    lastEmitX = tx
    lastEmitY = ty

    // Cập nhật + vẽ hạt
    if (ctx) {
      if (alive > 0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const m = mul()
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i]
          if (!p.active) continue
          p.age += dt
          if (p.age >= p.life) {
            p.active = false
            alive--
            continue
          }
          if (p.age < 0) continue
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (p.kind === Kind.Dot) {
            p.vx *= 1 - 0.002 * dt
            p.vy *= 1 - 0.002 * dt
          }
          drawParticle(ctx, p, m)
        }
        ctx.globalAlpha = 1
      } else if (canvas.dataset.dirty === '1') {
        clearCanvas()
      }
      canvas.dataset.dirty = alive > 0 ? '1' : '0'
    }

    const moving =
      Math.abs(rot) > 0.05 ||
      Math.abs(scale - 1) > 0.003 ||
      Math.abs(tx - ringX) > 0.2 ||
      Math.abs(ty - ringY) > 0.2 ||
      speed > 0.05 ||
      frameDist > 0
    if (alive > 0 || moving) raf = requestAnimationFrame(frame)
  }

  /* ---------- sự kiện ---------- */

  function setNative(on: boolean) {
    html.classList.toggle('cc-on', on)
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    tx = e.clientX
    ty = e.clientY
    // Trỏ lên thanh cuộn của trang: ẩn để không hiện hai con trỏ
    if (tx >= html.clientWidth || ty >= html.clientHeight) {
      setVisible(false)
      return
    }
    if (!hasPos) {
      hasPos = true
      prevX = ringX = lastEmitX = tx
      prevY = ringY = lastEmitY = ty
      root.style.transform = `translate3d(${tx}px,${ty}px,0)`
      ring.style.transform = `translate3d(${tx}px,${ty}px,0)`
    }
    if (!visible) {
      // Vừa vào lại cửa sổ: dịch vòng sáng ngay tới vị trí chuột, tránh vệt trượt
      ringX = lastEmitX = prevX = tx
      ringY = lastEmitY = prevY = ty
      setVisible(true)
    }
    setNative(true)
    if (e.target !== lastTarget) {
      lastTarget = e.target
      setState(resolveCursorState(e.target))
    }
    ensureLoop()
  }

  function onDown(e: PointerEvent) {
    if (e.pointerType === 'touch') {
      setVisible(false)
      return
    }
    if (e.button !== 0) return
    down = true
    layer.classList.add('is-down')
    if (fxOn() && state !== 'text') {
      emitRipple(e.clientX, e.clientY)
      ensureLoop()
    }
  }

  function release() {
    if (!down) return
    down = false
    layer.classList.remove('is-down')
  }

  function onLeave() {
    setVisible(false)
    release()
    lastTarget = null
  }

  function onMouseOut(e: MouseEvent) {
    if (!e.relatedTarget) onLeave()
  }

  // Kéo thả gốc của trình duyệt: để trình duyệt tự vẽ con trỏ kéo thả
  function onDragStart() {
    setVisible(false)
    release()
  }

  function onVisibility() {
    if (document.hidden) onLeave()
  }

  function onContentChange() {
    // Phần tử dưới chuột có thể đổi mà chuột không di chuyển (mở modal, route mới): làm mới ở lần di chuyển kế tiếp
    lastTarget = null
  }

  function listen() {
    if (listening) return
    listening = true
    window.addEventListener('pointermove', onMove, { passive: true, capture: true })
    window.addEventListener('pointerdown', onDown, { passive: true, capture: true })
    window.addEventListener('pointerup', release, { passive: true, capture: true })
    window.addEventListener('pointercancel', release, { passive: true, capture: true })
    window.addEventListener('dragstart', onDragStart, { passive: true, capture: true })
    window.addEventListener('dragend', release, { passive: true, capture: true })
    window.addEventListener('blur', onLeave)
    html.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseout', onMouseOut)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('popstate', onContentChange)
    window.addEventListener('scroll', onContentChange, { passive: true, capture: true })
  }

  function unlisten() {
    if (!listening) return
    listening = false
    window.removeEventListener('pointermove', onMove, { capture: true })
    window.removeEventListener('pointerdown', onDown, { capture: true })
    window.removeEventListener('pointerup', release, { capture: true })
    window.removeEventListener('pointercancel', release, { capture: true })
    window.removeEventListener('dragstart', onDragStart, { capture: true })
    window.removeEventListener('dragend', release, { capture: true })
    window.removeEventListener('blur', onLeave)
    html.removeEventListener('mouseleave', onLeave)
    document.removeEventListener('mouseout', onMouseOut)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('popstate', onContentChange)
    window.removeEventListener('scroll', onContentChange, { capture: true })
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  /* ---------- bật / tắt theo cài đặt và thiết bị ---------- */

  function shouldRun() {
    return settings.enabled && isFine()
  }

  function sync() {
    applyAttributes()
    if (shouldRun()) {
      listen()
      if (!fxOn()) {
        // Tắt hiệu ứng: xoá sạch hạt đang bay
        for (const p of pool) p.active = false
        alive = 0
        clearCanvas()
      }
      // Cài đặt vừa đổi: tính lại trạng thái dưới con trỏ và vẽ lại icon
      lastTarget = null
      if (hasPos) ensureLoop()
    } else {
      unlisten()
      setNative(false)
      setVisible(false)
      release()
      hasPos = false
      for (const p of pool) p.active = false
      alive = 0
      clearCanvas()
      lastTarget = null
      setState('default')
    }
  }

  const onMQ = () => sync()
  finePointerMQ.addEventListener('change', onMQ)
  reducedMQ.addEventListener('change', onMQ)
  sync()

  return {
    update(next) {
      settings = next
      sync()
    },
    destroy() {
      unlisten()
      finePointerMQ.removeEventListener('change', onMQ)
      reducedMQ.removeEventListener('change', onMQ)
      ro?.disconnect()
      setNative(false)
      setVisible(false)
      clearCanvas()
    },
  }
}
