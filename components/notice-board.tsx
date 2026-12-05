import { AtSign, FileText, Heart, Megaphone, Pencil, PawPrint, Sparkles, Star } from 'lucide-react'

/**
 * Bảng lưu ý "Hướng dẫn ngắm trăng" – Blue Kawaii Notebook.
 * Chỉ là giao diện: nội dung chữ và liên kết giữ nguyên như bản cũ.
 * CSS nằm trong app/globals.css, tất cả class bắt đầu bằng `kn-` và nằm trong `.kn-board`.
 */

function CatSticker() {
  return (
    <svg className="kn-cat" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g className="kn-cat-die">
        <path d="M10 8 L24 18 Q32 16 40 18 L54 8 L56 30 Q60 36 56 44 Q50 58 32 58 Q14 58 8 44 Q4 36 8 30 Z" />
      </g>
      <path d="M12 12 L23 20 Q32 18 41 20 L52 12 L53.5 30 Q57 36 53 43 Q47 55 32 55 Q17 55 11 43 Q7 36 10.5 30 Z" fill="#fff" stroke="#65ADE8" strokeWidth="2" strokeLinejoin="round" />
      <path d="M15 16 L21 21 L14.5 25 Z M49 16 L43 21 L49.5 25 Z" fill="#CDE8FC" />
      <ellipse cx="23" cy="36" rx="3" ry="3.6" fill="#344C67" />
      <ellipse cx="41" cy="36" rx="3" ry="3.6" fill="#344C67" />
      <circle cx="24" cy="34.6" r="1" fill="#fff" />
      <circle cx="42" cy="34.6" r="1" fill="#fff" />
      <ellipse cx="17" cy="42" rx="4" ry="2.4" fill="#F9CFE0" opacity=".85" />
      <ellipse cx="47" cy="42" rx="4" ry="2.4" fill="#F9CFE0" opacity=".85" />
      <path d="M30 41 L34 41 L32 43.3 Z" fill="#65ADE8" />
      <path d="M32 43.3 Q32 46 29 46 M32 43.3 Q32 46 35 46" fill="none" stroke="#344C67" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6 38 L14 39 M6 44 L14 42 M58 38 L50 39 M58 44 L50 42" stroke="#B5D9F5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M13.2 19v-6.2h2.1l.4-2.5h-2.5V8.9c0-.7.3-1.2 1.3-1.2h1.3V5.5c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.7H8.7v2.5h2.1V19h2.4z" fill="#fff" />
    </svg>
  )
}

export function NoticeBoard() {
  return (
    <section id="huong-dan" className="kn-board scroll-mt-24" aria-labelledby="kn-title">
      <span className="kn-tape kn-tape--left" aria-hidden="true" />
      <span className="kn-tape kn-tape--right" aria-hidden="true" />

      <div className="kn-sheet">
        {/* Nhãn tiêu đề dán đầu trang */}
        <header className="kn-head">
          <h2 id="kn-title" className="kn-title">
            <Megaphone className="kn-title-icon" aria-hidden="true" />
            Lưu ý quan trọng!
            <Star className="kn-title-star" aria-hidden="true" />
          </h2>
          <CatSticker />
        </header>

        {/* Tờ note lời chào */}
        <div className="kn-greet">
          <span className="kn-greet-badge" aria-hidden="true">
            <PawPrint />
          </span>
          <p>
            {'Há luuu~ (ﾉ´ヮ`)ﾉ*: ･ﾟ Cảm ơn các vk đã đến với ổ của mình. Ổ này chỉ có một mình mình. Nơi đây mình dùng để sụk mấy thứ mình thích, nên nếu như con vk nào thấy không lọ chéo được thì có thể rời đi.'}
          </p>
        </div>

        <p className="kn-lead">Cái gì mình cũng ô kê, nhưng có một số điều sau đây mong các bạn lưu ý:</p>

        {/* Mỗi quy tắc là một thẻ note riêng */}
        <ol className="kn-rules">
          <li className="kn-rule">
            <Heart className="kn-rule-icon" aria-hidden="true" />
            <p>
              <strong className="kn-key">Không được crackcanon</strong>, mình rất ghét những ai phá cp trong ổ của mình, thấy thì mình sẽ block ngay lập tức.
            </p>
          </li>
          <li className="kn-rule">
            <FileText className="kn-rule-icon" aria-hidden="true" />
            <p>
              <strong className="kn-key">Không reup, chuyển ver</strong> truyện và fanfic mình làm.
            </p>
          </li>
          <li className="kn-rule">
            <Pencil className="kn-rule-icon" aria-hidden="true" />
            <p>
              Sau khi mình edit xong bộ nào thì sẽ pack EPUB của bộ đó. Nếu ai có nhu cầu có thể ib cho mình, các bạn tự pack mình cũng ô kê nhưng mình sẽ không chịu trách nhiệm cho nội dung trong file các bạn tự pack.
            </p>
          </li>
          <li className="kn-rule">
            <PawPrint className="kn-rule-icon" aria-hidden="true" />
            <p>
              Truyện nhà mình chỉ đăng tải ở wattpad <strong className="kn-key">@cunconcongvantue</strong> và wordpress <strong className="kn-key">gaygayhomesexsual.wordpress.com</strong>.
            </p>
          </li>
        </ol>

        {/* Mạng xã hội */}
        <div className="kn-social">
          <p className="kn-label">Các bạn có thể tìm mình ở:</p>
          <div className="kn-pills">
            <a
              href="https://www.facebook.com/profile.php?id=61595820740437"
              target="_blank"
              rel="noopener noreferrer"
              className="kn-pill"
            >
              <FacebookIcon />
              Facebook
            </a>
            <a
              href="https://www.threads.com/@feng.yu1092"
              target="_blank"
              rel="noopener noreferrer"
              className="kn-pill"
            >
              <AtSign size={18} strokeWidth={2.4} aria-hidden="true" />
              Threads
            </a>
          </div>
        </div>

        <footer className="kn-foot">
          <span className="kn-foot-deco" aria-hidden="true">
            <Heart /> <Sparkles /> <PawPrint />
          </span>
          <p>{'Cảm ơn các bạn đã đọc đến đây, chúc một ngày tốt lành (˵◝ ⩊ ◜˵マ'}</p>
        </footer>
      </div>
    </section>
  )
}
