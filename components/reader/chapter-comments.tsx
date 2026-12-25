'use client'

import { SignInButton } from '@clerk/nextjs'
import { Loader2, X, Image as ImageIcon, MessageSquare } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PixelCommentIcon } from './pixel-comment-icon'
import { EmojiPicker, renderEmojiText } from './emoji-picker'
import { CommentReactions, useCommentReactions } from './comment-reactions'

interface ChapterCommentsProps {
  chapterComments: any[]
  isLoading: boolean
  isSending: boolean
  isUploadingCommentImg: boolean
  commentText: string
  setCommentText: (text: string) => void
  commentImgUrl: string
  setCommentImgUrl: (url: string) => void
  commentFileInputRef: React.RefObject<HTMLInputElement | null>
  handleCommentImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleStickerClick: (id: string) => void
  handleSendChapterComment: () => void
  userReactions: string[]
  sortedStickers: any[]
  parsedParagraphs: string[]
  editingCommentId: number | null
  editingCommentText: string
  setEditingCommentText: (text: string) => void
  handleStartCommentEdit: (id: number, text: string) => void
  handleSaveCommentEdit: (id: number) => void
  handleDeleteComment: (id: number) => void
  setEditingCommentId: (id: number | null) => void 
  isSignedIn: boolean
  myId: string
  guestName: string
  setGuestName: (name: string) => void
  user: any
  isAdmin: boolean
  POPUP_THEME_MAPPING: any
  readerTheme: string
  replyingToId: number | null
  setReplyingToId: (id: number | null) => void
  replyText: string
  setReplyText: (text: string) => void
  handleSendReply: (parentId: number) => void
  expandedCommentIds: number[]
  toggleExpanded: (id: number) => void
}

export function ChapterComments({
  chapterComments,
  isLoading,
  isSending,
  isUploadingCommentImg,
  commentText,
  setCommentText,
  commentImgUrl,
  setCommentImgUrl,
  commentFileInputRef,
  handleCommentImageUpload,
  handleSendChapterComment,
  sortedStickers,
  editingCommentId,
  editingCommentText,
  setEditingCommentText,
  handleStartCommentEdit,
  handleSaveCommentEdit,
  handleDeleteComment,
  setEditingCommentId, 
  isSignedIn,
  myId,
  guestName,
  setGuestName,
  user,
  isAdmin,
  POPUP_THEME_MAPPING,
  readerTheme,
  replyingToId,
  setReplyingToId,
  replyText,
  setReplyText,
  handleSendReply,
  expandedCommentIds,
  toggleExpanded,
}: ChapterCommentsProps) {
  const rootComments = chapterComments.filter(
    c => c.content && c.content !== '||DISCORD_REACTION||' && !c.content?.includes('||PARENT_ID||:')
  )

  const { reactions, toggle } = useCommentReactions(
    chapterComments.filter(c => c.id > 0 && c.content !== '||DISCORD_REACTION||').map(c => c.id)
  )

  const getReplies = (parentId: number) => {
    return chapterComments.filter(c => c.content?.includes(`||PARENT_ID||:${parentId}`))
  }

  const handleReplyClick = (id: number, userName: string) => {
    if (replyingToId === id) {
      setReplyingToId(null)
      setReplyText('')
    } else {
      setReplyingToId(id)
      setReplyText(`@${userName} `)
    }
  }

  return (
    <div className="mt-12 border-t border-dashed border-stone-200 dark:border-[#526FA8] pt-8 font-sans animate-fade-in">

      <div className="flex items-center gap-2 mb-6">
        <PixelCommentIcon dark={readerTheme === 'dark'} />
        <h3 className="font-serif font-bold text-lg">Bình luận chương ({rootComments.length})</h3>
      </div>

        <div className="space-y-2.5 mb-8">
          {!isSignedIn && (
            <div className="flex items-center gap-2">
              <Input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                maxLength={30}
                placeholder="Tên của bạn (để trống = Mèo nhỏ)"
                aria-label="Tên hiển thị"
                className={cn("h-8 flex-1 rounded-lg px-3 text-[11px] md:text-[11px] border", POPUP_THEME_MAPPING[readerTheme]?.input)}
              />
              <SignInButton mode="modal">
                <Button type="button" variant="outline" className={cn("h-8 shrink-0 rounded-lg px-3 text-[11px] font-bold", POPUP_THEME_MAPPING[readerTheme]?.input)}>
                  Đăng nhập
                </Button>
              </SignInButton>
            </div>
          )}
          {commentImgUrl && (
            <div className="relative inline-block mt-1">
              <div className="relative w-fit rounded-xl overflow-hidden border border-[#E5D8C8]">
                <img src={commentImgUrl} alt="Preview" className="block h-auto w-auto max-h-20 max-w-[160px]" />
              </div>
              <button onClick={() => setCommentImgUrl('')} className={cn("absolute -top-1.5 -right-1.5 rounded-full p-0.5 border shadow", POPUP_THEME_MAPPING[readerTheme]?.sendBtn)}>
                <X className="size-2.5" />
              </button>
            </div>
          )}

          <div className="flex gap-2 items-center">
            <input type="file" ref={commentFileInputRef} onChange={handleCommentImageUpload} accept="image/*" className="hidden" />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => commentFileInputRef.current?.click()}
              disabled={isUploadingCommentImg || isSending}
              className={cn(
                "h-10 w-10 shrink-0 rounded-full border transition-all duration-200", 
                POPUP_THEME_MAPPING[readerTheme]?.input, 
                POPUP_THEME_MAPPING[readerTheme]?.imgBtn
              )}
            >
              {isUploadingCommentImg ? <Loader2 className="size-4 animate-spin text-[#8B5E3C]" /> : <ImageIcon className="size-4 text-[#8B5E3C] dark:text-[#E5EEFF]" />}
            </Button>

            <EmojiPicker value={commentText} onChange={setCommentText} />
            <Input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Meo meo meo..."
              className={cn("h-10 rounded-full focus-visible:outline-none focus-visible:ring-1 px-4 text-xs flex-1 border", POPUP_THEME_MAPPING[readerTheme]?.input)}
              disabled={isSending}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChapterComment()}
            />
            <Button onClick={handleSendChapterComment} disabled={isSending || isUploadingCommentImg || (!commentText.trim() && !commentImgUrl)} className={cn("rounded-full h-10 px-5 text-xs font-bold transition-all", POPUP_THEME_MAPPING[readerTheme]?.sendBtn)}>
              {isSending ? <Loader2 className="size-3.5 animate-spin" /> : "Gửi"}
            </Button>
          </div>
        </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <Loader2 className="size-5 animate-spin text-[#8B5E3C]" />
            <span className="text-xs text-stone-400">Đang tải bình luận chương...</span>
          </div>
        ) : rootComments.length > 0 ? (
          <div className="space-y-4">
            {rootComments.map((comm) => {
              const idParts = (comm.sender_name || '').split(' ||USER_ID||:')
              const rawName = idParts[0] || 'Ẩn danh'
              const restParts = idParts[1] || ''
              const avatarParts = restParts.split(' ||AVATAR_URL||:')
              const commentUserId = avatarParts[0] || ''
              const displayAvatar = avatarParts[1] || ''

              const contentParts = (comm.content || '').split(' ||IMAGE_URL||:')
              const textPart = contentParts[0]
              const imgPart = contentParts[1]

              const isCommenterAdmin = commentUserId && commentUserId === process.env.NEXT_PUBLIC_ADMIN_ID

              const replies = getReplies(comm.id)
              const isExpanded = expandedCommentIds.includes(comm.id)

              return (
                <div key={comm.id} className="flex gap-2.5 items-start text-xs border-b border-stone-150/50 dark:border-[#526FA8] pb-4">
                  {displayAvatar ? (
                    <img loading="lazy" decoding="async" src={displayAvatar} alt={rawName} className="size-8 rounded-full object-cover shrink-0 border border-stone-200 dark:border-[#4A5FA8] shadow-sm" />
                  ) : (
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-full font-bold shrink-0 text-xs border border-stone-200/20", POPUP_THEME_MAPPING[readerTheme]?.fallback)}>
                      {rawName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1 space-y-1 text-left">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-stone-900 dark:text-[#E5EEFF]">{rawName}</span>
                        
                        {isCommenterAdmin && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-cute-comfortaa font-bold bg-gradient-to-r from-rose-100 to-amber-100 dark:from-rose-950/40 dark:to-[#111B3A] border border-rose-200/40 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)] dark:shadow-[0_0_15px_rgba(244,63,94,0.3)] scale-90 origin-left select-none">
                            ⋆. ˚࿔ Chủ nhà 𝜗𝜚˚⋆
                          </span>
                        )}

                        {comm.paragraph_index !== -1 && (
                          <span className="text-[9px] bg-stone-100 dark:bg-[#1D2D55] px-1.5 py-0.5 rounded text-stone-500 font-medium select-none">Đoạn {comm.paragraph_index + 1}</span>
                        )}
                      </div>
                      <span className={cn("text-[9px]", POPUP_THEME_MAPPING[readerTheme]?.mutedText)}>{new Date(comm.created_at).toLocaleDateString('vi-VN')}</span>
                    </div>

                    {editingCommentId === comm.id ? (
                      <Input
                        value={editingCommentText}
                        onChange={(e) => setEditingCommentText(e.target.value)}
                        className="h-8.5 text-xs rounded-full border-stone-250 w-full mt-1 bg-transparent px-3 text-stone-800 dark:text-[#D6E2FA]"
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCommentEdit(comm.id)}
                      />
                    ) : (
                      <p className="text-stone-600 dark:text-[#A8B8D6] leading-normal text-[11.5px] whitespace-pre-line">{renderEmojiText(textPart)}</p>
                    )}

                    {imgPart && (
                      <div className="relative mt-2 w-fit max-w-full rounded-lg overflow-hidden border border-stone-200 dark:border-[#526FA8] shadow-sm cursor-zoom-in">
                        <img src={imgPart} alt="Ảnh đính kèm" className="block h-auto w-auto max-w-full sm:max-w-[240px] max-h-60" onClick={() => window.open(imgPart, '_blank')} />
                      </div>
                    )}

                    {/* 🌟 NÚT ACTION CỦA BÌNH LUẬN GỐC ĐÃ ĐƯỢC ĐỒNG BỘ THEME */}
                    <div className="flex flex-wrap gap-1 text-[10px] mt-1.5 select-none font-bold -ml-2">
                      {editingCommentId === comm.id ? (
                        <>
                          <button onClick={() => handleSaveCommentEdit(comm.id)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Lưu</button>
                          <button onClick={() => setEditingCommentId(null)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Hủy</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handleReplyClick(comm.id, rawName)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Phản hồi</button>
                          <CommentReactions data={reactions[comm.id]} onToggle={(s) => toggle(comm.id, s)} buttonClassName={POPUP_THEME_MAPPING[readerTheme]?.actionBtn} theme={POPUP_THEME_MAPPING[readerTheme]} />
                          {(isAdmin || (!!myId && myId === commentUserId)) && (
                            <>
                              <button onClick={() => handleStartCommentEdit(comm.id, textPart)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Sửa</button>
                              <button onClick={() => handleDeleteComment(comm.id)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Xóa</button>
                            </>
                          )}
                        </>
                      )}
                    </div>

                    {replyingToId === comm.id && (
                      <div className="mt-2.5 flex gap-2 max-w-md items-center animate-in slide-in-from-top-1 duration-150">
                        <EmojiPicker value={replyText} onChange={setReplyText} />
                        <Input
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Phản hồi ${rawName}...`}
                          className={cn("h-8 rounded-full text-xs px-3.5 border focus-visible:ring-0", POPUP_THEME_MAPPING[readerTheme]?.input)}
                          disabled={isSending}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendReply(comm.id)}
                        />
                        <Button onClick={() => handleSendReply(comm.id)} disabled={isSending || !replyText.trim()} size="sm" className={cn("h-8 rounded-full text-[10px] font-bold px-3", POPUP_THEME_MAPPING[readerTheme]?.sendBtn)}>
                          {isSending ? <Loader2 className="size-3 animate-spin" /> : "Gửi"}
                        </Button>
                      </div>
                    )}

                    {replies.length > 0 && (
                      <div className="mt-2 text-left">
                        {/* NÚT XEM PHẢN HỒI ĐÃ ĐƯỢC ĐỒNG BỘ THEME */}
                        <button onClick={() => toggleExpanded(comm.id)} className={cn("flex items-center gap-1.5 text-[10px] px-2 py-1 -ml-2 rounded-[6px] transition-all duration-200 font-bold", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>
                          <span>₍^•⩊•^₎Ⳋ</span> {isExpanded ? "Ẩn phản hồi" : `Xem ${replies.length} phản hồi`}
                        </button>

                        {isExpanded && (
                          <div className={cn("space-y-3.5 pl-4 border-l-2 mt-2.5", POPUP_THEME_MAPPING[readerTheme]?.threadBorder || "border-stone-200")}>
                            {replies.map((reply) => {
                              const rIdParts = (reply.sender_name || '').split(' ||USER_ID||:')
                              const rRawName = rIdParts[0] || 'Ẩn danh'
                              const rCommentUserId = (rIdParts[1] || '').split(' ||AVATAR_URL||:')[0] || ''
                              const rDisplayAvatar = (rIdParts[1] || '').split(' ||AVATAR_URL||:')[1] || ''
                              const rTextPart = (reply.content || '').split(' ||PARENT_ID||:')[0]

                              const isReplyCommenterAdmin = rCommentUserId && rCommentUserId === process.env.NEXT_PUBLIC_ADMIN_ID

                              return (
                                <div key={reply.id} className="flex gap-2 items-start">
                                  {rDisplayAvatar ? (
                                    <img loading="lazy" decoding="async" src={rDisplayAvatar} alt={rRawName} className="size-6 rounded-full object-cover shrink-0 border" />
                                  ) : (
                                    <div className={cn("flex h-6 w-6 items-center justify-center rounded-full font-bold shrink-0 text-[10px]", POPUP_THEME_MAPPING[readerTheme]?.fallback)}>
                                      {rRawName.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="flex-1 space-y-0.5">
                                    <div className="flex justify-between items-center">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-stone-800 dark:text-[#A8B8D6]">{rRawName}</span>
                                        
                                        {isReplyCommenterAdmin && (
                                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-cute-comfortaa font-bold bg-gradient-to-r from-rose-100 to-amber-100 dark:from-rose-950/40 dark:to-[#111B3A] border border-rose-200/40 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)] dark:shadow-[0_0_15px_rgba(244,63,94,0.3)] scale-[0.85] origin-left select-none">
                                            ⋆. ˚࿔ Chủ nhà 𝜗𝜚˚⋆
                                          </span>
                                        )}
                                      </div>
                                      <span className={cn("text-[8px]", POPUP_THEME_MAPPING[readerTheme]?.mutedText)}>{new Date(reply.created_at).toLocaleDateString('vi-VN')}</span>
                                    </div>
                                    {editingCommentId === reply.id ? (
                                      <Input
                                        value={editingCommentText}
                                        onChange={(e) => setEditingCommentText(e.target.value)}
                                        className="h-8 text-xs rounded-full border-stone-250 w-full bg-transparent px-3 text-stone-800 dark:text-[#D6E2FA]"
                                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCommentEdit(reply.id)}
                                      />
                                    ) : (
                                      <p className="text-stone-600 dark:text-[#A8B8D6] leading-normal text-[11px]">{renderEmojiText(rTextPart)}</p>
                                    )}

                                    {/* 🌟 NÚT ACTION CỦA PHẢN HỒI CON ĐÃ ĐƯỢC ĐỒNG BỘ THEME */}
                                    <div className="flex flex-wrap gap-1 text-[10px] mt-1 select-none font-bold -ml-2">
                                      {editingCommentId === reply.id ? (
                                        <>
                                          <button onClick={() => handleSaveCommentEdit(reply.id)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Lưu</button>
                                          <button onClick={() => setEditingCommentId(null)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Hủy</button>
                                        </>
                                      ) : (
                                        <>
                                          <button onClick={() => handleReplyClick(reply.id, rRawName)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Phản hồi</button>
                                          <CommentReactions data={reactions[reply.id]} onToggle={(s) => toggle(reply.id, s)} buttonClassName={POPUP_THEME_MAPPING[readerTheme]?.actionBtn} theme={POPUP_THEME_MAPPING[readerTheme]} />
                                          {(isAdmin || (!!myId && myId === rCommentUserId)) && (
                                            <>
                                              <button onClick={() => handleStartCommentEdit(reply.id, rTextPart)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Sửa</button>
                                              <button onClick={() => handleDeleteComment(reply.id)} className={cn("px-2 py-1 rounded-[6px] transition-all duration-200", POPUP_THEME_MAPPING[readerTheme]?.actionBtn)}>Xóa</button>
                                            </>
                                          )}
                                        </>
                                      )}
                                    </div>

                                    {/* Khung nhập phản hồi con lồng nhau */}
                                    {replyingToId === reply.id && (
                                      <div className="mt-2 flex gap-2 max-w-md items-center animate-in slide-in-from-top-1 duration-150">
                                        <EmojiPicker value={replyText} onChange={setReplyText} />
                                        <Input
                                          value={replyText}
                                          onChange={(e) => setReplyText(e.target.value)}
                                          placeholder={`Phản hồi ${rRawName}...`}
                                          className={cn("h-8 rounded-full text-xs px-3.5 border focus-visible:ring-0", POPUP_THEME_MAPPING[readerTheme]?.input)}
                                          disabled={isSending}
                                          onKeyDown={(e) => e.key === 'Enter' && handleSendReply(comm.id)}
                                        />
                                        <Button onClick={() => handleSendReply(comm.id)} disabled={isSending || !replyText.trim()} size="sm" className={cn("h-8 rounded-full text-[10px] font-bold px-3", POPUP_THEME_MAPPING[readerTheme]?.sendBtn)}>
                                          {isSending ? <Loader2 className="size-3 animate-spin" /> : "Gửi"}
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-stone-400 italic">Chưa có bình luận nào cho chương này.</div>
        )}
      </div>
    </div>
  )
}