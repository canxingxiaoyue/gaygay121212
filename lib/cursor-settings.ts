'use client'

import { useSyncExternalStore } from 'react'

/**
 * Cài đặt con trỏ động. Lưu bằng localStorage, đồng bộ giữa các tab,
 * dùng useSyncExternalStore nên không gây lệch hydration (server luôn dùng giá trị mặc định).
 */

export type CursorStyle = 'paw' | 'cat' | 'star' | 'glow'

export interface CursorSettings {
  enabled: boolean
  style: CursorStyle
  /** Kích thước icon con trỏ, px */
  size: number
  /** Bật/tắt hạt, vệt sáng, gợn sóng, trái tim */
  particles: boolean
  /** Độ đậm nhạt của hiệu ứng, 10 – 100 */
  intensity: number
}

export const CURSOR_STYLES: CursorStyle[] = ['paw', 'cat', 'star', 'glow']
export const CURSOR_SIZE_MIN = 20
export const CURSOR_SIZE_MAX = 56
export const CURSOR_INTENSITY_MIN = 10
export const CURSOR_INTENSITY_MAX = 100

export const DEFAULT_CURSOR_SETTINGS: CursorSettings = {
  enabled: true,
  style: 'paw',
  size: 32,
  particles: true,
  intensity: 70,
}

const STORAGE_KEY = 'fengyu:cursor-settings:v1'

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

/** Làm sạch dữ liệu đọc từ localStorage để dữ liệu hỏng không làm vỡ giao diện */
function sanitize(raw: unknown): CursorSettings {
  const d = DEFAULT_CURSOR_SETTINGS
  if (!raw || typeof raw !== 'object') return d
  const r = raw as Partial<Record<keyof CursorSettings, unknown>>
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : d.enabled,
    style: CURSOR_STYLES.includes(r.style as CursorStyle) ? (r.style as CursorStyle) : d.style,
    size:
      typeof r.size === 'number' && Number.isFinite(r.size)
        ? Math.round(clamp(r.size, CURSOR_SIZE_MIN, CURSOR_SIZE_MAX))
        : d.size,
    particles: typeof r.particles === 'boolean' ? r.particles : d.particles,
    intensity:
      typeof r.intensity === 'number' && Number.isFinite(r.intensity)
        ? Math.round(clamp(r.intensity, CURSOR_INTENSITY_MIN, CURSOR_INTENSITY_MAX))
        : d.intensity,
  }
}

let current: CursorSettings = DEFAULT_CURSOR_SETTINGS
let loaded = false
const listeners = new Set<() => void>()

function readStorage(): CursorSettings {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY)
    return text ? sanitize(JSON.parse(text)) : DEFAULT_CURSOR_SETTINGS
  } catch {
    return DEFAULT_CURSOR_SETTINGS
  }
}

function emit() {
  listeners.forEach((l) => l())
}

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  current = readStorage()
  // Đồng bộ giữa các tab
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return
    current = readStorage()
    emit()
  })
}

export function getCursorSettings(): CursorSettings {
  load()
  return current
}

export function updateCursorSettings(patch: Partial<CursorSettings>) {
  load()
  current = sanitize({ ...current, ...patch })
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    /* Chế độ riêng tư / hết dung lượng: vẫn dùng được trong phiên hiện tại */
  }
  emit()
}

export function resetCursorSettings() {
  updateCursorSettings(DEFAULT_CURSOR_SETTINGS)
}

function subscribe(cb: () => void) {
  load()
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function useCursorSettings(): CursorSettings {
  return useSyncExternalStore(subscribe, getCursorSettings, () => DEFAULT_CURSOR_SETTINGS)
}
