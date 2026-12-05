import type { Metadata } from 'next'
import { Lora, Nunito, Zhi_Mang_Xing } from 'next/font/google'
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

// Font thư pháp cho chữ Hán (các font Latin không có glyph Hán nên trình duyệt sẽ tự rơi xuống font này)
const hanCalligraphy = Zhi_Mang_Xing({
  subsets: ['chinese-simplified', 'latin'],
  weight: '400',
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
        className={`${lora.variable} ${nunito.variable} ${hanCalligraphy.variable} bg-background`}
        suppressHydrationWarning
      >
        <head>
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