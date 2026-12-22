import Link from 'next/link'
import Image from 'next/image'
import { Flame, Moon } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { RibbonCarousel } from '@/components/ribbon-carousel'
import { NoticeBoard } from '@/components/notice-board'
import { getMergedStories } from '@/app/actions/admin'

export default async function HomePage() {
  const allStories = await getMergedStories(true)
  const featured = allStories.slice(0, 6)
  const popular = [...allStories].sort((a, b) => b.views - a.views).slice(0, 5)

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF5F8] dark:bg-transparent text-foreground transition-colors duration-300">
      <SiteHeader />

      <main className="flex-1 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          
          {/* ========================================================
              1. KHỐI BANNER ẢNH BÌA TOÀN CẢNH (ĐÃ BỎ THANH MENU DƯỚI)
              ======================================================== */}
          <section className="mn-panel mn-banner mt-6 overflow-hidden rounded-2xl border border-[#cbebf0] dark:border-[#7FA3E0]/25 shadow-sm dark:shadow-[0_0_0_1px_rgba(143,158,220,0.12),0_20px_60px_rgba(76,62,170,0.42),0_0_100px_rgba(70,160,225,0.14)] bg-stone-900">
            <div className="relative aspect-[3.6/1] min-h-[190px] sm:min-h-[230px] w-full overflow-hidden">
              <Image
                src="/anaxa.png"
                alt="Cover Banner"
                fill
                priority
                className="object-cover object-[65%_8%]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Avatar + Tên Blog */}
              <div className="absolute inset-x-0 bottom-0 flex items-end px-4 sm:px-8 pb-5 sm:pb-7 gap-3 sm:gap-4 z-10 max-w-[92%] sm:max-w-[65%]">
                <div className="relative h-14 w-14 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-xl border-2 border-white/90 shadow-xl bg-card">
                  <Image
                    src="/linkclick.png"
                    alt="Avatar"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="text-white drop-shadow-md">
                  <h1 className="font-serif text-lg sm:text-2xl md:text-3xl font-bold tracking-wide text-white leading-tight">
                    Trăng Mờ Sao Thưa
                  </h1>
                  <p className="font-serif italic text-xs sm:text-[13px] text-stone-200/90 mt-1 max-w-md">
                    “Chúc cho mỗi người đều sở hữu bình minh của riêng mình.”
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================
              2. BỐ CỤC 2 CỘT
              ======================================================== */}
          <section className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* ---------------- CỘT TRÁI (8/12): NỘI DUNG CHÍNH ---------------- */}
              <div className="min-w-0 lg:col-span-8 flex flex-col gap-8">
                
                {/* BẢNG LƯU Ý – BLUE KAWAII NOTEBOOK (components/notice-board.tsx) */}
                <NoticeBoard />

                {/* KHU VỰC TRUYỆN MỚI CẬP NHẬT */}
                <div id="main-content" className="scroll-mt-24">
                  <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#cbebf0] dark:border-border">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2c3e66] dark:text-foreground">
                      Mới cập nhật
                    </h3>
                  </div>

                  <RibbonCarousel stories={featured} />
                </div>

              </div>

              {/* ---------------- CỘT PHẢI (4/12): SIDEBAR TIỆN ÍCH ---------------- */}
              <aside className="min-w-0 lg:col-span-4 flex flex-col gap-6 md:grid md:grid-cols-2 lg:flex">
                
                {/* WIDGET 1: GIỚI THIỆU CHỦ NHÀ (ẢNH NỀN MÂY SAO OLIVIA) */}
                <div 
                  className="mn-panel relative overflow-hidden rounded-[24px] shadow-sm p-6 sm:p-7 flex flex-col justify-center items-center text-center text-[#4a5a85] dark:text-[#E5EEFF] border border-[#cbebf0]/70"
                  style={{
                    backgroundImage: "url('https://i.postimg.cc/Sx9skCSj/Our-Little-Star-Olivia.png')",
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    textShadow: "var(--widget-shadow)"
                  }}
                >
                  <p className="text-xl m-0 select-none font-serif tracking-widest">☾ ⋆｡°✩ ☾</p>

                  <p className="font-serif text-lg font-bold leading-snug mt-3 mb-0 text-[#314268] dark:text-[#E5EEFF]">
                    Chào mọi người, tui là Fengyu~
                  </p>

                  <div className="mn-rule-line" aria-hidden="true">
                    <Moon className="size-3.5" />
                  </div>

                  <p className="italic text-sm leading-relaxed m-0 text-[#3b4c73] dark:text-[#D6E2FA]">
                    {"Các vợ muốn gọi tui là gì cũng được ฅ^>⩊<^ ฅ"}
                  </p>

                  <p className="text-sm leading-7 my-4 font-medium">
                    Nơi này chủ yếu là truyện gay Trung tui edit,<br />
                    thỉnh thoảng sẽ sìn thêm vài fanfic<br />
                    của cp tui yêu nữa ✧
                  </p>

                  <p className="text-sm font-semibold my-1 text-[#2d3e64] dark:text-[#E5EEFF]">
                    Cảm ơn các vợ đã ghé thăm ♡
                  </p>

                  <p className="text-xl m-0 select-none font-serif tracking-widest mt-2">
                    ⋆｡°✩ ☾ ✩°｡⋆
                  </p>
                </div>

                {/* WIDGET 2: TRUYỆN ĐƯỢC ĐỌC NHIỀU NHẤT */}
                <div 
                  className="mn-panel relative overflow-hidden rounded-[24px] shadow-sm p-6 sm:p-7 flex flex-col text-[#4a5a85] dark:text-[#E5EEFF] border border-[#cbebf0]/70"
                  style={{
                    backgroundImage: "url('https://i.postimg.cc/Sx9skCSj/Our-Little-Star-Olivia.png')",
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    textShadow: "var(--widget-shadow)"
                  }}
                >
                  <h4 className="font-serif text-base font-bold flex items-center gap-2 mb-4 text-[#314268] dark:text-[#E5EEFF]">
                    <Flame className="size-4 text-[#e06d53]" />
                    Được đọc nhiều nhất
                  </h4>

                  <div className="flex flex-col gap-2.5">
                    {popular.map((item, index) => (
                      <Link
                        key={item.slug}
                        href={`/truyen/${item.slug}`}
                        className="mn-pop group flex items-center gap-3 p-2.5 rounded-xl bg-white/70 dark:bg-card/60 backdrop-blur-sm border border-white/90 dark:border-[#7FA3E0]/20 hover:bg-white/95 dark:hover:bg-[#1D2D55]/80 transition-all shadow-[0_2px_8px_rgba(186,230,253,0.25)] dark:shadow-none"
                      >
                        <span className={`w-4 shrink-0 text-center font-serif font-bold text-xs ${index === 0 ? 'text-[#d97706] dark:text-[#B5A5F5]' : index === 1 ? 'text-[#475569] dark:text-[#B5A5F5]' : 'text-[#64748b] dark:text-[#A8B8D6]'}`}>
                          {index + 1}
                        </span>
                        {item.cover && item.cover !== '/placeholder.svg' && (
                          <Image
                            src={item.cover}
                            alt=""
                            width={36}
                            height={48}
                            unoptimized
                            className="h-12 w-9 shrink-0 rounded-md object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold leading-snug line-clamp-2 text-[#1e293b] dark:text-[#E5EEFF] group-hover:text-[#0284c7] dark:group-hover:text-[#83CFFF] transition-colors">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#62749d] dark:text-[#A8B8D6] truncate">
                            {item.views || 0} lượt đọc
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

              </aside>

            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
