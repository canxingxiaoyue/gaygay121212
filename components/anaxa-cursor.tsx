'use client'

/**
 * Con trỏ động Anaxa (Honkai: Star Rail) – dùng trực tiếp bộ GIF gốc 32x32
 * trong /public/cursors/anaxa (12 khung, 80ms/khung, không chỉnh sửa).
 *
 * Vì CSS `cursor: url(x.gif)` KHÔNG chạy hoạt ảnh GIF (trình duyệt chỉ lấy khung đầu),
 * ta vẽ GIF bằng một overlay `position: fixed; pointer-events: none` và ẩn con trỏ hệ thống
 * (class `anaxa-cursor-on` trên <html>). Overlay không nhận sự kiện nên không ảnh hưởng
 * click / chọn văn bản / cuộn / kéo thả.
 *
 * Fallback:
 *  - Thiết bị cảm ứng / không có chuột: không bật.
 *  - GIF mặc định không tải được: không ẩn con trỏ hệ thống (CSS dự phòng .cur / native vẫn chạy).
 *  - Trên thanh cuộn, iframe: overlay tự ẩn để con trỏ hệ thống hiện ra (không bao giờ có 2 con trỏ).
 */

import { useEffect, useSyncExternalStore } from 'react'

type State =
  | 'normal'
  | 'link'
  | 'text'
  | 'person'
  | 'help'
  | 'busy'
  | 'working'
  | 'unavailable'
  | 'precision'
  | 'move'
  | 'horizontal'
  | 'vertical'
  | 'diagonal1'
  | 'diagonal2'
  | 'handwriting'
  | 'pin'

type Spec = { hx: number; hy: number; core: boolean }

const BASE = '/cursors/anaxa/'
const SIZE = 32

/** Hotspot lấy từ các file .cur gốc của bộ theme (GIF không lưu hotspot). */
const SPECS: Record<State, Spec> = {
  normal: { hx: 0, hy: 0, core: true },
  link: { hx: 4, hy: 0, core: true },
  text: { hx: 4, hy: 9, core: true },
  person: { hx: 0, hy: 0, core: true },
  help: { hx: 0, hy: 0, core: true },
  busy: { hx: 0, hy: 0, core: true },
  working: { hx: 0, hy: 0, core: true },
  unavailable: { hx: 0, hy: 0, core: true },
  precision: { hx: 5, hy: 6, core: true },
  move: { hx: 15, hy: 15, core: false },
  horizontal: { hx: 15, hy: 15, core: false },
  vertical: { hx: 15, hy: 15, core: false },
  diagonal1: { hx: 15, hy: 15, core: false },
  diagonal2: { hx: 15, hy: 15, core: false },
  handwriting: { hx: 0, hy: 0, core: false },
  pin: { hx: 0, hy: 0, core: false },
}

/** Trạng thái được phóng to nhẹ khi hover. */
const HOVER_SCALE = new Set<State>(['link', 'person', 'help', 'pin'])

/** Giá trị `cursor` CSS / inline style -> trạng thái Anaxa. `null` = ẩn overlay. */
const KEYWORD: Record<string, State | null> = {
  default: 'normal',
  pointer: 'link',
  'zoom-in': 'link',
  'zoom-out': 'link',
  text: 'text',
  'vertical-text': 'text',
  'not-allowed': 'unavailable',
  'no-drop': 'unavailable',
  help: 'help',
  wait: 'busy',
  progress: 'working',
  crosshair: 'precision',
  move: 'move',
  grab: 'move',
  grabbing: 'move',
  'all-scroll': 'move',
  'col-resize': 'horizontal',
  'ew-resize': 'horizontal',
  'e-resize': 'horizontal',
  'w-resize': 'horizontal',
  'row-resize': 'vertical',
  'ns-resize': 'vertical',
  'n-resize': 'vertical',
  's-resize': 'vertical',
  'nwse-resize': 'diagonal1',
  'nw-resize': 'diagonal1',
  'se-resize': 'diagonal1',
  'nesw-resize': 'diagonal2',
  'ne-resize': 'diagonal2',
  'sw-resize': 'diagonal2',
  cell: 'handwriting',
  none: null,
}

/** Tailwind `cursor-*` (và các class tương tự trong dự án) -> trạng thái. */
const CLASS_MAP: Record<string, State | null> = {
  'cursor-default': 'normal',
  'cursor-pointer': 'link',
  'cursor-zoom-in': 'link',
  'cursor-zoom-out': 'link',
  'cursor-text': 'text',
  'cursor-not-allowed': 'unavailable',
  'cursor-no-drop': 'unavailable',
  'cursor-help': 'help',
  'cursor-wait': 'busy',
  'cursor-progress': 'working',
  'cursor-crosshair': 'precision',
  'cursor-move': 'move',
  'cursor-grab': 'move',
  'cursor-grabbing': 'move',
  'cursor-all-scroll': 'move',
  'cursor-col-resize': 'horizontal',
  'cursor-ew-resize': 'horizontal',
  'cursor-row-resize': 'vertical',
  'cursor-ns-resize': 'vertical',
  'cursor-nwse-resize': 'diagonal1',
  'cursor-nesw-resize': 'diagonal2',
  'cursor-cell': 'handwriting',
  'cursor-handwriting': 'handwriting',
  'cursor-pin': 'pin',
  'cursor-none': null,
  'col-resize': 'horizontal',
  'row-resize': 'vertical',
}

const DISABLED_SEL =
  ':disabled, [aria-disabled="true"], [data-disabled], .disabled'
const BUSY_SEL = '[aria-busy="true"], .is-loading, .loading, .in-progress, .working'
const PERSON_SEL =
  '[href^="/user"], [href^="/profile"], .user-avatar, .user-profile, [data-slot="avatar"], .cl-userButtonTrigger, .cl-avatarBox'
const HELP_SEL = 'abbr[title], [role="tooltip"], .help, [data-tooltip]'
const LINK_SEL = [
  'a[href]',
  'area[href]',
  'button',
  'summary',
  'select',
  'label[for]',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="option"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="combobox"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="slider"]',
  '[role="treeitem"]',
  '[data-radix-collection-item]',
].join(',')
const TEXT_INPUT_TYPES = new Set([
  '',
  'text',
  'search',
  'email',
  'password',
  'number',
  'tel',
  'url',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
])

type Resolved = State | 'hide'

function classifyNode(node: Element): Resolved | null {
  // 1. Bị vô hiệu hóa
  if (node.matches(DISABLED_SEL)) return 'unavailable'

  // 2. Đang tải / bận
  if (node.matches(BUSY_SEL)) return 'working'

  // 3. Phần nhúng: để trình duyệt tự xử lý
  const tag = node.tagName
  if (tag === 'IFRAME' || tag === 'EMBED' || tag === 'OBJECT') return 'hide'

  // 4. Inline style cursor
  const inline = (node as HTMLElement).style?.cursor
  if (inline) {
    const kw = inline.split(',').pop()!.trim().toLowerCase()
    if (kw in KEYWORD) return KEYWORD[kw] ?? 'hide'
  }

  // 5. Class cursor-* (khớp chính xác, bỏ qua biến thể như hover:/disabled:)
  const cl = node.classList
  for (let i = 0; i < cl.length; i++) {
    const t = cl[i]
    if (t in CLASS_MAP) {
      const s = CLASS_MAP[t]
      // cursor-pointer/cursor-default trên phần tử tương tác vẫn xử lý bên dưới
      if (s === 'normal' && node.matches(LINK_SEL)) break
      return s ?? 'hide'
    }
  }

  // 6. Khu vực người dùng / trợ giúp
  if (node.matches(PERSON_SEL)) return 'person'
  if (node.matches(HELP_SEL)) return 'help'

  // 7. Vùng nhập liệu
  if (tag === 'TEXTAREA') return 'text'
  if (tag === 'INPUT') {
    const type = ((node as HTMLInputElement).type || '').toLowerCase()
    return TEXT_INPUT_TYPES.has(type) ? 'text' : 'link'
  }
  const ce = (node as HTMLElement).isContentEditable
  if (ce && (node as HTMLElement).getAttribute('contenteditable') !== null) return 'text'

  // 8. Nút / liên kết (nút đang quay spinner => đang làm việc)
  if (node.matches(LINK_SEL)) {
    if ((tag === 'BUTTON' || node.getAttribute('role') === 'button') && node.querySelector('.animate-spin')) {
      return 'working'
    }
    return 'link'
  }

  // 9. Khác
  if (tag === 'CANVAS') return 'precision'
  if (node.getAttribute('draggable') === 'true') return 'move'

  return null
}

const range = typeof document !== 'undefined' ? document.createRange() : (null as unknown as Range)

/** Con trỏ có đang nằm trên một đoạn chữ thực sự (giống I-beam gốc của trình duyệt) không? */
function overSelectableText(el: Element, x: number, y: number): boolean {
  let hit = false
  const kids = el.childNodes
  for (let i = 0; i < kids.length && !hit; i++) {
    const n = kids[i]
    if (n.nodeType !== 3 || !n.nodeValue || !n.nodeValue.trim()) continue
    range.selectNodeContents(n)
    const rects = range.getClientRects()
    for (let j = 0; j < rects.length; j++) {
      const r = rects[j]
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        hit = true
        break
      }
    }
  }
  if (!hit) return false
  const cs = getComputedStyle(el)
  return (cs.userSelect || (cs as unknown as { webkitUserSelect?: string }).webkitUserSelect) !== 'none'
}

function overScrollbar(el: Element | null, x: number, y: number): boolean {
  const de = document.documentElement
  if (x >= de.clientWidth || y >= de.clientHeight) return true
  if (el && el !== de && el !== document.body) {
    const h = el as HTMLElement
    if (h.scrollHeight > h.clientHeight || h.scrollWidth > h.clientWidth) {
      const r = h.getBoundingClientRect()
      if (h.offsetWidth - h.clientWidth - h.clientLeft * 2 > 0 && x > r.left + h.clientLeft + h.clientWidth) return true
      if (h.offsetHeight - h.clientHeight - h.clientTop * 2 > 0 && y > r.top + h.clientTop + h.clientHeight) return true
    }
  }
  return false
}

// Nhớ kết quả của phần tử vừa rê qua: chuột di chuyển trong cùng phần tử thì không phải dò lại cả cây DOM
let cachedTarget: Element | null = null
let cachedState: Resolved | null = null

function resolveState(x: number, y: number): Resolved {
  const target = document.elementFromPoint(x, y)
  if (!target) return 'hide'
  if (overScrollbar(target, x, y)) return 'hide'

  if (target !== cachedTarget) {
    cachedTarget = target
    cachedState = null
    for (let n: Element | null = target; n && !cachedState; n = n.parentElement) {
      cachedState = classifyNode(n)
    }
  }
  if (cachedState) return cachedState
  if (overSelectableText(target, x, y)) return 'text'

  // Trạng thái bận toàn trang (đặt bởi setAnaxaCursorBusy hoặc khi trang đang tải)
  const root = document.documentElement
  const busy = root.dataset.anaxaBusy
  if (busy === 'busy' || busy === 'working') return busy
  if (document.readyState !== 'complete') return 'working'
  return 'normal'
}

function start(): () => void {
  const root = document.documentElement
  const dpr = () => window.devicePixelRatio || 1

  const wrap = document.createElement('div')
  wrap.id = 'anaxa-cursor'
  wrap.setAttribute('aria-hidden', 'true')
  const inner = document.createElement('div')
  inner.className = 'anaxa-cursor-inner'
  wrap.appendChild(inner)

  const imgs = {} as Record<State, HTMLImageElement>
  const ok = {} as Record<State, boolean>
  let alive = true
  let enabled = false

  const load = (s: State) => {
    const img = new Image(SIZE, SIZE)
    img.alt = ''
    img.decoding = 'async'
    img.draggable = false
    img.dataset.state = s
    img.onload = () => {
      ok[s] = true
      if (s === 'normal' && alive) {
        enabled = true
        if (pointerSeen) show()
      }
    }
    img.onerror = () => {
      ok[s] = false
    }
    img.src = `${BASE}${s}.gif`
    imgs[s] = img
    inner.appendChild(img)
  }

  const states = Object.keys(SPECS) as State[]
  states.filter((s) => SPECS[s].core).forEach(load)
  document.body.appendChild(wrap)

  // GIF phụ (resize, move, ...) tải sau khi trình duyệt rảnh để không chặn trang
  const hasIdle = 'requestIdleCallback' in window
  const loadRest = () => alive && states.filter((s) => !SPECS[s].core).forEach(load)
  const idleHandle: number = hasIdle ? window.requestIdleCallback(loadRest) : window.setTimeout(loadRest, 1500)

  let x = -100
  let y = -100
  let state: State = 'normal'
  let shown = false
  let pointerSeen = false
  let hover = false
  let pressed = false
  let raf = 0

  const place = () => {
    const { hx, hy } = SPECS[state]
    const k = dpr()
    const px = Math.round((x - hx) * k) / k
    const py = Math.round((y - hy) * k) / k
    wrap.style.transform = `translate3d(${px}px,${py}px,0)`
  }

  const applyState = (next: State) => {
    // GIF chưa sẵn sàng -> dùng trạng thái mặc định, không bao giờ để trống
    const s = ok[next] ? next : 'normal'
    if (s !== state) {
      imgs[state]?.classList.remove('is-active')
      state = s
      imgs[state].classList.add('is-active')
      inner.style.transformOrigin = `${SPECS[s].hx}px ${SPECS[s].hy}px`
      place()
    }
    const wantHover = HOVER_SCALE.has(s)
    if (wantHover !== hover) {
      hover = wantHover
      inner.classList.toggle('is-hover', hover)
    }
  }

  const show = () => {
    if (!enabled || shown) return
    shown = true
    imgs[state].classList.add('is-active')
    inner.style.transformOrigin = `${SPECS[state].hx}px ${SPECS[state].hy}px`
    place()
    root.classList.add('anaxa-cursor-on')
    wrap.classList.add('is-visible')
  }

  const hide = () => {
    if (!shown) return
    shown = false
    root.classList.remove('anaxa-cursor-on')
    wrap.classList.remove('is-visible')
  }

  const update = () => {
    raf = 0
    if (!alive || !pointerSeen) return
    const r = resolveState(x, y)
    // Trái tim cạnh con trỏ khi rê vào nút trong bảng lưu ý
    wrap.classList.toggle('has-heart', !!cachedTarget?.closest('.kn-board .kn-pill'))
    if (r === 'hide') {
      hide()
      return
    }
    show()
    applyState(r)
  }
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update)
  }
  // Nội dung / trạng thái có thể đã đổi: bỏ kết quả đã nhớ rồi kiểm tra lại
  const refresh = () => {
    cachedTarget = null
    schedule()
  }

  const onMove = (e: PointerEvent | MouseEvent) => {
    if ('pointerType' in e && e.pointerType === 'touch') {
      pointerSeen = false
      hide()
      return
    }
    x = e.clientX
    y = e.clientY
    pointerSeen = true
    if (shown) place() // cập nhật vị trí ngay trong sự kiện: độ trễ tối thiểu
    schedule()
  }
  const setPressed = (v: boolean) => {
    refresh()
    if (pressed === v) return
    pressed = v
    inner.classList.toggle('is-pressed', v)
  }
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    setPressed(true)
    // <select> gốc mở popup của hệ điều hành: nhường con trỏ hệ thống
    if ((e.target as Element | null)?.closest?.('select')) hide()
  }
  const onUp = () => setPressed(false)
  const onLeave = () => {
    pointerSeen = false
    hide()
    setPressed(false)
  }

  window.addEventListener('pointermove', onMove, { passive: true, capture: true })
  window.addEventListener('dragover', onMove, { passive: true, capture: true })
  window.addEventListener('pointerdown', onDown, { passive: true, capture: true })
  window.addEventListener('pointerup', onUp, { passive: true, capture: true })
  window.addEventListener('pointercancel', onUp, { passive: true, capture: true })
  window.addEventListener('dragend', onUp, { passive: true, capture: true })
  window.addEventListener('blur', onUp)
  window.addEventListener('scroll', schedule, { passive: true, capture: true })
  window.addEventListener('load', refresh)
  document.documentElement.addEventListener('mouseleave', onLeave)

  // Trạng thái bận toàn trang thay đổi khi chuột đứng yên
  const mo = new MutationObserver(refresh)
  mo.observe(root, { attributes: true, attributeFilter: ['data-anaxa-busy'] })
  // Nội dung dưới con trỏ đổi khi chuột đứng yên (đổi trang, mở popup...): kiểm tra thưa
  const poll = window.setInterval(() => {
    if (shown && !document.hidden) refresh()
  }, 400)

  return () => {
    alive = false
    if (raf) cancelAnimationFrame(raf)
    if (hasIdle) window.cancelIdleCallback(idleHandle)
    else clearTimeout(idleHandle)
    clearInterval(poll)
    mo.disconnect()
    window.removeEventListener('pointermove', onMove, true)
    window.removeEventListener('dragover', onMove, true)
    window.removeEventListener('pointerdown', onDown, true)
    window.removeEventListener('pointerup', onUp, true)
    window.removeEventListener('pointercancel', onUp, true)
    window.removeEventListener('dragend', onUp, true)
    window.removeEventListener('blur', onUp)
    window.removeEventListener('scroll', schedule, true)
    window.removeEventListener('load', refresh)
    document.documentElement.removeEventListener('mouseleave', onLeave)
    root.classList.remove('anaxa-cursor-on')
    wrap.remove()
  }
}

/** Chế độ tĩnh: con trỏ CSS không gắn thêm hình được, nên vẽ trái tim đi theo chuột. */
function startStaticHeart(): () => void {
  const heart = document.createElement('div')
  heart.id = 'anaxa-heart'
  heart.setAttribute('aria-hidden', 'true')
  document.body.appendChild(heart)

  const onMove = (e: PointerEvent) => {
    const over = e.pointerType !== 'touch' && !!(e.target as Element | null)?.closest?.('.kn-board .kn-pill')
    heart.classList.toggle('is-visible', over)
    if (over) {
      heart.style.left = `${e.clientX + 20}px`
      heart.style.top = `${e.clientY - 12}px`
    }
  }
  const hide = () => heart.classList.remove('is-visible')

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', hide, { passive: true, capture: true })
  document.documentElement.addEventListener('mouseleave', hide)
  return () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', hide, true)
    document.documentElement.removeEventListener('mouseleave', hide)
    heart.remove()
  }
}

/** Đặt trạng thái bận toàn trang: 'busy' (busy.gif) | 'working' (working.gif) | null để tắt. */
export function setAnaxaCursorBusy(mode: 'busy' | 'working' | null) {
  if (typeof document === 'undefined') return
  if (mode) document.documentElement.dataset.anaxaBusy = mode
  else delete document.documentElement.dataset.anaxaBusy
}

/* ------------------------------------------------------------------ */
/* Chế độ con trỏ: 'animated' (GIF động, mặc định) | 'static' (ảnh tĩnh) */
/* ------------------------------------------------------------------ */

export type AnaxaCursorMode = 'animated' | 'static'
const MODE_KEY = 'anaxa-cursor-mode'
const MODE_EVENT = 'anaxa-cursor-mode-change'

function readMode(): AnaxaCursorMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'static' ? 'static' : 'animated'
  } catch {
    return 'animated'
  }
}

export function setAnaxaCursorMode(mode: AnaxaCursorMode) {
  try {
    localStorage.setItem(MODE_KEY, mode)
  } catch {
    /* trình duyệt chặn storage: vẫn áp dụng cho phiên hiện tại */
  }
  document.documentElement.dataset.cursorMode = mode
  window.dispatchEvent(new Event(MODE_EVENT))
}

function subscribeMode(cb: () => void) {
  window.addEventListener(MODE_EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(MODE_EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

export function useAnaxaCursorMode(): AnaxaCursorMode {
  return useSyncExternalStore(subscribeMode, readMode, () => 'animated')
}

export function AnaxaCursor() {
  const mode = useAnaxaCursorMode()

  useEffect(() => {
    document.documentElement.dataset.cursorMode = mode
    if (mode !== 'animated') return startStaticHeart()
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    let stop: (() => void) | null = null
    const sync = () => {
      if (mq.matches && !stop) stop = start()
      else if (!mq.matches && stop) {
        stop()
        stop = null
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      stop?.()
    }
  }, [mode])

  return null
}
