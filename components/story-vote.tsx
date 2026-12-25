'use client'

import { useUser } from '@clerk/nextjs'
import { VoteButton } from '@/components/star-vote'

export function StoryVote({ storySlug, initial }: { storySlug: string; initial: { votes: number; voted: boolean } }) {
  const { user } = useUser()
  // key theo tài khoản để đăng nhập xong hiện đúng trạng thái
  return <VoteButton key={user?.id || 'guest'} storySlug={storySlug} chapterNumber={0} initial={initial} activeClassName="text-[#0284c7] dark:text-[#83CFFF]" />
}
