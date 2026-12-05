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
                    'inline-flex h-9 shrink-0 items-center justify-center rounded-full border px-3 text-xs xl:px-3.5 xl:text-sm font-semibold leading-none transition-all whitespace-nowrap',
                    active
                      ? 'bg-[#E0F2FE] text-[#0284c7] font-bold border-[#bae6fd] shadow-xs dark:bg-[#1E2C50]/80 dark:text-[#75C9EF] dark:border-[#344467]'
                      : 'border-transparent text-[#475569] dark:text-[#AAB8D2] hover:text-[#0284c7] hover:bg-[#E0F2FE]/70 dark:hover:text-[#75C9EF] dark:hover:bg-[#1E2C50]/50',
                  )
                : cn(
                    'rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors flex items-center justify-between',
                    active
                      ? 'bg-[#E0F2FE] text-[#0284c7] font-bold ring-1 ring-[#bae6fd] dark:ring-[#344467] dark:bg-[#1E2C50] dark:text-[#75C9EF]'
                      : 'text-[#334155] dark:text-[#AAB8D2] hover:text-[#0284c7] hover:bg-white dark:hover:bg-[#1E2C50]/50',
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
    <header className="w-full border-b border-[#cbebf0] dark:border-border bg-white/90 dark:bg-[#080D20]/65 backdrop-blur-xl dark:border-[#8F9EDC]/15 dark:shadow-[0_1px_0_rgba(143,158,220,0.06)] sticky top-0 z-40 font-cute-quicksand transition-colors">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Zhi+Mang+Xing&family=Comfortaa:wght@600;700&family=Dancing+Script:wght@600;700&family=Great+Vibes&family=Quicksand:wght@500;600;700&display=swap');
        .font-cute-quicksand {
          font-family: 'Quicksand', var(--font-han), 'Zhi Mang Xing', sans-serif !important;
        }
        .font-cute-thu-phap {
          font-family: 'Great Vibes', 'Dancing Script', var(--font-han), 'Zhi Mang Xing', cursive !important;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .cl-userButtonPopoverCard, .cl-portal, .cl-popover {
          pointer-events: auto !important;
        }
      `}} />

      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-6">
        
        {/* LOGO */}
        <Link href="/" className="flex h-9 items-center shrink-0 hover:text-[#0284c7] transition-colors select-none pr-2">
          <span className="font-cute-thu-phap text-[19px] sm:text-xl lg:text-2xl font-normal leading-none tracking-wide whitespace-nowrap pt-1 text-[#1e293b] dark:text-foreground hover:text-[#0284c7] transition-colors">
            ⋆｡˚☾月.✦ ݁˖
          </span>
        </Link>

        {/* ĐIỀU HƯỚNG MÁY TÍNH (lg) - ĐỒNG BỘ MÀU XANH DƯƠNG KHI HOVER & ACTIVE */}
        <nav className="hidden h-full items-center gap-1.5 xl:gap-2.5 lg:flex flex-1 justify-start min-w-0 overflow-x-auto no-scrollbar [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
          <NavList variant="desktop" pathname={pathname} />

          {/* NÚT ĐĂNG TRUYỆN ADMIN - ĐỒNG BỘ THEO TÔNG XANH DƯƠNG */}
          {isAdmin && (
            <Link
              href="/admin/new-story"
              className={cn(
                'inline-flex h-9 shrink-0 items-center justify-center rounded-full border px-3 text-xs xl:px-3.5 xl:text-sm font-bold leading-none transition-all whitespace-nowrap ml-1',
                pathname === '/admin/new-story'
                  ? 'bg-[#0284c7] text-white border-[#0284c7] shadow-xs'
                  : 'bg-sky-50 dark:bg-[#1E2C50]/40 text-[#0284c7] dark:text-[#75C9EF] border-[#bae6fd] dark:border-[#344467] hover:bg-[#0284c7] hover:text-white',
              )}
            >
              Đăng truyện
            </Link>
          )}
        </nav>

        {/* CÁC NÚT ĐIỀU KHIỂN & TÌM KIẾM BÊN PHẢI */}
        <div className="flex items-center gap-2 shrink-0">
          
          <div className="hidden lg:flex h-9 items-center gap-1.5 shrink-0">
            <form onSubmit={submitSearch}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm truyện..."
                  className="w-32 xl:w-40 rounded-full pl-8 h-9 text-xs bg-white/70 dark:bg-card border-[#cbebf0] dark:border-border transition-all focus:w-44 focus-visible:ring-[#0284c7]"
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
                className="lg:hidden rounded-full hover:bg-sky-50 dark:hover:bg-[#1E2C50]"
                aria-label="Mở menu"
              >
                <Menu className="size-5 text-[#334155] dark:text-[#AAB8D2]" />
              </Button>
            </SheetTrigger>
            
            <SheetContent side="right" className="w-80 flex flex-col gap-5 pt-6 font-sans bg-[#f0f9ff] dark:bg-[#151F3B] border-l border-[#bae6fd] dark:border-border [&>button]:text-[#0284c7] dark:[&>button]:text-[#75C9EF] [&>button]:opacity-90">
              <SheetHeader className="text-left border-b border-[#bae6fd] dark:border-border pb-3">
                <SheetTitle className="font-cute-thu-phap text-3xl leading-none tracking-wide pt-1 text-[#0284c7] dark:text-[#75C9EF]">
                  月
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

              <div className="flex items-center justify-between px-3 py-2 border border-[#bae6fd] dark:border-border bg-white/80 dark:bg-[#1E2C50]/20 rounded-2xl mx-2">
                <span className="text-[11px] font-bold text-[#0284c7]/70 dark:text-[#75C9EF]/70 uppercase tracking-wider">Hộp tiện ích:</span>
                <div className="flex items-center gap-2.5">
                  <CursorModeToggle />
                  <ThemeToggle />
                  <NotificationBell />
                  <AccountMenu />
                </div>
              </div>

              {/* Navigation Menu Mobile với tông màu xanh dương */}
              <nav className="flex flex-col gap-1 px-2 mt-2 overflow-y-auto max-h-[calc(100vh-280px)]">
                <span className="text-[11px] font-bold text-[#0284c7]/70 dark:text-[#75C9EF]/70 uppercase tracking-wider mb-2 px-1">Danh mục chính:</span>
                <NavList variant="mobile" pathname={pathname} onNavigate={() => setMobileOpen(false)} />

                {isAdmin && (
                  <Link
                    href="/admin/new-story"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors flex items-center justify-between mt-2 border border-[#bae6fd]",
                      pathname === '/admin/new-story'
                        ? "bg-[#0284c7] text-white"
                        : "bg-white dark:bg-[#1E2C50]/40 text-[#0284c7] dark:text-[#75C9EF] hover:bg-[#0284c7] hover:text-white"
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