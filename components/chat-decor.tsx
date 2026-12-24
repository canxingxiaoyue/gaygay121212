// Hình trang trí cho khung lời nhắn kiểu sổ lò xo (chỉ để ngắm, không bấm được)
const LINE = '#79b6d8'

// hang: hai tay vắt qua thanh ngang để bé mèo bám vào
export function Cat({ className, hang = false }: { className: string; hang?: boolean }) {
  return (
    <svg className={className} viewBox={hang ? '0 0 100 68' : '0 0 100 62'} aria-hidden="true">
      <path d={`M14 ${hang ? 54 : 60} C12 38 18 26 22 20 L24 5 Q26 1 30 4 L42 14 Q50 12 60 14 L72 4 Q76 1 77 5 L80 20 C86 27 90 40 88 ${hang ? 54 : 60} Z`} fill="#fffdfa" stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M27 9 L28 19 L36 15 Z M73 9 L72 19 L64 15 Z" fill="#f8d5cc" />
      <path d="M32 34 L41 37 L32 40 M69 34 L60 37 L69 40 M45 42 q2.5 4 5 0 q2.5 4 5 0" fill="none" stroke="#4d6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="28" cy="45" rx="5" ry="3" fill="#f8d5cc" />
      <ellipse cx="72" cy="45" rx="5" ry="3" fill="#f8d5cc" />
      {hang ? (
        <>
          <ellipse cx="20" cy="55" rx="10" ry="11" fill="#fffdfa" stroke={LINE} strokeWidth="2.2" />
          <ellipse cx="80" cy="55" rx="10" ry="11" fill="#fffdfa" stroke={LINE} strokeWidth="2.2" />
          <path d="M16 60 v5 M23 60 v5 M76 60 v5 M83 60 v5" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="14" cy="53" rx="10" ry="8" fill="#fffdfa" stroke={LINE} strokeWidth="2.2" />
          <ellipse cx="86" cy="53" rx="10" ry="8" fill="#fffdfa" stroke={LINE} strokeWidth="2.2" />
        </>
      )}
    </svg>
  )
}

export function Bow({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 70 58" aria-hidden="true">
      <g fill="#cbe3f1" stroke="#79b6d8" strokeWidth="2" strokeLinejoin="round">
        <path d="M29 27 L15 54 L24 50 L28 56 L37 29 Z M39 27 L60 48 L59 39 L68 38 L44 24 Z" />
        <path d="M32 21 C20 4 3 6 4 18 C5 32 20 32 32 26 Z M39 21 C48 3 66 2 65 14 C64 27 51 28 39 26 Z" />
        <rect x="29" y="17" width="13" height="13" rx="5" />
      </g>
    </svg>
  )
}

export function Rings() {
  return (
    <div className="cb-rings" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  )
}
