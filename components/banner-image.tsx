'use client'

import { useState } from 'react'
import Image from 'next/image'

// Ảnh dự phòng khi /anaxa.png không tải được: dùng lại cảnh đêm của web
const FALLBACK = '/galaxy/moon-landscape.svg'

export function BannerImage() {
  const [failed, setFailed] = useState(false)

  return (
    <Image
      src={failed ? FALLBACK : '/anaxa.png'}
      alt="Cover Banner"
      fill
      priority
      sizes="(max-width: 1024px) 100vw, 976px"
      className={failed ? 'object-cover object-bottom bg-gradient-to-b from-[#111B3A] to-[#3f528c]' : 'object-cover object-[65%_8%]'}
      onError={() => setFailed(true)}
    />
  )
}
