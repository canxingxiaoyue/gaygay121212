import type { Metadata } from 'next'
import { Lora, Nunito, Noto_Sans_SC } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { FavoritesProvider } from '@/components/favorites-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { AnaxaCursor } from '@/components/anaxa-cursor'
import { GalaxyBackground } from '@/components/galaxy-background'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const lora = Lora({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-lora',
  display: 'swap',
})

const nunito = Nunito({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-nunito',
  display: 'swap',
})

// Font chữ Hán dễ đọc (để subsets: ['latin'] đúng chuẩn type của Next.js; Google Fonts vẫn tự tải đầy đủ nét chữ Hán)
const hanFont = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-han',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: '风雨',
  description: 'Chúc mọi người một ngày vui vẻ.',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html
        lang="vi"
        className={`${lora.variable} ${nunito.variable} ${hanFont.variable} bg-background`}
        suppressHydrationWarning
      >
        <head>
          {/* Tải tất cả font phụ MỘT LẦN ở root, không để trong component (tránh nháy font khi mount/unmount) */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          {/* Nạp font phụ bằng script để CSS của Google không chặn lần vẽ đầu tiên */}
          <script
            dangerouslySetInnerHTML={{
              __html: `var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Bitter:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Comfortaa:wght@400;600;700&family=Dancing+Script:wght@600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Great+Vibes&family=Lexend:wght@400;600;700&family=Literata:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;600;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300;1,400&family=Quicksand:wght@400;500;600;700&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap';document.head.appendChild(l)`,
            }}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `try{document.documentElement.dataset.cursorMode=localStorage.getItem('anaxa-cursor-mode')==='static'?'static':'animated'}catch(e){}`,
            }}
          />
        </head>
        <body className="font-sans antialiased">
          <GalaxyBackground />
          {/* Mặc định vào trang là Sáng; người dùng đổi qua nút Sáng/Tối và lựa chọn được ghi nhớ */}
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
            <FavoritesProvider>{children}</FavoritesProvider>
          </ThemeProvider>
          <AnaxaCursor />
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </body>
      </html>
    </ClerkProvider>
  )
}