'use client'

import { useEffect, useRef } from 'react'
import { useCursorSettings } from '@/lib/cursor-settings'
import { CatIcon, GlowIcon, PawIcon, StarIcon } from './cursor-icons'
import { createCursorEngine, type CursorEngine } from './cursor-engine'

/**
 * Lớp con trỏ động toàn site. Chỉ render một khung DOM cố định;
 * mọi chuyển động do cursor-engine điều khiển trực tiếp (không re-render React mỗi khung hình).
 * Khi tắt, hoặc trên thiết bị cảm ứng, engine tự gỡ listener và site dùng lại con trỏ Honkai cũ.
 */
export function CustomCursor() {
  const settings = useCursorSettings()
  const layerRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<CursorEngine | null>(null)
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  useEffect(() => {
    const layer = layerRef.current
    const root = rootRef.current
    const tilt = tiltRef.current
    const ring = ringRef.current
    const canvas = canvasRef.current
    if (!layer || !root || !tilt || !ring || !canvas) return
    const engine = createCursorEngine({ layer, root, tilt, ring, canvas }, settingsRef.current)
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.update(settings)
  }, [settings])

  return (
    <div ref={layerRef} className="cc-layer" data-visible="0" aria-hidden="true">
      <canvas ref={canvasRef} className="cc-canvas" />
      <div ref={ringRef} className="cc-ring" />
      <div ref={rootRef} className="cc-root">
        <div ref={tiltRef} className="cc-tilt">
          <div className="cc-state">
            <div className="cc-press">
              <span className="cc-glow" />
              <span className="cc-ic cc-ic-paw">
                <PawIcon uid="cc" />
              </span>
              <span className="cc-ic cc-ic-cat">
                <CatIcon uid="cc" />
              </span>
              <span className="cc-ic cc-ic-star">
                <StarIcon uid="cc" />
              </span>
              <span className="cc-ic cc-ic-glow">
                <GlowIcon uid="cc" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
