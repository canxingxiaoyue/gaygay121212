'use client'

import { SlidersHorizontal, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { THEME_MAPPING, FONT_MAPPING } from './reader-constants'
import { cn } from '@/lib/utils'

interface ReaderToolbarProps {
  settingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  isSpeaking: boolean
  handleTTS: () => void
  readerTheme: string
  setReaderTheme: (theme: string) => void
  fontSize: number
  setFontSize: (size: number | ((prev: number) => number)) => void
  fontFamily: string
  setFontFamily: (family: string) => void
  lineHeight: string
  setLineHeight: (height: string) => void
  containerWidth: string
  setContainerWidth: (width: string) => void
}

export function ReaderToolbar({
  settingsOpen,
  setSettingsOpen,
  readerTheme,
  setReaderTheme,
  fontSize,
  setFontSize,
  fontFamily,
  setFontFamily,
  lineHeight,
  setLineHeight,
  containerWidth,
  setContainerWidth,
}: ReaderToolbarProps) {
  const isLam = readerTheme === 'lam'

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3 font-cute-quicksand">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Comfortaa:wght@600;700&family=Quicksand:wght@500;600;700&display=swap');
        .font-cute-quicksand {
          font-family: 'Quicksand', var(--font-han), 'Zhi Mang Xing', sans-serif !important;
        }
        .font-cute-comfortaa {
          font-family: 'Comfortaa', var(--font-han), 'Zhi Mang Xing', sans-serif !important;
        }
      `}} />

      {/* 🌟 LỚP 3: SIDEBAR BÊN PHẢI (#E5EFF8 KHI CHỌN MÈO LAM) */}
      {settingsOpen && (
        <div className={cn(
          "relative w-[290px] sm:w-[320px] p-5.5 rounded-[22px] border shadow-md flex flex-col gap-4 animate-in slide-in-from-bottom-2 fade-in duration-200 overflow-hidden",
          THEME_MAPPING[readerTheme]?.sidebar || THEME_MAPPING[readerTheme]?.container
        )}>
          {/* Tiêu đề góc đọc của mèo */}
          <div className={cn(
            "flex items-center gap-1.5 pb-2.5 border-b",
            isLam ? "border-[#C5D8E9]" : "border-stone-200/40 dark:border-[#2A3757]/40"
          )}>
            <span className={cn(
              "text-sm font-bold font-cute-comfortaa flex items-center gap-1.5",
              isLam ? "text-[#304B65]" : "text-stone-800 dark:text-[#D0DAF0]"
            )}>
              🌙 Góc đọc của mèo
            </span>
          </div>

          {/* Lựa chọn theme (Nút không chọn dùng xanh trắng sáng #F2F7FC, xóa sạch màu kem) */}
          <div className="grid grid-cols-3 gap-1.5">
            {Object.entries(THEME_MAPPING).map(([key, value], index, all) => {
              const active = readerTheme === key
              const spanFullRow = index === all.length - 1 && all.length % 3 === 1
              return (
                <Button
                  key={key}
                  variant="outline"
                  size="sm"
                  onClick={() => setReaderTheme(key)}
                  className={cn(
                    "h-9 rounded-full text-[9px] sm:text-[10px] border !px-1 select-none flex items-center justify-center font-bold tracking-tighter relative transition-all duration-200 group active:scale-95 shadow-sm w-full",
                    spanFullRow && "col-span-3",
                    active 
                      ? cn(value.activeItem, value.accentBorder, "border-2 scale-[1.02] shadow-[0_2px_8px_rgba(0,0,0,0.03)]") 
                      : isLam
                        ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#34495E] hover:bg-[#DCEAF6] hover:border-[#669ACB] hover:text-[#304B65]"
                        : "border-stone-250/50 hover:border-stone-400/50 bg-stone-50/10 text-stone-600 dark:border-[#2A3757] dark:hover:bg-[#222F50] dark:text-[#AAB8D2] dark:hover:text-[#E8EFFB]"
                  )}
                >
                  <span className="z-10 whitespace-nowrap text-[9px] sm:text-[9.5px] tracking-tighter">
                    {value.name}
                  </span>
                  <span className="absolute top-1 right-1 text-[7px] opacity-0 group-hover:opacity-40 transition-opacity pointer-events-none">✦</span>
                </Button>
              )
            })}
          </div>

          {/* DIVIDER CHÒM SAO */}
          <div className={cn(
            "flex items-center justify-center text-[9px] select-none pointer-events-none py-0.5",
            isLam ? "text-[#669ACB] opacity-50" : "opacity-[0.15] text-stone-400 dark:text-[#8292B1]"
          )}>
            ⋆ ────── ☾ ────── ⋆
          </div>

          {/* Tiêu đề tùy chỉnh chữ */}
          <div className="flex items-center gap-1.5 pb-1">
            <span className={cn(
              "text-xs font-bold font-cute-comfortaa flex items-center gap-1.5",
              isLam ? "text-[#304B65]" : "text-stone-800 dark:text-[#D0DAF0]"
            )}>
              📖 Tùy chỉnh chữ
            </span>
          </div>

          {/* Các nút căn chỉnh tinh tế */}
          <div className="space-y-3 font-cute-quicksand">
            {/* Cỡ chữ */}
            <div className={cn(
              "flex items-center justify-between text-xs",
              isLam ? "text-[#6D8298]" : "text-stone-500 dark:text-[#8FA0C0]"
            )}>
              <span className="font-semibold tracking-wider">Cỡ chữ:</span>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setFontSize(prev => Math.max(12, prev - 1))}
                  className={cn(
                    "size-8 rounded-full flex items-center justify-center transition-colors relative group active:scale-95",
                    isLam
                      ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#304B65] hover:bg-[#669ACB] hover:text-white hover:border-[#669ACB]"
                      : "hover:text-amber-800 dark:hover:text-[#C5A0C7] border-stone-250/60 dark:border-[#2A3757]"
                  )}
                >
                  <Minus className="size-2.5 shrink-0" />
                  <span className="absolute -top-4 text-[7px] opacity-0 group-hover:opacity-60 transition-opacity">✦</span>
                </Button>
                <span className={cn(
                  "font-bold min-w-[20px] text-center text-[13px]",
                  isLam ? "text-[#304B65]" : "text-stone-700 dark:text-[#AAB8D2]"
                )}>
                  {fontSize}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setFontSize(prev => Math.min(30, prev + 1))}
                  className={cn(
                    "size-8 rounded-full flex items-center justify-center transition-colors relative group active:scale-95",
                    isLam
                      ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#304B65] hover:bg-[#669ACB] hover:text-white hover:border-[#669ACB]"
                      : "hover:text-amber-800 dark:hover:text-[#C5A0C7] border-stone-250/60 dark:border-[#2A3757]"
                  )}
                >
                  <Plus className="size-2.5 shrink-0" />
                  <span className="absolute -top-4 text-[7px] opacity-0 group-hover:opacity-60 transition-opacity">🐾</span>
                </Button>
              </div>
            </div>

            {/* Font chữ */}
            <div className={cn(
              "flex items-center justify-between text-xs",
              isLam ? "text-[#6D8298]" : "text-stone-500 dark:text-[#8FA0C0]"
            )}>
              <span className="font-semibold tracking-wider">Font chữ:</span>
              <Select value={fontFamily} onValueChange={setFontFamily}>
                <SelectTrigger className={cn(
                  "w-[130px] sm:w-[155px] h-8.5 rounded-full text-xs font-semibold focus:ring-0",
                  isLam
                    ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#304B65] hover:bg-[#DCEAF6]/60"
                    : "border-stone-250/60 dark:border-[#2A3757] bg-stone-50/10 hover:bg-stone-100/50"
                )}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={cn(
                  "z-[110] font-cute-quicksand",
                  isLam && "bg-[#F2F7FC] border-[#C5D8E9] text-[#34495E]"
                )}>
                  {Object.entries(FONT_MAPPING).map(([key, value]) => (
                    <SelectItem 
                      key={key} 
                      value={key} 
                      className={cn(
                        "cursor-pointer",
                        isLam && "focus:bg-[#DCEAF6] focus:text-[#304B65]"
                      )}
                    >
                      <span style={{ fontFamily: value }} className="text-[12px]">
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Khoảng dòng */}
            <div className={cn(
              "flex items-center justify-between text-xs",
              isLam ? "text-[#6D8298]" : "text-stone-500 dark:text-[#8FA0C0]"
            )}>
              <span className="font-semibold tracking-wider">Khoảng dòng:</span>
              <div className="flex gap-1.5">
                {['normal', 'relaxed', 'loose'].map((v) => {
                  const active = lineHeight === v
                  return (
                    <Button
                      key={v}
                      variant="outline"
                      onClick={() => setLineHeight(v)}
                      className={cn(
                        "h-7 px-3 text-[10.5px] rounded-full font-semibold border active:scale-95 transition-all duration-150",
                        active 
                          ? THEME_MAPPING[readerTheme]?.activeSelection 
                          : isLam
                            ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#6D8298] hover:bg-[#DCEAF6] hover:text-[#304B65] hover:border-[#669ACB]"
                            : "border-stone-250/60 hover:bg-stone-100/50 dark:border-[#2A3757] text-stone-500 dark:text-[#8FA0C0]"
                      )}
                    >
                      {v === 'normal' ? 'Hẹp' : v === 'relaxed' ? 'Vừa' : 'Rộng'}
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Chiều rộng */}
            <div className={cn(
              "flex items-center justify-between text-xs",
              isLam ? "text-[#6D8298]" : "text-stone-500 dark:text-[#8FA0C0]"
            )}>
              <span className="font-semibold tracking-wider">Chiều rộng:</span>
              <div className="flex gap-1.5">
                {['xl', '2xl', '3xl'].map((v) => {
                  const active = containerWidth === v
                  return (
                    <Button
                      key={v}
                      variant="outline"
                      onClick={() => setContainerWidth(v)}
                      className={cn(
                        "h-7 px-3 text-[10.5px] rounded-full font-semibold border active:scale-95 transition-all duration-150",
                        active 
                          ? THEME_MAPPING[readerTheme]?.activeSelection 
                          : isLam
                            ? "bg-[#F2F7FC] border-[#C5D8E9] text-[#6D8298] hover:bg-[#DCEAF6] hover:text-[#304B65] hover:border-[#669ACB]"
                            : "border-stone-250/60 hover:bg-stone-100/50 dark:border-[#2A3757] text-stone-500 dark:text-[#8FA0C0]"
                      )}
                    >
                      {v === 'xl' ? 'Hẹp' : v === '2xl' ? 'Vừa' : 'Rộng'}
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nút cài đặt trôi nổi góc dưới phải */}
      <Button
        onClick={() => setSettingsOpen(!settingsOpen)}
        variant="outline"
        size="icon"
        className={cn(
          "h-11 w-11 rounded-full border shadow-lg active:scale-95 transition-all",
          isLam
            ? "bg-[#E5EFF8] border-[#C5D8E9] text-[#304B65] hover:bg-[#669ACB] hover:text-white hover:border-[#669ACB]"
            : "border-stone-200 dark:border-[#344467] hover:bg-[#F4EEE6] dark:hover:bg-[#222F50] text-stone-600 hover:text-[#5C3D2E] dark:text-[#8FA0C0] dark:hover:text-[#E8EFFB]"
        )}
        title="Góc cài đặt đọc"
      >
        <SlidersHorizontal className="size-4.5" />
      </Button>
    </div>
  )
}