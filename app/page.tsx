import Link from 'next/link'
import Image from 'next/image'
import { Sparkles, Flame, ChevronRight } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { StoryCard } from '@/components/story-card'
import { getMergedStories } from '@/app/actions/admin'

export default async function HomePage() {
  const allStories = await getMergedStories(true)
  const featured = allStories.slice(0, 6)
  const popular = [...allStories].sort((a, b) => b.views - a.views).slice(0, 5)

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF5F8] dark:bg-background text-foreground transition-colors duration-300">
      <SiteHeader />

      <main className="flex-1 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          
          {/* ========================================================
              1. KHỐI BANNER ẢNH BÌA TOÀN CẢNH (ĐÃ BỎ THANH MENU DƯỚI)
              ======================================================== */}
          <section className="mt-6 overflow-hidden rounded-2xl border border-[#cbebf0] dark:border-border shadow-sm bg-stone-900">
            <div className="relative aspect-[3.3/1] min-h-[200px] sm:min-h-[250px] w-full overflow-hidden">
              <Image
                src="/anaxa.png"
                alt="Cover Banner"
                fill
                priority
                className="object-cover object-[65%_8%]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

              {/* Avatar + Tên Blog */}
              <div className="absolute inset-x-0 bottom-0 flex items-end px-4 sm:px-8 pb-3 sm:pb-5 gap-3 sm:gap-4 z-10 max-w-[55%]">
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
                    Tàn Tinh Hiểu Nguyệt
                  </h1>
                  <p className="font-serif italic text-[10px] sm:text-xs text-stone-200/90 mt-0.5 max-w-md">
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
              <div className="lg:col-span-8 flex flex-col gap-8">
                
                {/* KHUNG THÔNG BÁO "HƯỚNG DẪN NGẮM TRĂNG" */}
                <div 
                  id="huong-dan"
                  className="rounded-[28px] p-5 sm:p-6 bg-[#E4F7FA] dark:bg-[#16333c]/60 border border-[#cbebf0] dark:border-cyan-900/40 shadow-[0_10px_25px_rgba(0,0,0,0.04)] transition-all scroll-mt-24"
                >
                  <div className="rounded-[20px] bg-white dark:bg-card p-6 sm:p-7 shadow-[0_4px_15px_rgba(186,230,253,0.25)] text-[#1e293b] dark:text-stone-200 text-sm sm:text-[15px] leading-[1.75]">
                    
                    <div className="italic text-[#334155] dark:text-stone-300">
                      {"Há luuu~ (ﾉ´ヮ`)ﾉ*: ･ﾟ Cảm ơn các vk đã đến với ổ của mình. Ổ này chỉ có một mình mình. Nơi đây mình dùng để sụk mấy thứ mình thích, nên nếu như con vk nào thấy không lọ chéo được thì có thể rời đi."}
                    </div>

                    <p className="mt-5 mb-2.5 font-bold text-[#0284c7] dark:text-sky-400">
                      Cái gì mình cũng ô kê, nhưng có một số điều sau đây mong các bạn lưu ý:
                    </p>

                    <ol className="mt-0 pl-5 list-decimal space-y-3">
                      <li>
                        <strong className="font-bold text-[#0f172a] dark:text-white">Không được crackcanon</strong>, mình rất ghét những ai phá cp trong ổ của mình, thấy thì mình sẽ block ngay lập tức.
                      </li>
                      <li>
                        <strong className="font-bold text-[#0f172a] dark:text-white">Không reup, chuyển ver</strong> truyện và fanfic mình làm.
                      </li>
                      <li>
                        Sau khi mình edit xong bộ nào thì sẽ pack EPUB của bộ đó. Nếu ai có nhu cầu có thể ib cho mình, các bạn tự pack mình cũng ô kê nhưng mình sẽ không chịu trách nhiệm cho nội dung trong file các bạn tự pack.
                      </li>
                      <li>
                        Truyện nhà mình chỉ đăng tải ở wattpad <strong className="font-bold text-[#0f172a] dark:text-white">@cunconcongvantue</strong> và wordpress <strong className="font-bold text-[#0f172a] dark:text-white">gaygayhomesexsual.wordpress.com</strong>.
                      </li>
                    </ol>

                    <div className="mt-6 pt-2">
                      <p className="font-bold text-[#0284c7] dark:text-sky-400 mb-2.5">
                        Các bạn có thể tìm mình ở:
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        <a
                          href="https://www.facebook.com/profile.php?id=61595820740437"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-5 py-1.5 text-sm font-semibold text-[#0284c7] dark:text-sky-300 bg-[#f0f9ff] dark:bg-sky-950/50 border border-[#bae6fd] dark:border-sky-800 rounded-full hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors"
                        >
                          Facebook
                        </a>
                        <a
                          href="https://www.threads.com/@feng.yu1092"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-5 py-1.5 text-sm font-semibold text-[#0284c7] dark:text-sky-300 bg-[#f0f9ff] dark:bg-sky-950/50 border border-[#bae6fd] dark:border-sky-800 rounded-full hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors"
                        >
                          Threads
                        </a>
                      </div>
                    </div>

                    <div className="text-center mt-6 pt-5 border-t border-dashed border-[#cbd5e1] dark:border-stone-700 italic text-[#334155] dark:text-stone-300">
                      {"Cảm ơn các bạn đã đọc đến đây, chúc một ngày tốt lành (˵◝ ⩊ ◜˵マ"}
                    </div>

                  </div>
                </div>

                {/* KHU VỰC TRUYỆN MỚI CẬP NHẬT */}
                <div id="main-content" className="scroll-mt-24">
                  <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#cbebf0] dark:border-border">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold flex items-center gap-2 text-[#2c3e66] dark:text-foreground">
                      <Sparkles className="size-5 text-sky-500" />
                      Mới cập nhật
                    </h3>
                    <Link 
                      href="/truyen" 
                      className="group flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0284c7] hover:underline"
                    >
                      Xem tất cả 
                      <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {featured.map((story) => (
                      <StoryCard key={story.slug} story={story} />
                    ))}
                  </div>
                </div>

              </div>

              {/* ---------------- CỘT PHẢI (4/12): SIDEBAR TIỆN ÍCH ---------------- */}
              <aside className="lg:col-span-4 flex flex-col gap-6">
                
                {/* WIDGET 1: GIỚI THIỆU CHỦ NHÀ (ẢNH NỀN MÂY SAO OLIVIA) */}
                <div 
                  className="relative overflow-hidden rounded-[24px] shadow-sm min-h-[420px] p-6 sm:p-8 flex flex-col justify-center items-center text-center text-[#4a5a85] dark:text-[#d3dcf7] border border-[#cbebf0]/70"
                  style={{
                    backgroundImage: "url('https://i.postimg.cc/Sx9skCSj/Our-Little-Star-Olivia.png')",
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    textShadow: "0 0 10px rgba(255, 255, 255, 0.9)"
                  }}
                >
                  <p className="text-xl m-0 select-none font-serif tracking-widest">☾ ⋆｡°✩ ☾</p>

                  <p className="text-lg font-bold my-2 text-[#314268]">
                    Chào mọi người, tui là Yue~
                  </p>

                  <p className="italic text-sm my-1 text-[#3b4c73]">
                    {"Các vợ muốn gọi tui là gì cũng được ฅ^>⩊<^ ฅ"}
                  </p>

                  <p className="text-sm leading-relaxed my-3 font-medium">
                    Nơi này chủ yếu là truyện gay Trung tui edit,<br />
                    thỉnh thoảng sẽ sìn thêm vài fanfic<br />
                    của cp tui yêu nữa ✧
                  </p>

                  <p className="text-sm font-semibold my-1 text-[#2d3e64]">
                    Cảm ơn các vợ đã ghé thăm ♡
                  </p>

                  <p className="text-xl m-0 select-none font-serif tracking-widest mt-2">
                    ⋆｡°✩ ☾ ✩°｡⋆
                  </p>
                </div>

                {/* WIDGET 2: TRUYỆN ĐƯỢC ĐỌC NHIỀU NHẤT */}
                <div 
                  className="relative overflow-hidden rounded-[24px] shadow-sm p-6 flex flex-col text-[#4a5a85] dark:text-[#d3dcf7] border border-[#cbebf0]/70"
                  style={{
                    backgroundImage: "url('https://i.postimg.cc/Sx9skCSj/Our-Little-Star-Olivia.png')",
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    textShadow: "0 0 8px rgba(255, 255, 255, 0.85)"
                  }}
                >
                  <h4 className="font-serif text-base font-bold flex items-center gap-2 mb-4 text-[#314268]">
                    <Flame className="size-4 text-[#e06d53]" />
                    Được đọc nhiều nhất
                  </h4>

                  <div className="flex flex-col gap-2.5">
                    {popular.map((item, index) => (
                      <Link
                        key={item.slug}
                        href={`/truyen/${item.slug}`}
                        className="group flex items-center gap-3 p-2.5 rounded-xl bg-white/70 dark:bg-card/60 backdrop-blur-sm border border-white/90 hover:bg-white/95 transition-all shadow-[0_2px_8px_rgba(186,230,253,0.25)]"
                      >
                        <span className={`w-5 text-center font-serif font-bold text-sm ${index === 0 ? 'text-[#d97706]' : index === 1 ? 'text-[#475569]' : 'text-[#64748b]'}`}>
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#1e293b] truncate group-hover:text-[#0284c7] transition-colors">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#62749d] truncate">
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