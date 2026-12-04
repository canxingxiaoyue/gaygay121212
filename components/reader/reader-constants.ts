export const FONT_MAPPING: Record<string, string> = {
  serif: "Lora, Georgia, 'Times New Roman', serif",
  quicksand: "'Quicksand', sans-serif",
  nunito: "'Nunito', sans-serif",
  comfortaa: "'Comfortaa', sans-serif",
  garamond: "'EB Garamond', serif",
  merriweather: "'Merriweather', serif",
  literata: "'Literata', serif",
}

// Theme đọc mặc định, gắn liền với theme Sáng của trang
export const DEFAULT_LIGHT_READER_THEME = "lam"

export const THEME_MAPPING: Record<string, { 
  name: string; 
  page?: string;     // 🌟 Lớp 1: Nền toàn trang
  container: string; // 🌟 Lớp 2: Khung đọc truyện chính
  sidebar?: string;  // 🌟 Lớp 3: Khung sidebar bên phải
  title?: string;    // 🌟 Màu tiêu đề
  muted?: string;    // 🌟 Màu chữ phụ
  text: string;      // 🌟 Màu nội dung
  badge: string; 
  navBtn: string; 
  activeItem: string;
  accentBorder: string;
  activeSelection: string;
}> = {
  lam: {
    name: "💙 Mèo Lam",
    page: "bg-[#DCEAF6]",
    container: "bg-[#F2F7FC] border-[#C5D8E9] shadow-[0_10px_30px_rgba(48,75,101,0.08)]",
    sidebar: "bg-[#E5EFF8] border-[#C5D8E9] shadow-[0_12px_32px_rgba(48,75,101,0.12)]",
    title: "text-[#304B65]",
    text: "text-[#34495E]",
    muted: "text-[#6D8298]",
    badge: "bg-[#669ACB] text-white border-[#F2F7FC]",
    navBtn: "border-[#C5D8E9] bg-[#F2F7FC] text-[#304B65] hover:bg-[#E5EFF8] hover:border-[#4F83B7] hover:text-[#4F83B7] transition-colors",
    activeItem: "bg-[#C8DDF1] text-[#304B65] font-bold",
    accentBorder: "border-[#669ACB] shadow-[0_0_12px_rgba(102,154,203,0.28)]",
    activeSelection: "bg-[#669ACB] border-[#669ACB] text-white hover:bg-[#4F83B7] hover:border-[#4F83B7] hover:text-white"
  },
  light: {
    name: "🤍 Mèo Trắng",
    container: "bg-[#FFFDFB] dark:bg-stone-900 border-stone-200/60 dark:border-stone-850",
    text: "text-[#4A3E3D] dark:text-stone-100",
    badge: "bg-[#8B5E3C] text-white border-white dark:border-stone-900",
    navBtn: "border-stone-200 bg-transparent text-stone-700 hover:bg-[#F4EEE6] hover:border-stone-300 transition-colors",
    activeItem: "bg-[#F4EEE6] text-[#5C3D2E] dark:bg-stone-850 dark:text-amber-400 font-bold",
    accentBorder: "border-[#E5D8C8] dark:border-stone-700 shadow-[0_0_12px_rgba(229,216,200,0.3)]",
    activeSelection: "bg-[#F4EEE6] border-[#E5D8C8] text-[#5C3D2E] dark:bg-stone-800 dark:border-stone-750 dark:text-stone-100"
  },
  dark: {
    name: "🖤 Mèo Mun",
    container: "bg-[#131110] border-stone-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
    text: "text-[#e7e5e4]",
    badge: "bg-[#EADBC8] text-stone-950 border-stone-950",
    navBtn: "border-stone-800 bg-transparent text-stone-300 hover:bg-stone-800 hover:border-stone-700 transition-colors",
    activeItem: "bg-stone-800 text-stone-100 font-bold",
    accentBorder: "border-stone-750 shadow-[0_0_12px_rgba(255,255,255,0.03)]",
    activeSelection: "bg-stone-800 border-stone-700 text-stone-100"
  },
  sepia: {
    name: "📜 Mèo Sữa",
    container: "bg-[#F4ECD8] border-[#EADBC8]",
    text: "text-[#5C3D2E]",
    badge: "bg-[#8B5E3C] text-[#F4ECD8] border-[#F4ECD8]",
    navBtn: "border-[#EADBC8] bg-transparent text-[#5C3D2E] hover:bg-[#EADBC8]/70 hover:border-[#DEC4B0] transition-colors",
    activeItem: "bg-[#EADBC8] text-[#5C3D2E] font-bold",
    accentBorder: "border-[#DEC4B0] shadow-[0_0_12px_rgba(234,219,200,0.4)]",
    activeSelection: "bg-[#EADBC8] border-[#DEC4B0] text-[#5C3D2E]"
  },
  emerald: {
    name: "🍃 Mèo Matcha",
    container: "bg-[#EAEFE3] border-[#D2DAC3]",
    text: "text-[#3B4D31]",
    badge: "bg-[#3B4D31] text-[#EAEFE3] border-[#EAEFE3]",
    navBtn: "border-[#D2DAC3] bg-transparent text-[#3B4D31] hover:bg-[#DDE6D5]/70 hover:border-[#C8D3BE] transition-colors",
    activeItem: "bg-[#DDE6D5] text-[#3B4D31] font-bold",
    accentBorder: "border-[#C8D3BE] shadow-[0_0_12px_rgba(59,77,49,0.15)]",
    activeSelection: "bg-[#DDE6D5] border-[#C8D3BE] text-[#3B4D31]"
  },
  coffee: {
    name: "🤎 Mèo Mocha",
    container: "bg-[#F0E6DF] border-[#DECAC0]",
    text: "text-[#4A3228]",
    badge: "bg-[#4A3228] text-[#F0E6DF] border-[#F0E6DF]",
    navBtn: "border-[#DECAC0] bg-transparent text-[#4A3228] hover:bg-[#E0D2C8]/70 hover:border-[#D0BFAF] transition-colors",
    activeItem: "bg-[#E0D2C8] text-[#4A3228] font-bold",
    accentBorder: "border-[#D0BFAF] shadow-[0_0_12px_rgba(74,50,40,0.18)]",
    activeSelection: "bg-[#E0D2C8] border-[#D0BFAF] text-[#4A3228]"
  },
  rose: {
    name: "🌸 Mèo Đào",
    container: "bg-[#FDF0F2] border-[#F5D6D8]",
    text: "text-[#632B30]",
    badge: "bg-[#632B30] text-[#FDF0F2] border-[#FDF0F2]",
    navBtn: "border-[#F5D6D8] bg-transparent text-[#632B30] hover:bg-[#F9E2E5]/70 hover:border-[#EDCCD2] transition-colors",
    activeItem: "bg-[#F9E2E5] text-[#632B30] font-bold",
    accentBorder: "border-[#EDCCD2] shadow-[0_0_12px_rgba(99,43,48,0.18)]",
    activeSelection: "bg-[#F9E2E5] border-[#EDCCD2] text-[#632B30]"
  }
}

export const KLEIN_BTN_THEME: Record<string, string> = {
  lam: "bg-[#E5EFF8] border-[#C5D8E9] hover:bg-[#D2E3F3] hover:border-[#669ACB] text-[#304B65]",
  light: "bg-[#F4EEE6] border-[#E5D8C8] hover:bg-[#EADBCE] text-[#5C3D2E]",
  dark: "bg-stone-850/80 border-stone-800 hover:bg-stone-800 text-[#efebe9]",
  sepia: "bg-[#EADBC8]/70 border-[#DEC4B0] hover:bg-[#DEC4B0] text-[#5C3D2E]",
  emerald: "bg-[#DDE6D5] border-[#C8D3BE] hover:bg-[#C8D3BE] text-[#3B4D31]",
  coffee: "bg-[#E0D2C8] border-[#D0BFAF] hover:bg-[#D0BFAF] text-[#4A3228]",
  rose: "bg-[#F9E2E5] border-[#F5D6D8] hover:bg-[#EDCCD2] text-[#632B30]",
}

export const POPUP_THEME_MAPPING: Record<string, any> = {
  lam: {
    container: "bg-[#F2F7FC] text-[#34495E] border-[#C5D8E9] shadow-[0_20px_50px_rgba(48,75,101,0.15)]",
    quote: "bg-[#E5EFF8]/70 border-[#C5D8E9]/60 text-[#304B65]/80",
    input: "border-[#C5D8E9] bg-[#F2F7FC] text-[#34495E] focus-visible:ring-[#669ACB]",
    text: "text-[#34495E]",
    button: "hover:bg-[#E5EFF8] text-[#304B65]",
    reactionBg: "bg-[#E5EFF8]/60 border-[#C5D8E9]/60",
    activeEmoji: "bg-[#669ACB] border-[#669ACB] text-white shadow-[0_0_15px_rgba(102,154,203,0.3)] scale-[1.03]",
    sendBtn: "bg-[#669ACB] hover:bg-[#4F83B7] text-white shadow-[0_4px_10px_rgba(102,154,203,0.18)]",
    close: "text-[#6D8298] hover:text-[#304B65]",
    fallback: "bg-[#E5EFF8] text-[#304B65]",
    activeBadge: "bg-[#F2F7FC] text-[#669ACB] border-[#C5D8E9]",
    inactiveBadge: "bg-[#E5EFF8]/60 text-[#6D8298] border-[#C5D8E9]/50",
    threadBorder: "border-[#C5D8E9]/80",
    imgBtn: "hover:bg-[#E5EFF8] hover:border-[#669ACB]",
    actionBtn: "text-[#6D8298] hover:text-[#304B65] hover:bg-[#669ACB]/10 active:bg-[#669ACB]/15",
    footprintText: "text-[#6D8298]/60 drop-shadow-[0_0_8px_rgba(48,75,101,0.2)]"
  },
  light: {
    container: "bg-[#FFFDFB] text-stone-900 border-stone-200/60 dark:border-stone-850",
    quote: "bg-[#F4EEE6]/50 border-[#E5D8C8]/40 text-stone-500",
    input: "border-stone-200 bg-[#FFFDFB] focus-visible:ring-amber-500",
    text: "text-stone-700 dark:text-stone-300",
    button: "hover:bg-[#F4EEE6] text-[#5C3D2E]",
    reactionBg: "bg-[#F4EEE6]/40 border-[#E5D8C8]/40",
    activeEmoji: "bg-[#8B5E3C] border-[#8B5E3C] text-white shadow-[0_0_15px_rgba(139,94,60,0.3)] scale-[1.03]",
    sendBtn: "bg-[#8B5E3C] hover:bg-[#5C3D2E] text-white shadow-[0_4px_10px_rgba(139,94,60,0.15)]",
    close: "text-stone-400 hover:text-stone-700 dark:hover:text-stone-200",
    fallback: "bg-[#F4EEE6] text-[#8B5E3C] dark:bg-stone-800 dark:text-[#EADBC8]",
    activeBadge: "bg-[#FFFDFB] text-[#8B5E3C] border-amber-200/20",
    inactiveBadge: "bg-[#F4EEE6] text-stone-500 border-stone-200/40",
    threadBorder: "border-stone-200/60",
    imgBtn: "hover:bg-[#F4EEE6] hover:border-stone-300",
    actionBtn: "text-stone-500 hover:text-stone-900 hover:bg-black/5 active:bg-black/10",
    footprintText: "text-stone-400 dark:text-stone-500 drop-shadow-[0_0_8px_rgba(168,162,158,0.3)]"
  },
  dark: {
    container: "bg-[#131110] border-stone-800 text-[#e7e5e4] shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
    quote: "bg-stone-950/40 border-stone-800 text-stone-400",
    input: "border-stone-800 bg-[#131110] focus-visible:ring-stone-700",
    text: "text-stone-300",
    button: "hover:bg-stone-800 text-stone-200",
    reactionBg: "bg-stone-950/40 border-stone-800",
    activeEmoji: "bg-[#EADBC8] border-[#EADBC8] text-stone-950 shadow-[0_0_15px_rgba(234,219,200,0.3)]",
    sendBtn: "bg-stone-800 hover:bg-stone-700 text-stone-100 shadow-[0_4px_10px_rgba(0,0,0,0.3)]",
    close: "text-[#e7e5e4]/50 hover:text-[#e7e5e4]",
    fallback: "bg-stone-800 text-[#EADBC8]",
    activeBadge: "bg-[#131110] text-[#EADBC8] border-stone-850",
    inactiveBadge: "bg-stone-800 text-stone-400 border-stone-800",
    threadBorder: "border-stone-800/60",
    imgBtn: "hover:bg-stone-800 hover:border-stone-750",
    actionBtn: "text-stone-400 hover:text-stone-100 hover:bg-white/10 active:bg-white/15",
    footprintText: "text-stone-500 drop-shadow-[0_0_8px_rgba(120,113,108,0.4)]"
  },
  sepia: {
    container: "bg-[#F4ECD8] text-[#5C3D2E] border-[#EADBC8] shadow-[0_20px_50px_rgba(92,61,46,0.15)]",
    quote: "bg-[#EADBC8]/30 border-[#EADBC8]/40 text-[#5C3D2E]/80",
    input: "border-[#EADBC8] bg-[#F4ECD8] focus-visible:ring-[#8B5E3C]",
    text: "text-[#5C3D2E]/90",
    button: "hover:bg-[#EADBC8] text-[#5C3D2E]",
    reactionBg: "bg-[#EADBC8]/30 border-[#EADBC8]/45",
    activeEmoji: "bg-[#8B5E3C] border-[#8B5E3C] text-white shadow-[0_0_15px_rgba(139,94,60,0.3)] scale-[1.03]",
    sendBtn: "bg-[#8B5E3C] hover:bg-[#5C3D2E] text-white shadow-[0_4px_10px_rgba(92,61,46,0.15)]",
    close: "text-[#5C3D2E]/50 hover:text-[#5C3D2E]",
    fallback: "bg-[#EADBC8]/40 text-[#5C3D2E]",
    activeBadge: "bg-[#F4ECD8] text-[#8B5E3C] border-[#DEC4B0]",
    inactiveBadge: "bg-[#EADBC8]/50 text-[#5C3D2E]/60 border-[#EADBC8]/40",
    threadBorder: "border-[#DEC4B0]/60",
    imgBtn: "hover:bg-[#EADBC8] hover:border-[#DEC4B0]",
    actionBtn: "text-[#5C3D2E]/60 hover:text-[#5C3D2E] hover:bg-[#5C3D2E]/10 active:bg-[#5C3D2E]/15",
    footprintText: "text-[#5C3D2E]/45 drop-shadow-[0_0_8px_rgba(92,61,46,0.25)]"
  },
  emerald: {
    container: "bg-[#EAEFE3] text-[#3B4D31] border-[#D2DAC3] shadow-[0_20px_50px_rgba(59,77,49,0.15)]",
    quote: "bg-[#DDE6D5]/40 border-[#D2DAC3]/40 text-[#3B4D31]/80",
    input: "border-[#D2DAC3] bg-[#EAEFE3] focus-visible:ring-[#3B4D31]",
    text: "text-[#3B4D31]/90",
    button: "hover:bg-[#DDE6D5] text-[#3B4D31]",
    reactionBg: "bg-[#DDE6D5]/40 border-[#D2DAC3]/45",
    activeEmoji: "bg-[#3B4D31] border-[#3B4D31] text-white shadow-[0_0_15px_rgba(59,77,49,0.3)] scale-[1.03]",
    sendBtn: "bg-[#3B4D31] hover:bg-[#2F3D27] text-white shadow-[0_4px_10px_rgba(59,77,49,0.15)]",
    close: "text-[#3B4D31]/50 hover:text-[#3B4D31]",
    fallback: "bg-[#DDE6D5] text-[#3B4D31]",
    activeBadge: "bg-[#EAEFE3] text-[#3B4D31] border-[#D2DAC3]/60",
    inactiveBadge: "bg-[#DDE6D5]/50 text-[#3B4D31]/60 border-[#DDE6D5]/40",
    threadBorder: "border-[#D2DAC3]/70",
    imgBtn: "hover:bg-[#DDE6D5] hover:border-[#C8D3BE]",
    actionBtn: "text-[#3B4D31]/60 hover:text-[#3B4D31] hover:bg-[#3B4D31]/10 active:bg-[#3B4D31]/15",
    footprintText: "text-[#3B4D31]/45 drop-shadow-[0_0_8px_rgba(59,77,49,0.25)]"
  },
  coffee: {
    container: "bg-[#F0E6DF] text-[#4A3228] border-[#DECAC0] shadow-[0_20px_50px_rgba(74,50,40,0.15)]",
    quote: "bg-[#E0D2C8]/40 border-[#DECAC0]/40 text-[#4A3228]/80",
    input: "border-[#DECAC0] bg-[#F0E6DF] focus-visible:ring-[#4A3228]",
    text: "text-[#4A3228]/90",
    button: "hover:bg-[#E0D2C8] text-[#4A3228]",
    reactionBg: "bg-[#E0D2C8]/40 border-[#DECAC0]/45",
    activeEmoji: "bg-[#4A3228] border-[#4A3228] text-white shadow-[0_0_15px_rgba(74,50,40,0.3)] scale-[1.03]",
    sendBtn: "bg-[#4A3228] hover:bg-[#38221A] text-white shadow-[0_4px_10px_rgba(74,50,40,0.15)]",
    close: "text-[#4A3228]/50 hover:text-[#4A3228]",
    fallback: "bg-[#E0D2C8] text-[#4A3228]",
    activeBadge: "bg-[#F0E6DF] text-[#4A3228] border-[#DECAC0]/60",
    inactiveBadge: "bg-[#E0D2C8]/50 text-[#4A3228]/60 border-[#E0D2C8]/40",
    threadBorder: "border-[#DECAC0]/70",
    imgBtn: "hover:bg-[#E0D2C8] hover:border-[#D0BFAF]",
    actionBtn: "text-[#4A3228]/60 hover:text-[#4A3228] hover:bg-[#4A3228]/10 active:bg-[#4A3228]/15",
    footprintText: "text-[#4A3228]/45 drop-shadow-[0_0_8px_rgba(74,50,40,0.25)]"
  },
  rose: {
    container: "bg-[#FDF0F2] text-[#632B30] border-[#F5D6D8] shadow-[0_20px_50px_rgba(99,43,48,0.15)]",
    quote: "bg-[#F9E2E5]/40 border-[#F5D6D8]/40 text-[#632B30]/80",
    input: "border-[#F5D6D8] bg-[#FDF0F2] focus-visible:ring-pink-400",
    text: "text-[#632B30]/90",
    button: "hover:bg-[#F9E2E5] text-[#632B30]",
    reactionBg: "bg-[#F9E2E5]/40 border-[#F5D6D8]/45",
    activeEmoji: "bg-[#632B30] border-[#632B30] text-white shadow-[0_0_15px_rgba(99,43,48,0.3)]",
    sendBtn: "bg-[#632B30] hover:bg-[#4F1A1F] text-white shadow-[0_4px_10px_rgba(99,43,48,0.15)]",
    close: "text-[#632B30]/50 hover:text-[#632B30]",
    fallback: "bg-[#F9E2E5] text-[#632B30]",
    activeBadge: "bg-[#FDF0F2] text-[#632B30] border-[#F5D6D8]/60",
    inactiveBadge: "bg-[#F9E2E5]/50 text-[#632B30]/60 border-[#F5D6D8]/40",
    threadBorder: "border-[#F5D6D8]/70",
    imgBtn: "hover:bg-[#F9E2E5] hover:border-[#EDCCD2]",
    actionBtn: "text-[#632B30]/60 hover:text-[#632B30] hover:bg-[#632B30]/10 active:bg-[#632B30]/15",
    footprintText: "text-[#632B30]/45 drop-shadow-[0_0_8px_rgba(99,43,48,0.25)]"
  }
}

export const KLEIN_STICKERS = [
  { id: 'blink', file: 'Kleinblink.jpg', label: 'Lấp lánh' },
  { id: 'canloi', file: 'Kleincanloi.jpg', label: 'Cạn lời' },
  { id: 'chamhoi', file: 'Kleinchamhoi.PNG', label: 'Chấm hỏi' },
  { id: 'ditu', file: 'Kleinditu.png', label: 'Bóc lịch' },
  { id: 'gaothet', file: 'Kleingaothet.jpg', label: 'Gào thét' },
  { id: 'ghichep', file: 'Kleinghichep.jpg', label: 'Ghi chép' },
  { id: 'gomo', file: 'Kleingomo.jpg', label: 'Gõ mõ tích đức' },
  { id: 'hoahong', file: 'Kleinhoahong.jpg', label: 'Tặng hoa hồng' },
  { id: 'khoc_nam', file: 'Kleinkhoc.jpg', label: 'Nằm khóc mệt mỏi' },
  { id: 'khoc_mat', file: 'Kleinkhoc.png', label: 'Mếu khóc' },
  { id: 'luoibieng', file: 'Kleinluoibieng.jpg', label: 'lười biếng' },
  { id: 'nghingo', file: 'Kleinnghingo.jpg', label: 'Nghi ngờ' },
  { id: 'xinan', file: 'Kleinxinan.jpg', label: 'Ăn chực' },
  { id: 'xuathon', file: 'Kleinxuathon.png', label: 'Xuất hồn' },
  { id: 'camon2', file: 'Kleincamon2.png', label: 'Cảm ơn 2' },
  { id: 'camon', file: 'Kleincamon.png', label: 'Cảm ơn' },
  { id: 'xoadau', file: 'Kleinxoadau.png', label: 'Xoa đầu' },
  { id: 'xulong', file: 'Kleinxulong.png', label: 'Xù lông' },
  { id: 'nungniu', file: 'Kleinnungniu.png', label: 'Nũng nịu' },
  { id: 'oeoe', file: 'Kleinoeoe.png', label: 'Oẹ oẹ' },
]