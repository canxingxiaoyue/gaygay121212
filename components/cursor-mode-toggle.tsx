'use client'

import { MousePointer2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { setAnaxaCursorMode, useAnaxaCursorMode } from '@/components/anaxa-cursor'

/** Nút chuyển con trỏ Anaxa Động <-> Tĩnh. Chỉ hiện trên thiết bị có chuột. */
export function CursorModeToggle() {
  const mode = useAnaxaCursorMode()
  const animated = mode === 'animated'
  const label = animated ? 'Con trỏ: Động (bấm để chuyển sang Tĩnh)' : 'Con trỏ: Tĩnh (bấm để chuyển sang Động)'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setAnaxaCursorMode(animated ? 'static' : 'animated')}
      className="hidden size-9 rounded-full transition-colors hover:bg-stone-100 dark:hover:bg-[#222F50] [@media(hover:hover)_and_(pointer:fine)]:inline-flex"
      title={label}
      aria-label={label}
      aria-pressed={animated}
    >
      <MousePointer2
        className={`h-[1.1rem] w-[1.1rem] ${animated ? 'text-teal-500' : 'text-stone-500 dark:text-[#8FA0C0]'}`}
      />
      <span className="sr-only">{label}</span>
    </Button>
  )
}
