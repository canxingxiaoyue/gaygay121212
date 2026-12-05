'use client'

import { useEffect, useState } from 'react'
import { PawPrint, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import {
  CURSOR_INTENSITY_MAX,
  CURSOR_INTENSITY_MIN,
  CURSOR_SIZE_MAX,
  CURSOR_SIZE_MIN,
  CURSOR_STYLES,
  resetCursorSettings,
  updateCursorSettings,
  useCursorSettings,
} from '@/lib/cursor-settings'
import { CURSOR_STYLE_LABELS, CursorIcon } from './cursor-icons'

/** Chỉ hiện trên thiết bị có chuột thật (trên cảm ứng con trỏ động tự tắt nên không cần cài đặt) */
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])
  return matches
}

const SWITCH_CLASS = 'data-[state=checked]:bg-sky-500 dark:data-[state=checked]:bg-[#75C9EF]'
const SLIDER_CLASS =
  '[&_[data-slot=slider-range]]:bg-sky-400 [&_[data-slot=slider-thumb]]:border-sky-400 [&_[data-slot=slider-track]]:bg-sky-100 dark:[&_[data-slot=slider-track]]:bg-[#1E2C50]'

export function CursorSettingsButton() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const s = useCursorSettings()

  if (!fine) return null

  const off = !s.enabled
  const fxDisabled = off || reduced || !s.particles

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full transition-colors hover:bg-sky-50 dark:hover:bg-[#1E2C50]/60"
          title="Cài đặt con trỏ"
          aria-label="Cài đặt con trỏ động"
        >
          <PawPrint className="size-[1.2rem] text-sky-500 dark:text-[#75C9EF]" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[320px] rounded-[22px] border-[#cbebf0] bg-white p-5 font-sans text-[#0c4a6e] shadow-lg dark:border-[#8F9EDC]/10 dark:bg-[#151F3B] dark:text-[#D6EEF8]"
      >
        <div className="flex items-center justify-between border-b border-[#e0f2fe] pb-3 dark:border-[#8F9EDC]/10">
          <span className="flex items-center gap-1.5 text-sm font-bold">
            <PawPrint className="size-4 text-sky-500 dark:text-[#75C9EF]" />
            Con trỏ động
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetCursorSettings}
            className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold text-[#0369a1] hover:bg-sky-50 dark:text-[#75C9EF] dark:hover:bg-[#1E2C50]/60"
          >
            <RotateCcw className="size-3" />
            Mặc định
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <label className="flex items-center justify-between gap-3 text-[13px] font-semibold">
            Bật con trỏ động
            <Switch
              checked={s.enabled}
              onCheckedChange={(v) => updateCursorSettings({ enabled: v })}
              className={SWITCH_CLASS}
              aria-label="Bật hoặc tắt con trỏ động"
            />
          </label>

          <fieldset className={cn('flex flex-col gap-2 transition-opacity', off && 'pointer-events-none opacity-45')}>
            <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-sky-700/70 dark:text-[#A4DDF3]/60">
              Kiểu con trỏ
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {CURSOR_STYLES.map((style) => {
                const active = s.style === style
                return (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={active}
                    disabled={off}
                    onClick={() => updateCursorSettings({ style })}
                    className={cn(
                      'flex items-center gap-2 rounded-2xl border px-2.5 py-2 text-left text-[12px] font-semibold transition-all',
                      active
                        ? 'border-sky-400 bg-sky-50 text-[#0369a1] shadow-xs dark:border-[#75C9EF]/70 dark:bg-[#1E2C50]/70 dark:text-[#A4DDF3]'
                        : 'border-[#cbebf0] bg-white text-[#475569] hover:border-sky-300 hover:bg-sky-50/60 dark:border-[#8F9EDC]/10 dark:bg-transparent dark:text-[#D6EEF8]/80 dark:hover:bg-[#1E2C50]/40',
                    )}
                  >
                    <span className="block size-7 shrink-0">
                      <CursorIcon style={style} uid={`pv-${style}`} />
                    </span>
                    {CURSOR_STYLE_LABELS[style]}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className={cn('flex flex-col gap-2.5 transition-opacity', off && 'pointer-events-none opacity-45')}>
            <div className="flex items-center justify-between text-[13px] font-semibold">
              <span>Kích thước</span>
              <span className="text-xs tabular-nums text-sky-600 dark:text-[#75C9EF]">{s.size}px</span>
            </div>
            <Slider
              min={CURSOR_SIZE_MIN}
              max={CURSOR_SIZE_MAX}
              step={2}
              value={[s.size]}
              disabled={off}
              onValueChange={([v]) => updateCursorSettings({ size: v })}
              className={SLIDER_CLASS}
              aria-label="Kích thước con trỏ"
            />
          </div>

          <label
            className={cn(
              'flex items-center justify-between gap-3 text-[13px] font-semibold transition-opacity',
              (off || reduced) && 'pointer-events-none opacity-45',
            )}
          >
            <span>
              Hiệu ứng hạt
              <span className="block text-[11px] font-medium text-slate-500 dark:text-[#A4DDF3]/60">
                Vệt sáng, gợn sóng, trái tim
              </span>
            </span>
            <Switch
              checked={s.particles}
              disabled={off || reduced}
              onCheckedChange={(v) => updateCursorSettings({ particles: v })}
              className={SWITCH_CLASS}
              aria-label="Bật hoặc tắt hiệu ứng hạt"
            />
          </label>

          <div className={cn('flex flex-col gap-2.5 transition-opacity', fxDisabled && 'pointer-events-none opacity-45')}>
            <div className="flex items-center justify-between text-[13px] font-semibold">
              <span>Độ đậm nhạt hiệu ứng</span>
              <span className="text-xs tabular-nums text-sky-600 dark:text-[#75C9EF]">{s.intensity}%</span>
            </div>
            <Slider
              min={CURSOR_INTENSITY_MIN}
              max={CURSOR_INTENSITY_MAX}
              step={5}
              value={[s.intensity]}
              disabled={fxDisabled}
              onValueChange={([v]) => updateCursorSettings({ intensity: v })}
              className={SLIDER_CLASS}
              aria-label="Độ đậm nhạt hiệu ứng"
            />
          </div>

          {reduced && (
            <p className="rounded-xl bg-sky-50 px-3 py-2 text-[11px] font-medium leading-relaxed text-[#0369a1] dark:bg-[#1E2C50]/50 dark:text-[#A4DDF3]">
              Hệ điều hành của bạn đang bật “giảm chuyển động” nên các hiệu ứng hạt và chuyển động được tắt.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
