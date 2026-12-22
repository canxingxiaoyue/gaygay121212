'use client'
import { Suspense, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { ArrowRight, Menu, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { AccountMenu } from '@/components/account-menu'
import { ThemeToggle } from '@/components/theme-toggle'
import { CursorModeToggle } from '@/components/cursor-mode-toggle'
import { NotificationBell } from '@/components/notification-bell'

// 🌟 HỆ THỐNG MENU ĐIỀU HƯỚNG
const NAV = [
  { href: '/', label: '✦ Hướng dẫn ngắm trăng ✦' },
  { href: '/truyen?status=ongoing', label: 'Trăng non' }, // chưa hoàn thành
  { href: '/truyen?status=completed', label: 'Trăng tròn' }, // đã hoàn thành
  { href: '/fanfic', label: 'Otipi t gây vl mấy con gà biết cái j' },
  { href: '/yeu-thich', label: 'Yêu thích' },
]

// 🌟 Xác định mục menu đang chọn (phân biệt Trăng non / Trăng tròn theo ?status=)
function isNavActive(href: string, pathname: string, status: string | null) {
  if (href === '/') return pathname === '/'
  const [path, query] = href.split('?')
  if (!pathname.startsWith(path)) return false
  const wanted = query ? new URLSearchParams(query).get('status') : null
  return wanted ? status === wanted : true
}

function NavItems({
  variant,
  pathname,
  status,
  onNavigate,
}: {
  variant: 'desktop' | 'mobile'
  pathname: string
  status: string | null
  onNavigate?: () => void
}) {
  return (
    <>
      {NAV.map((item) => {
        const active = isNavActive(item.href, pathname, status)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={
              variant === 'desktop'
                ? cn(
                    'inline-flex h-9 shrink-0 items-center justify-center rounded-full border px-3 text-xs 2xl:px-3.5 2xl:text-sm font-semibold leading-none transition-all duration-200 whitespace-nowrap',
                    active
                      ? 'bg-[#E0F2FE] text-[#0284c7] font-bold border-[#bae6fd] shadow-xs dark:bg-[#22337A] dark:text-[#E5EEFF] dark:border-[#83CFFF]/70 dark:shadow-[0_0_10px_rgba(131,207,255,0.35)]'
                      : 'border-transparent text-[#475569] dark:text-[#A8B8D6] hover:text-[#0284c7] hover:bg-[#E0F2FE]/70 dark:hover:text-[#83CFFF] dark:hover:bg-[#1D2D55]/50',
                  )
                : cn(
                    'rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors flex items-center justify-between',
                    active
                      ? 'bg-[#E0F2FE] text-[#0284c7] font-bold ring-1 ring-[#bae6fd] dark:ring-[#526FA8] dark:bg-[#1D2D55] dark:text-[#83CFFF]'
                      : 'text-[#334155] dark:text-[#A8B8D6] hover:text-[#0284c7] hover:bg-white dark:hover:bg-[#1D2D55]/50',
                  )
            }
          >
            {item.label}
          </Link>
        )
      })}
    </>
  )
}

// useSearchParams cần Suspense để trang tĩnh vẫn build được
function NavItemsWithStatus(props: {
  variant: 'desktop' | 'mobile'
  pathname: string
  onNavigate?: () => void
}) {
  const searchParams = useSearchParams()
  return <NavItems {...props} status={searchParams.get('status')} />
}

function NavList(props: {
  variant: 'desktop' | 'mobile'
  pathname: string
  onNavigate?: () => void
}) {
  return (
    <Suspense fallback={<NavItems {...props} status={null} />}>
      <NavItemsWithStatus {...props} />
    </Suspense>
  )
}

export function SiteHeader() {
  const { user, isSignedIn } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdmin = isSignedIn && user?.id === process.env.NEXT_PUBLIC_ADMIN_ID

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    router.push(q ? `/tim-kiem?q=${encodeURIComponent(q)}` : '/tim-kiem')
    setMobileOpen(false)
  }

  return (
    <header className="w-full border-b border-[#cbebf0] dark:border-border bg-white/90 dark:bg-[#080F28]/82 backdrop-blur-xl dark:border-[#526FA8]/55 dark:shadow-[0_4px_16px_rgba(3,8,24,0.35)] sticky top-0 z-40 font-cute-quicksand transition-colors">

      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-6">
        
        {/* LOGO */}
        <Link href="/" aria-label="Trang chủ" className="flex h-9 items-center gap-1.5 shrink-0 hover:text-[#0284c7] transition-colors select-none pr-2">
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <linearGradient id="moon-logo-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#C4E4F8" />
                <stop offset="1" stopColor="#6FB1E8" />
              </linearGradient>
            </defs>
            <path
              d="M15.5 3.2a9 9 0 1 0 5.3 15.1A8 8 0 0 1 15.5 3.2z"
              fill="url(#moon-logo-grad)"
            />
          </svg>

        </Link>

        {/* ĐIỀU HƯỚNG MÁY TÍNH (lg) - ĐỒNG BỘ MÀU XANH DƯƠNG KHI HOVER & ACTIVE */}
        <nav className="hidden h-full items-center gap-1.5 2xl:gap-2.5 xl:flex flex-1 justify-start min-w-0 overflow-x-auto no-scrollbar [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
          <NavList variant="desktop" pathname={pathname} />

          {/* NÚT ĐĂNG TRUYỆN ADMIN - ĐỒNG BỘ THEO TÔNG XANH DƯƠNG */}
          {isAdmin && (
            <Link
              href="/admin/new-story"
              className={cn(
                'inline-flex h-9 shrink-0 items-center justify-center rounded-full border px-3 text-xs 2xl:px-3.5 2xl:text-sm font-bold leading-none transition-all whitespace-nowrap ml-1',
                pathname === '/admin/new-story'
                  ? 'bg-[#0284c7] text-white border-[#0284c7] shadow-xs'
                  : 'bg-sky-50 dark:bg-[#1D2D55]/40 text-[#0284c7] dark:text-[#83CFFF] border-[#bae6fd] dark:border-[#526FA8] hover:bg-[#0284c7] hover:text-white',
              )}
            >
              Đăng truyện
            </Link>
          )}
        </nav>

        {/* CÁC NÚT ĐIỀU KHIỂN & TÌM KIẾM BÊN PHẢI */}
        <div className="flex items-center gap-2 shrink-0">
          
          <div className="hidden xl:flex h-9 items-center gap-1.5 shrink-0">
            <form onSubmit={submitSearch}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm truyện..."
                  className="w-32 2xl:w-40 rounded-full pl-8 h-9 text-xs bg-white/70 dark:bg-card border-[#cbebf0] dark:border-border transition-all focus:w-44 focus-visible:ring-[#0284c7]"
                />
              </div>
            </form>
            <CursorModeToggle />
            <ThemeToggle />
            <NotificationBell />
            <AccountMenu />
          </div>

          {/* MENU MOBILE */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden ml-auto rounded-full hover:bg-sky-50 dark:hover:bg-[#1D2D55]"
                aria-label="Mở menu"
              >
                <Menu className="size-5 text-[#334155] dark:text-[#A8B8D6]" />
              </Button>
            </SheetTrigger>
            
            <SheetContent side="right" className="w-80 flex flex-col gap-5 pt-6 font-sans bg-[#f0f9ff] dark:bg-[#111B3A] border-l border-[#bae6fd] dark:border-border [&>button]:text-[#0284c7] dark:[&>button]:text-[#83CFFF] [&>button]:opacity-90">
              <SheetHeader className="text-left border-b border-[#bae6fd] dark:border-border pb-3">
                <SheetTitle className="flex items-center gap-2 font-cute-thu-phap text-3xl leading-none tracking-wide pt-1 text-[#0284c7] dark:text-[#83CFFF]">
                  风雨
                </SheetTitle>
              </SheetHeader>

              <form onSubmit={submitSearch} className="px-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm kiếm tác phẩm..."
                    className="w-full rounded-full pl-9 h-9 text-xs bg-white dark:bg-card border-[#bae6fd] placeholder:text-sky-700/50 dark:placeholder:text-muted-foreground focus-visible:border-[#0284c7] focus-visible:ring-[#0284c7]/30"
                  />
                </div>
              </form>

              <div className="flex items-center justify-between px-3 py-2 border border-[#bae6fd] dark:border-border bg-white/80 dark:bg-[#1D2D55]/20 rounded-2xl mx-2">
                <span className="text-[11px] font-bold text-[#0284c7]/70 dark:text-[#83CFFF]/70 uppercase tracking-wider">Hộp tiện ích:</span>
                <div className="flex items-center gap-2.5">
                  <CursorModeToggle />
                  <ThemeToggle />
                  <NotificationBell />
                  <AccountMenu />
                </div>
              </div>

              {/* Navigation Menu Mobile với tông màu xanh dương */}
              <nav className="flex flex-col gap-1 px-2 mt-2 overflow-y-auto max-h-[calc(100vh-280px)]">
                <span className="text-[11px] font-bold text-[#0284c7]/70 dark:text-[#83CFFF]/70 uppercase tracking-wider mb-2 px-1">Danh mục chính:</span>
                <NavList variant="mobile" pathname={pathname} onNavigate={() => setMobileOpen(false)} />

                {isAdmin && (
                  <Link
                    href="/admin/new-story"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors flex items-center justify-between mt-2 border border-[#bae6fd]",
                      pathname === '/admin/new-story'
                        ? "bg-[#0284c7] text-white"
                        : "bg-white dark:bg-[#1D2D55]/40 text-[#0284c7] dark:text-[#83CFFF] hover:bg-[#0284c7] hover:text-white"
                    )}
                  >
                    Đăng truyện mới
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}