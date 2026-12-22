import { Itim } from 'next/font/google'
import { PawPrint } from 'lucide-react'

/**
 * Bảng lưu ý "Hướng dẫn ngắm trăng" – Blue Kawaii Notebook (v2: sticker + nhãn Note).
 * Chỉ là giao diện: nội dung chữ và liên kết giữ nguyên như bản cũ.
 * CSS nằm trong app/globals.css, tất cả class bắt đầu bằng `kn-` và nằm trong `.kn-board`.
 */

// Font viết tay dễ thương – chỉ dùng cho chữ "Note" (và vài chi tiết nhỏ trong bảng)
const hand = Itim({
  subsets: ['latin', 'vietnamese'],
  weight: '400',
  variable: '--font-kn-hand',
  display: 'swap',
})

/* ------------------------------------------------------------------ */
/* Sticker SVG – mỗi sticker có viền trắng "die-cut" như nhãn dán thật */
/* ------------------------------------------------------------------ */

const DIE = { fill: '#fff', stroke: '#fff', strokeWidth: 6, strokeLinejoin: 'round' as const }

/** Sticker mặt trăng khuyết (góc trái header) */
function MoonSticker() {
  return (
    <svg className="kn-moon" viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <path {...DIE} d="M32 5 C19 6 9 16 9 28 C9 40 19 48 31 47 C37 47 42 44 45 40 C33 40 26 33 26 24 C26 17 28 10 32 5 Z" />
      <path d="M32 5 C19 6 9 16 9 28 C9 40 19 48 31 47 C37 47 42 44 45 40 C33 40 26 33 26 24 C26 17 28 10 32 5 Z" fill="#CDE8FC" stroke="#65ADE8" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="17" cy="33" r="2" fill="#B5D9F5" />
      <circle cx="22" cy="21" r="1.4" fill="#B5D9F5" />
      <ellipse cx="19" cy="39" rx="3.2" ry="1.9" fill="#F9CFE0" opacity=".9" />
      <path d="M13 29 Q15 31 17 29" fill="none" stroke="#344C67" strokeWidth="1.6" strokeLinecap="round" />
      {/* ngôi sao nhỏ bên cạnh trăng */}
      <path d="M40 12 L41.8 16.4 L46.5 16.8 L42.9 19.8 L44 24.4 L40 22 L36 24.4 L37.1 19.8 L33.5 16.8 L38.2 16.4 Z" fill="#fff" stroke="#65ADE8" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

/** Nhãn "Note": sticker viền bo tròn, đường may nét đứt, kẹp bướm phía trên */
function NoteSticker() {
  const body = 'M655 251 H880 Q906 251 915 275 L942 380 Q948 407 920 407 H614 Q586 407 592 380 L621 275 Q629 251 655 251 Z'
  const wire = 'M668 382 Q662 362 692 355 L715 250 Q716 228 703 205 L676 160 Q662 114 718 111 H818 Q874 114 858 160 L828 210 Q817 230 820 250 L844 355 Q874 360 866 382 Q850 398 830 382 H706 Q685 398 668 382 Z'
  const letters = 'M430 660 V492 L570 660 V492 M872 506 V626 A34 34 0 0 0 906 660 L918 659 M840 548 H920 M982 598 H1106 A62 62 0 1 0 1090 639'
  const o = 'M712 536 a62 62 0 1 0 0.1 0 Z'
  const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg className="kn-note" viewBox="140 84 1256 752" aria-hidden="true" focusable="false">
      <rect x="160" y="314" width="1216" height="504" rx="165" fill="#fff" stroke="#b4dbfd" strokeWidth="16" />
      <rect x="198" y="354" width="1140" height="424" rx="128" fill="#d8eefe" stroke="#b4dbfd" strokeWidth="9" />
      <rect x="224" y="376" width="1088" height="379" rx="108" {...line} stroke="#93c8f7" strokeWidth="8" strokeDasharray="24 26" />
      <path d={body} fill="#fff" stroke="#fff" strokeWidth="34" strokeLinejoin="round" />
      <path d={wire} {...line} stroke="#fff" strokeWidth="56" />
      <path d={body} fill="#82b9ec" stroke="#5c9ed8" strokeWidth="12" strokeLinejoin="round" />
      <path d={wire} {...line} stroke="#6aa9e2" strokeWidth="34" />
      <path d={wire} {...line} stroke="#eaf5ff" strokeWidth="12" />
      {[{ c: '#fff', w: 64 }, { c: '#5a98d0', w: 40 }].map(({ c, w }) => (
        <g key={w} stroke={c}>
          <path d={letters} {...line} strokeWidth={w} />
          <path d={o} {...line} strokeWidth={w} />
        </g>
      ))}
    </svg>
  )
}

/** Kẹp giấy kim loại xanh */
function PaperClip() {
  return (
    <svg className="kn-clip" viewBox="0 0 22 50" aria-hidden="true" focusable="false">
      <path d="M16 11 V35 a6.5 6.5 0 0 1 -13 0 V10 a4.5 4.5 0 0 1 9 0 V33 a2 2 0 0 1 -4 0 V13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      <path d="M16 11 V35 a6.5 6.5 0 0 1 -13 0 V10 a4.5 4.5 0 0 1 9 0 V33 a2 2 0 0 1 -4 0 V13" fill="none" stroke="#65ADE8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Doodle: trái tim / ngôi sao vẽ tay (nét viền, không tô kín) */
function HeartDoodle({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 20.5 C4.5 15 2 10.5 4.6 6.8 C7 3.6 10.8 4.8 12 8 C13.2 4.8 17 3.6 19.4 6.8 C22 10.5 19.5 15 12 20.5 Z" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function StarDoodle({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 3 L14.6 9 L21 9.6 L16.2 13.9 L17.7 20.2 L12 16.9 L6.3 20.2 L7.8 13.9 L3 9.6 L9.4 9 Z" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Icon thương hiệu                                                    */
/* ------------------------------------------------------------------ */

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M13.2 22v-8.2h2.7l.5-3.3h-3.2V8.4c0-.9.4-1.7 1.8-1.7h1.5V3.9c-.3 0-1.3-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v2.6H7.2v3.3h2.8V22h3.2z" fill="currentColor" />
    </svg>
  )
}

function ThreadsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"
      />
    </svg>
  )
}

export function NoticeBoard() {
  return (
    <section id="huong-dan" className={`${hand.variable} kn-board scroll-mt-24`} aria-labelledby="kn-title">
      <span className="kn-tape kn-tape--left" aria-hidden="true" />
      <span className="kn-tape kn-tape--right" aria-hidden="true" />

      <div className="kn-sheet">
        {/* Tiêu đề: nhãn giấy "Note" dán đầu trang, trăng bên trái – mèo bên phải */}
        <header className="kn-head">
          <MoonSticker />
          <h2 id="kn-title" className="kn-title">
            <NoteSticker />
            <span className="sr-only">Note</span>
          </h2>
        </header>

        {/* Tờ note lời chào */}
        <div className="kn-greet">
          <PaperClip />
          <span className="kn-greet-badge" aria-hidden="true">
            <PawPrint />
          </span>
          <p>
            {'Há luuu~ (ﾉ´ヮ`)ﾉ*: ･ﾟ Cảm ơn các vk đã đến với ổ của mình. Ổ này chỉ có một mình mình. Nơi đây mình dùng để sụk mấy thứ mình thích~'}
          </p>
        </div>

        <p className="kn-lead">Cái gì mình cũng ô kê, nhưng có một số điều sau đây mong các bạn lưu ý:</p>

        {/* Mỗi quy tắc là một thẻ note riêng */}
        <ol className="kn-rules">
          <li className="kn-rule">
            <p>
              <strong className="kn-key">Không được crackcanon</strong> CP của truyện/fanfic.
            </p>
          </li>
          <li className="kn-rule">
            <p>
              <strong className="kn-key">Không reup, chuyển ver</strong> truyện và fanfic mình làm.
            </p>
          </li>
          <li className="kn-rule">
            <p>
              Sau khi mình edit xong bộ nào thì sẽ pack EPUB của bộ đó. Nếu ai có nhu cầu có thể ib cho mình, các bạn tự pack mình cũng ô kê nhưng mình sẽ không chịu trách nhiệm cho nội dung trong file các bạn tự pack.
            </p>
          </li>
          <li className="kn-rule">
            <p>
              Truyện nhà mình chỉ đăng tải ở wattpad <a href="https://www.wattpad.com/user/cunconcongvantue" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2"><strong className="kn-key">@cunconcongvantue</strong></a> và web: <a href="https://canxingxiaoyue.vercel.app/" target="_blank" rel="noopener noreferrer" className="break-words underline underline-offset-2"><strong className="kn-key">canxingxiaoyue.vercel.app</strong></a>
            </p>
          </li>
        </ol>

        {/* Mạng xã hội: hai nút sticker */}
        <div className="kn-social">
          <div className="kn-social-top">
            <p className="kn-label">Các bạn có thể tìm mình ở:</p>
            <span className="kn-paws" aria-hidden="true" />
          </div>
          <div className="kn-pills">
            <a
              href="https://www.facebook.com/profile.php?id=61595820740437"
              target="_blank"
              rel="noopener noreferrer"
              className="kn-pill kn-pill--fb cursor-pointer"
            >
              <span className="kn-pill-icon">
                <FacebookIcon />
              </span>
              <span className="kn-pill-text">Facebook</span>
            </a>
            <a
              href="https://www.threads.com/@feng.yu1092"
              target="_blank"
              rel="noopener noreferrer"
              className="kn-pill kn-pill--th cursor-pointer"
            >
              <span className="kn-pill-icon">
                <ThreadsIcon />
              </span>
              <span className="kn-pill-text">Threads</span>
            </a>
          </div>
        </div>

        {/* Footer: đường lượn sóng có tim + tờ note cảm ơn */}
        <footer className="kn-foot">
          <div className="kn-divider" aria-hidden="true">
            <span className="kn-wave" />
            <HeartDoodle className="kn-divider-heart" />
            <span className="kn-wave" />
          </div>
          <div className="kn-thanks">
            <span className="kn-thanks-tape" aria-hidden="true" />
            <p>{'Cảm ơn các bạn đã đọc đến đây, chúc một ngày tốt lành (˵◝ ⩊ ◜˵マ'}</p>
            <HeartDoodle className="kn-doodle kn-doodle--heart" />
            <StarDoodle className="kn-doodle kn-doodle--star" />
            <PawPrint className="kn-doodle kn-doodle--paw" aria-hidden="true" />
          </div>
        </footer>
      </div>
    </section>
  )
}