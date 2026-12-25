'use client'

import { useEffect, useState, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useTheme } from 'next-themes'
import { List, Edit, Loader2, Upload, Image as ImageIconLucide, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/components/favorites-provider'
import type { Chapter, Story } from '@/lib/stories'

import { FONT_MAPPING, THEME_MAPPING, KLEIN_BTN_THEME, POPUP_THEME_MAPPING, KLEIN_STICKERS, DEFAULT_LIGHT_READER_THEME } from './reader-constants'
import { ReaderNav } from './reader-nav'
import { ReaderToolbar } from './reader-toolbar'
import { AdminEditor } from './admin-editor'
import { ParagraphComments } from './paragraph-comments'
import { PixelCommentIcon } from './pixel-comment-icon'
import { ChapterComments } from './chapter-comments'
import { ChapterStats, type ChapterStatsData } from './chapter-stats'

import { updateChapterContent, uploadImage, uploadCommentImage } from '@/app/actions/admin'
import { 
  getParagraphComments, 
  addParagraphComment, 
  deleteParagraphComment, 
  updateParagraphComment, 
  getChapterParagraphCommentCounts, 
  getChapterAllComments,
  getMyGuestId 
} from '@/app/actions/paragraph-comments'
import { cn } from '@/lib/utils'

function countWords(html: string) {
  const cleanText = html.replace(/<\/?[^>]+(>|$)/g, "").trim()
  return cleanText === "" ? 0 : cleanText.split(/\s+/).length
}

export function ChapterReader({
  story,
  chapter,
  isAdmin,
  chapterStats,
}: {
  story: Story
  chapter: Chapter
  isAdmin: boolean
  chapterStats: ChapterStatsData
}) {
  const { theme, setTheme } = useTheme()
  const { recordReading } = useApp()
  const { user, isSignedIn } = useUser()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const commentFileInputRef = useRef<HTMLInputElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const savedRangeRef = useRef<Range | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(chapter.title)
  const [editText, setEditText] = useState('')
  const [editorHtml, setEditorHtml] = useState('') 
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [fontSize, setFontSize] = useState<number>(18)
  const [fontFamily, setFontFamily] = useState<string>('serif')
  const [lineHeight, setLineHeight] = useState<string>('normal')
  const [containerWidth, setContainerWidth] = useState<string>('xl')
  const [readerTheme, setReaderTheme] = useState<string>(DEFAULT_LIGHT_READER_THEME)
  const [mounted, setMounted] = useState(false)

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [paraCommentOpen, setParaCommentOpen] = useState(false)
  const [activeParaIndex, setActiveParaIndex] = useState<number>(0)
  const [activeParaText, setActiveParaText] = useState<string>('')
  const [paraComments, setParaComments] = useState<any[]>([])
  const [isLoadingComments, setIsLoadingComments] = useState(false)
  const [isSending, setIsSending] = useState(false)
  
  const [commentText, setCommentText] = useState('')
  const [commentImgUrl, setCommentImgUrl] = useState('')
  const [isUploadingCommentImg, setIsUploadingCommentImg] = useState(false)

  const [editingCommentId, setEditingCommentId] = useState<number | null>(null)
  const [editingCommentText, setEditingCommentText] = useState('')

  const [replyingToId, setReplyingToId] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [expandedCommentIds, setExpandedCommentIds] = useState<number[]>([])

  const [chapterComments, setChapterComments] = useState<any[]>([])
  const [isLoadingChapterComments, setIsLoadingChapterComments] = useState(false)
  const [chapterCommentText, setChapterCommentText] = useState('')
  const [chapterCommentImgUrl, setChapterCommentImgUrl] = useState('')
  const [isUploadingChapterCommentImg, setIsUploadingChapterCommentImg] = useState(false)
  const [chapterReplyingToId, setChapterReplyingToId] = useState<number | null>(null)
  const [chapterReplyText, setChapterReplyText] = useState('')
  const [chapterExpandedCommentIds, setChapterExpandedCommentIds] = useState<number[]>([])
  const chapterCommentFileInputRef = useRef<HTMLInputElement>(null)

  const [liveWordCount, setLiveWordCount] = useState(0)
  const [isZenEditing, setIsZenEditing] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [history, setHistory] = useState<{ timestamp: number; title: string; content: string; wordCount: number }[]>([])
  const [historyOpen, setHistoryOpen] = useState(false)

  const [paraCommentCounts, setParaCommentCounts] = useState<Record<number, number>>({})

  // Khách: tên hiển thị (nhớ trên máy) và mã khách để sửa / xóa bình luận của mình
  const [guestName, setGuestName] = useState('')
  const [guestId, setGuestId] = useState('')
  const myId: string = user?.id || guestId

  useEffect(() => {
    try { setGuestName(localStorage.getItem('reader-guest-name') || '') } catch {}
    getMyGuestId().then((id) => setGuestId(id || '')).catch(() => {})
  }, [])

  const changeGuestName = (name: string) => {
    setGuestName(name)
    try { localStorage.setItem('reader-guest-name', name) } catch {}
  }

  // Cùng định dạng sender_name cho mọi bình luận; máy chủ tự gắn mã người gửi
  const buildSenderName = () => {
    if (!user) return guestName.trim()
    const base = `${user.fullName || user.username || 'Độc giả'} ||USER_ID||:${user.id}`
    return user.imageUrl ? `${base} ||AVATAR_URL||:${user.imageUrl}` : base
  }

  // Cookie khách được tạo ở lần gửi đầu tiên
  const refreshGuestId = () => {
    if (!user) getMyGuestId().then((id) => setGuestId(id || '')).catch(() => {})
  }

  const [contextMenuVisible, setContextMenuVisible] = useState(false)
  const [contextMenuPosition, setContextMenuPosition] = useState({ top: 0, left: 0 })

  const total = story.chapters.length
  const hasPrev = chapter.number > 1
  const hasNext = chapter.number < total
  const isLam = readerTheme === 'lam'

  // Tải trước chương kế tiếp / chương trước để bấm sang là vào ngay
  useEffect(() => {
    if (hasNext) router.prefetch(`/truyen/${story.slug}/${chapter.number + 1}`)
    if (hasPrev) router.prefetch(`/truyen/${story.slug}/${chapter.number - 1}`)
  }, [router, story.slug, chapter.number, hasNext, hasPrev])

  useEffect(() => {
    recordReading(story.slug, chapter.number)
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
    setIsEditing(false)
    setSettingsOpen(false)
    setParaCommentOpen(false)
    setHistoryOpen(false)
    setEditingCommentId(null)
    setReplyingToId(null)
    setChapterReplyingToId(null)
    savedRangeRef.current = null
  }, [story.slug, chapter.number])

  const loadCommentCounts = async () => {
    try {
      const counts = await getChapterParagraphCommentCounts(story.slug, chapter.number)
      const countsMap: Record<number, number> = {}
      counts.forEach(row => { countsMap[row.paragraph_index] = row.comment_count })
      setParaCommentCounts(countsMap)
    } catch (err) {}
  }

  const loadChapterComments = async () => {
    setIsLoadingChapterComments(true)
    try {
      const list = await getChapterAllComments(story.slug, chapter.number)
      setChapterComments(list || [])
    } catch (err) {
      console.error("Lỗi nạp bình luận chương:", err)
    } finally {
      setIsLoadingChapterComments(false)
    }
  }

  useEffect(() => { loadCommentCounts(); loadChapterComments() }, [story.slug, chapter.number])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const savedFontSize = window.localStorage.getItem('qt_fontsize')
    if (savedFontSize) setFontSize(Number(savedFontSize))
    const savedFontFamily = window.localStorage.getItem('qt_fontfamily')
    if (savedFontFamily) setFontFamily(savedFontFamily)
    const savedLineHeight = window.localStorage.getItem('qt_lineheight')
    if (savedLineHeight) setLineHeight(savedLineHeight)
    const savedContainerWidth = window.localStorage.getItem('qt_containerwidth')
    if (savedContainerWidth) setContainerWidth(savedContainerWidth)
    const savedReaderTheme = window.localStorage.getItem('qt_readertheme')
    if (savedReaderTheme) {
      if (savedReaderTheme === 'light' && !window.localStorage.getItem('qt_readertheme_v2')) {
        setReaderTheme(DEFAULT_LIGHT_READER_THEME)
        window.localStorage.setItem('qt_readertheme', DEFAULT_LIGHT_READER_THEME)
      } else if (THEME_MAPPING[savedReaderTheme]) {
        setReaderTheme(savedReaderTheme)
      }
    }
    window.localStorage.setItem('qt_readertheme_v2', '1')
    setMounted(true)
  }, [setTheme])

  useEffect(() => {
    if (!mounted) return
    if (theme === 'dark') {
      if (readerTheme !== 'dark') {
        setReaderTheme('dark')
        window.localStorage.setItem('qt_readertheme', 'dark')
      }
    } else if (theme === 'light') {
      if (readerTheme === 'dark') {
        setReaderTheme(DEFAULT_LIGHT_READER_THEME)
        window.localStorage.setItem('qt_readertheme', DEFAULT_LIGHT_READER_THEME)
      }
    }
  }, [theme, mounted, readerTheme])

  // 🌟 ĐỒNG BỘ MÀU NỀN TOÀN TRANG (BODY) KHI BẬT THEME MÈO LAM (CHỐNG LỘ MÀU KEM KHI CUỘN)
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (readerTheme === 'lam') {
      document.body.style.backgroundColor = '#DCEAF6'
    } else {
      document.body.style.backgroundColor = ''
    }
    return () => {
      document.body.style.backgroundColor = ''
    }
  }, [readerTheme])

  const changeFontSize = (newSize: number) => {
    setFontSize(newSize)
    if (typeof window !== 'undefined') window.localStorage.setItem('qt_fontsize', String(newSize))
  }

  const changeFontFamily = (newFamily: string) => {
    setFontFamily(newFamily)
    if (typeof window !== 'undefined') window.localStorage.setItem('qt_fontfamily', newFamily)
  }

  const changeLineHeight = (newLineHeight: string) => {
    setLineHeight(newLineHeight)
    if (typeof window !== 'undefined') window.localStorage.setItem('qt_lineheight', newLineHeight)
  }

  const changeContainerWidth = (newWidth: string) => {
    setContainerWidth(newWidth)
    if (typeof window !== 'undefined') window.localStorage.setItem('qt_containerwidth', newWidth)
  }

  const changeReaderTheme = (newTheme: string) => {
    setReaderTheme(newTheme)
    if (typeof window !== 'undefined') window.localStorage.setItem('qt_readertheme', newTheme)
    if (newTheme === 'dark') setTheme('dark')
    else setTheme('light')
  }

  useEffect(() => {
    if (isEditing && editorRef.current) { editorRef.current.innerHTML = editText }
  }, [isEditing, editText])

  useEffect(() => {
    if (!isEditing) return
    const draftKey = `draft_${story.slug}_${chapter.number}`
    safeSetItem(draftKey, JSON.stringify({ title: editTitle, content: editorHtml }))
    if (!editorHtml && !editTitle) return
    setSaveStatus('saving')
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await updateChapterContent(story.slug, chapter.number, editorHtml, editTitle)
        if (res.success) {
          setSaveStatus('saved')
          saveToHistory(editTitle, editorHtml)
        } else {
          setSaveStatus('error')
        }
      } catch (error) {
        setSaveStatus('error')
      }
    }, 2000)
    return () => clearTimeout(delayDebounceFn)
  }, [editTitle, editorHtml, isEditing, story.slug, chapter.number])

  const trySetItem = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value)
      return true
    } catch {
      return false
    }
  }

  // Nếu vẫn đầy: xóa lịch sử của các chương khác rồi thử lại
  const safeSetItem = (key: string, value: string) => {
    if (trySetItem(key, value)) return true
    Object.keys(localStorage)
      .filter((k) => k.startsWith('history_') && k !== key)
      .forEach((k) => localStorage.removeItem(k))
    return trySetItem(key, value)
  }

  const saveToHistory = (title: string, content: string) => {
    const historyKey = `history_${story.slug}_${chapter.number}`
    const wCount = countWords(content)
    const existingHistoryRaw = localStorage.getItem(historyKey)
    let currentHistory = []
    if (existingHistoryRaw) {
      try { currentHistory = JSON.parse(existingHistoryRaw) } catch (e) {}
    }
    if (currentHistory.length > 0 && currentHistory[0].content === content) return
    const newVersion = { timestamp: Date.now(), title, content, wordCount: wCount }
    const updatedHistory = [newVersion, ...currentHistory].slice(0, 15)
    // Bộ nhớ đầy thì bớt dần bản cũ, không để lỗi làm hỏng trình soạn thảo
    let count = updatedHistory.length
    while (count > 1 && !trySetItem(historyKey, JSON.stringify(updatedHistory.slice(0, count)))) count--
    if (count === 1) safeSetItem(historyKey, JSON.stringify(updatedHistory.slice(0, 1)))
    setHistory(updatedHistory.slice(0, count))
  }

  const startEditing = () => {
    setEditTitle(chapter.title)
    const isRawText = chapter.content && chapter.content.length > 0 && !chapter.content[0].trim().startsWith('<')
    let initialHtml = ''
    if (isRawText) {
      initialHtml = (chapter.content || []).map(p => `<p class="mb-5 text-pretty">${p}</p>`).join('')
    } else {
      initialHtml = (chapter.content || []).join('')
    }

    setEditText(initialHtml)
    setEditorHtml(initialHtml)
    setLiveWordCount(countWords(initialHtml))

    const draftKey = `draft_${story.slug}_${chapter.number}`
    const savedDraft = typeof window !== 'undefined' ? localStorage.getItem(draftKey) : null
    if (savedDraft) {
      try {
        const { dTitle, dContent } = JSON.parse(savedDraft)
        if (dContent && dContent !== initialHtml && confirm("Hệ thống phát hiện có bản nháp tự động chưa được lưu lên máy chủ từ lần soạn thảo trước. Bạn có muốn phục hồi không?")) {
          setEditTitle(dTitle); setEditText(dContent); setEditorHtml(dContent); setLiveWordCount(countWords(dContent))
          initialHtml = dContent
        }
      } catch (e) {}
    }

    const historyKey = `history_${story.slug}_${chapter.number}`
    const savedHistory = typeof window !== 'undefined' ? localStorage.getItem(historyKey) : null
    if (savedHistory) {
      try { setHistory(JSON.parse(savedHistory)) } catch (e) {}
    } else {
      saveToHistory(chapter.title, initialHtml)
    }

    setIsEditing(true)
  }

  const handleRestoreVersion = (version: any) => {
    const timeStr = new Date(version.timestamp).toLocaleTimeString('vi-VN') + ' - ' + new Date(version.timestamp).toLocaleDateString('vi-VN')
    if (confirm(`Bạn có chắc chắn muốn khôi phục nội dung chương về phiên bản lúc ${timeStr} không?`)) {
      setEditTitle(version.title)
      setEditText(version.content)
      setEditorHtml(version.content)
      setLiveWordCount(version.wordCount)
      if (editorRef.current) editorRef.current.innerHTML = version.content
      setHistoryOpen(false)
    }
  }

  const handleTTS = () => {
    if (typeof window === 'undefined') return
    const synth = window.speechSynthesis
    if (!synth) {
      alert("Trình duyệt không hỗ trợ TTS.")
      return
    }
    if (synth.speaking) {
      if (synth.paused) { synth.resume(); setIsSpeaking(true) }
      else { synth.pause(); setIsSpeaking(false) }
      return
    }
    const readerBody = document.getElementById('reader-body')
    if (!readerBody) return
    const utterance = new SpeechSynthesisUtterance(readerBody.innerText)
    const viVoice = synth.getVoices().find(v => v.lang.toLowerCase().replace('_', '-').includes('vi'))
    if (viVoice) {
      utterance.voice = viVoice
    } else {
      utterance.lang = 'vi-VN'
    }
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    synth.speak(utterance)
    setIsSpeaking(true)
  }

  function goTo(n: number) {
    router.push(`/truyen/${story.slug}/${n}`)
  }

  const handleSave = async () => {
    setIsSaving(true)
    const editor = editorRef.current
    if (editor) {
      cleanMarker()
      const finalHtml = editor.innerHTML
      const res = await updateChapterContent(story.slug, chapter.number, finalHtml, editTitle)
      if (res.success) {
        localStorage.removeItem(`draft_${story.slug}_${chapter.number}`)
        saveToHistory(editTitle, finalHtml)
        setIsEditing(false); setIsZenEditing(false); router.refresh()
      } else alert("Lỗi khi lưu: " + res.error)
    }
    setIsSaving(false)
  }

  function saveCursorPosition() {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange()
    }
  }

  function restoreCursorPosition() {
    const editor = editorRef.current
    if (editor) {
      editor.focus()
      if (savedRangeRef.current) {
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(savedRangeRef.current)
      }
    }
  }

  function handleSelection() {
    if (!isEditing) return
    saveCursorPosition()
  }

  function handleContextMenu(e: React.MouseEvent) {
    if (!isEditing) return
    e.preventDefault()
    saveCursorPosition()
    setContextMenuPosition({ top: e.clientY, left: e.clientX })
    setContextMenuVisible(true)
  }

  function cleanMarker() {
    const marker = document.getElementById('MAGIC_MARKER')
    if (marker) {
      marker.remove()
      const editor = editorRef.current
      if (editor) {
        setEditText(editor.innerHTML)
        setEditorHtml(editor.innerHTML)
      }
    }
  }

  function executeCommand(command: string, value: string = '') {
    const editor = editorRef.current
    if (!editor) return

    if (command === 'insertImage') {
      const placeholder = document.getElementById('img-temp-placeholder')
      if (placeholder) {
        placeholder.outerHTML = `<br/><br/><img src="${value}" class="max-w-full mx-auto rounded-xl my-6 shadow-md" /><br/><br/>`
      } else {
        editor.focus()
        editor.innerHTML += `<br/><br/><img src="${value}" class="max-w-full mx-auto rounded-xl my-6 shadow-md" /><br/><br/>`
      }
    } else {
      document.execCommand(command, false, value)
    }

    setEditText(editor.innerHTML)
    setEditorHtml(editor.innerHTML)
    setLiveWordCount(countWords(editor.innerHTML))
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) { cleanMarker(); return }
    if (file.size > 5 * 1024 * 1024) { alert("Ảnh quá nặng (vượt quá 5MB)!"); cleanMarker(); return }

    setIsUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = (event) => {
        const base64Url = event.target?.result as string         
        const editor = editorRef.current
        const marker = document.getElementById('MAGIC_MARKER')
        
        if (marker) marker.outerHTML = `<br/><br/><img src="${base64Url}" class="max-w-full mx-auto rounded-xl my-6 shadow-md" /><br/><br/>`
        else if (editor) editor.innerHTML += `<br/><br/><img src="${base64Url}" class="max-w-full mx-auto rounded-xl my-6 shadow-md" /><br/><br/>`

        if (editor) {
          setEditText(editor.innerHTML)
          setEditorHtml(editor.innerHTML)
          setLiveWordCount(countWords(editor.innerHTML))
        }
        setIsUploading(false)
      }
      reader.onerror = () => { alert("Lỗi khi đọc file!"); cleanMarker(); setIsUploading(false) }
      reader.readAsDataURL(file)
    } catch (error) {
      alert("Sự cố tải ảnh!")
      cleanMarker(); setIsUploading(false)
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleEditorInput = (html: string) => {
    setEditorHtml(html)
    setLiveWordCount(countWords(html))
  }

  const handleSendParaComment = async () => {
    const dbSenderName = buildSenderName()
    const textToSend = commentText.trim()
    if (!textToSend && !commentImgUrl) { alert("Vui lòng nhập bình luận!"); return }
    setIsSending(true)
    const dbContent = commentImgUrl ? `${textToSend} ||IMAGE_URL||:${commentImgUrl}` : textToSend
    try {
      const res = await addParagraphComment(story.slug, chapter.number, activeParaIndex, dbSenderName, dbContent)
      if (res.success) {
        setCommentText(''); setCommentImgUrl('')
        refreshGuestId()
        const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
        setParaComments(list); loadCommentCounts()
      } else alert("Lỗi gửi bình luận: " + res.error)
    } finally { setIsSending(false) }
  }

  const handleSendChapterComment = async () => {
    const textToSend = chapterCommentText.trim()
    if (!textToSend && !chapterCommentImgUrl) return

    setIsSending(true)
    const dbSenderName = buildSenderName()

    const dbContent = chapterCommentImgUrl ? `${textToSend} ||IMAGE_URL||:${chapterCommentImgUrl}` : textToSend

    try {
      const res = await addParagraphComment(story.slug, chapter.number, -1, dbSenderName, dbContent, undefined)
      if (res.success) {
        setChapterCommentText('')
        refreshGuestId()
        setChapterCommentImgUrl('')
        loadChapterComments()
        loadCommentCounts()
      } else alert("Lỗi: " + res.error)
    } catch (e) { console.error(e) } finally { setIsSending(false) }
  }

  const handleChapterStickerClick = async (stickerId: string) => {
    if (!isSignedIn || !user) { alert("Vui lòng đăng nhập!"); return }
    const previousComments = [...chapterComments]
    const isSelected = chapterUserReactions.includes(stickerId)
    let updatedComments = [...chapterComments]

    if (isSelected) {
      updatedComments = updatedComments.filter(comm => {
        const idParts = (comm.sender_name || '').split(' ||USER_ID||:')
        return !((idParts[1] || '').split(' ||AVATAR_URL||:')[0] === user.id && comm.reaction === stickerId && comm.paragraph_index === -1)
      })
    } else {
      updatedComments.push({
        id: -Date.now(),
        sender_name: `${user.fullName || user.username} ||USER_ID||:${user.id} ||AVATAR_URL||:${user.imageUrl}`,
        content: '||DISCORD_REACTION||',
        reaction: stickerId,
        paragraph_index: -1,
        created_at: new Date().toISOString()
      })
    }
    setChapterComments(updatedComments)

    try {
      const existing = previousComments.find(comm => {
        const idParts = (comm.sender_name || '').split(' ||USER_ID||:')
        return (idParts[1] || '').split(' ||AVATAR_URL||:')[0] === user.id && comm.reaction === stickerId && comm.paragraph_index === -1
      })
      if (existing) {
        const res = await deleteParagraphComment(existing.id)
        if (!res.success) { setChapterComments(previousComments); alert("Lỗi: " + res.error) }
        else { loadChapterComments(); loadCommentCounts() }
      } else {
        const dbSenderName = `${user.fullName || user.username} ||USER_ID||:${user.id} ||AVATAR_URL||:${user.imageUrl}`
        const res = await addParagraphComment(story.slug, chapter.number, -1, dbSenderName, '||DISCORD_REACTION||', stickerId)
        if (!res.success) { setChapterComments(previousComments); alert("Lỗi: " + res.error) }
        else { loadChapterComments(); loadCommentCounts() }
      }
    } catch (err) { setChapterComments(previousComments) }
  }

  const handleSendReplyGeneral = async (parentId: number, isChapterArea: boolean) => {
    const currentReplyText = isChapterArea ? chapterReplyText : replyText
    const textToSend = currentReplyText.trim()
    if (!textToSend) return

    setIsSending(true)
    const dbSenderName = buildSenderName()
    const dbContent = `${textToSend} ||PARENT_ID||:${parentId}`

    try {
      const res = await addParagraphComment(story.slug, chapter.number, isChapterArea ? -1 : activeParaIndex, dbSenderName, dbContent, undefined)
      if (res.success) {
        refreshGuestId()
        if (isChapterArea) {
          setChapterReplyText('')
          setChapterReplyingToId(null)
          loadChapterComments()
          if (!chapterExpandedCommentIds.includes(parentId)) setChapterExpandedCommentIds([...chapterExpandedCommentIds, parentId])
        } else {
          setReplyText('')
          setReplyingToId(null)
          const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
          setParaComments(list)
          if (!expandedCommentIds.includes(parentId)) setExpandedCommentIds([...expandedCommentIds, parentId])
        }
      } else alert("Lỗi gửi phản hồi: " + res.error)
    } catch (e) { console.error(e) } finally { setIsSending(false) }
  }

  const handleCommentImageUploadGeneral = async (e: React.ChangeEvent<HTMLInputElement>, isChapterArea: boolean) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) { alert("Ảnh đính kèm bình luận tối đa 3MB!"); return }

    if (isChapterArea) setIsUploadingChapterCommentImg(true); else setIsUploadingCommentImg(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await uploadCommentImage(formData)
      if (res.success && res.url) {
        if (isChapterArea) setChapterCommentImgUrl(res.url); else setCommentImgUrl(res.url)
      } else alert("Lỗi khi tải ảnh: " + res.error)
    } catch (err) {
      alert("Lỗi tải tệp tin lên hệ thống.")
    } finally {
      if (isChapterArea) setIsUploadingChapterCommentImg(false); else setIsUploadingCommentImg(false)
      if (isChapterArea && chapterCommentFileInputRef.current) chapterCommentFileInputRef.current.value = ""
      else if (commentFileInputRef.current) commentFileInputRef.current.value = ""
    }
  }

  const handleCommentImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { handleCommentImageUploadGeneral(e, false) }
  const handleChapterCommentImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { handleCommentImageUploadGeneral(e, true) }

  const handleOpenParaComment = async (index: number, rawText: string) => {
    setActiveParaIndex(index)
    setActiveParaText(rawText)
    setParaCommentOpen(true)
    setIsLoadingComments(true)
    setCommentImgUrl('')
    setEditingCommentId(null)

    try {
      const list = await getParagraphComments(story.slug, chapter.number, index)
      setParaComments(list || [])
    } catch (error) {
      console.error("Lỗi khi tải bình luận:", error)
    } finally {
      setIsLoadingComments(false)
    }
  }

  const handleStickerClick = async (stickerId: string) => {
    const previousComments = [...paraComments]
    const isSelected = userReactions.includes(stickerId)
    let updatedComments = [...paraComments]

    if (isSelected) {
      updatedComments = updatedComments.filter(comm => {
        const idParts = (comm.sender_name || '').split(' ||USER_ID||:')
        return !((idParts[1] || '').split(' ||AVATAR_URL||:')[0].trim() === myId && !!myId && comm.reaction === stickerId)
      })
    } else {
      updatedComments.push({
        id: -Date.now(),
        sender_name: user ? buildSenderName() : ` ||USER_ID||:${myId}`,
        content: '||DISCORD_REACTION||',
        reaction: stickerId,
        created_at: new Date().toISOString()
      })
    }
    setParaComments(updatedComments)

    try {
      const existing = previousComments.find(comm => {
        const idParts = (comm.sender_name || '').split(' ||USER_ID||:')
        return (idParts[1] || '').split(' ||AVATAR_URL||:')[0].trim() === myId && !!myId && comm.reaction === stickerId
      })
      if (existing) {
        if (existing.id < 0) return
        const res = await deleteParagraphComment(existing.id)
        if (!res.success) { 
          setParaComments(previousComments)
          alert("Lỗi: " + res.error) 
        } else { 
          const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
          setParaComments(list)
          loadCommentCounts() 
        }
      } else {
        const dbSenderName = buildSenderName()
        const res = await addParagraphComment(story.slug, chapter.number, activeParaIndex, dbSenderName, '||DISCORD_REACTION||', stickerId)
        if (!res.success) { 
          setParaComments(previousComments)
          alert("Lỗi: " + res.error) 
        } else { 
          const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
          setParaComments(list)
          loadCommentCounts() 
          refreshGuestId()
        }
      }
    } catch (err) { 
      setParaComments(previousComments) 
    }
  }

  const handleStartCommentEdit = (id: number, currentText: string) => { setEditingCommentId(id); setEditingCommentText(currentText) }

  const handleSaveCommentEdit = async (id: number) => {
    if (!editingCommentText.trim()) return
    setIsSending(true)
    try {
      const original = paraComments.find(c => c.id === id) || chapterComments.find(c => c.id === id)
      const imgPart = (original?.content || '').split(' ||IMAGE_URL||:')[1]
      const finalContent = imgPart ? `${editingCommentText.trim()} ||IMAGE_URL||:${imgPart}` : editingCommentText.trim()
      const res = await updateParagraphComment(id, finalContent)
      if (res.success) { 
        setEditingCommentId(null)
        const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
        setParaComments(list); loadChapterComments()
      }
      else alert("Lỗi: " + res.error)
    } finally { setIsSending(false) }
  }

  const handleDeleteComment = async (id: number) => {
    if (!confirm("Xóa bình luận này?")) return
    setIsSending(true)
    try {
      const res = await deleteParagraphComment(id)
      if (res.success) { 
        const list = await getParagraphComments(story.slug, chapter.number, activeParaIndex)
        setParaComments(list); loadCommentCounts(); loadChapterComments()
      }
      else alert("Lỗi: " + res.error)
    } finally { setIsSending(false) }
  }

  const handleSendReply = async (parentId: number) => {
    handleSendReplyGeneral(parentId, false)
  }

  const handleSendChapterReply = async (parentId: number) => {
    handleSendReplyGeneral(parentId, true)
  }

  const toggleExpanded = (id: number) => {
    if (expandedCommentIds.includes(id)) setExpandedCommentIds(expandedCommentIds.filter(x => x !== id))
    else setExpandedCommentIds([...expandedCommentIds, id])
  }
  const toggleChapterExpanded = (id: number) => {
    if (chapterExpandedCommentIds.includes(id)) setChapterExpandedCommentIds(chapterExpandedCommentIds.filter(x => x !== id))
    else setChapterExpandedCommentIds([...chapterExpandedCommentIds, id])
  }

  const sortedStickers = useMemo(() => {
    const counts: Record<string, number> = {}
    paraComments.forEach(comm => { if (comm.reaction) counts[comm.reaction] = (counts[comm.reaction] || 0) + 1 })
    return [...KLEIN_STICKERS].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
  }, [paraComments])

  const userReactions = useMemo(() => {
    if (!myId) return []
    return paraComments.filter(comm => (comm.sender_name || '').split(' ||USER_ID||:')[1]?.split(' ||AVATAR_URL||:')[0].trim() === myId).map(comm => comm.reaction)
  }, [paraComments, myId])

  const chapterUserReactions = useMemo(() => {
    if (!isSignedIn || !user) return []
    return chapterComments.filter(comm => (comm.sender_name || '').split(' ||USER_ID||:')[1]?.split(' ||AVATAR_URL||:')[0] === user.id && comm.paragraph_index === -1).map(comm => comm.reaction)
  }, [chapterComments, isSignedIn, user])

  const textComments = useMemo(() => paraComments.filter(c => c.content && c.content !== '||DISCORD_REACTION||'), [paraComments])

  const parsedParagraphs = useMemo(() => {
    if (!chapter.content || chapter.content.length === 0) return []
    const first = chapter.content[0]
    if (chapter.content.length === 1 && (first.includes('<p') || first.includes('<div'))) {
      const matches = first.match(/<(p|div|img|hr|h2|blockquote)[^>]*>([\s\S]*?)<\/\1>|<(img|hr)[^>]*\/?>/gi)
      if (matches && matches.length > 0) return matches
    }
    return chapter.content
  }, [chapter.content])

  // Chỉ vẽ lại danh sách đoạn khi nội dung, số bình luận hoặc giao diện đổi (không vẽ lại khi gõ bình luận)
  const paragraphList = useMemo(() => parsedParagraphs.map((p, i) => {
                const isHtml = p.trim().startsWith('<') || p.includes('<' + '/') || p.includes('<img')
                const rawText = p.replace(/<\/?[^>]+(>|$)/g, "").trim()
                const count = paraCommentCounts[i] || 0
                // Đoạn chú thích: bắt đầu bằng (*), (**)... -> in nghiêng và làm nhạt chữ
                const isFootnote = /^\(\s*\*+\s*\)/.test(rawText.replace(/&nbsp;/g, ' ').trim())

                return (
                  <div key={i} className="relative group/para py-1 pr-11 md:pr-14 w-full">
                    <div className="animate-fade-in w-full text-left">
                      <div className={cn(isFootnote && "italic opacity-60 [&_*]:!italic")}>
                      {isHtml ? <div dangerouslySetInnerHTML={{ __html: p }} className="text-pretty break-words" /> : <p className="text-pretty break-words">{p}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenParaComment(i, rawText)}
                      className={cn(
                        "transition-all duration-200 flex items-center justify-center shrink-0 bg-transparent border-0 p-0 active:scale-90 w-10 h-8 absolute right-0 top-1/2 -translate-y-1/2 select-none",
                        count > 0 ? "opacity-95 hover:opacity-100" : "opacity-90 hover:opacity-100"
                      )}
                      title={`Xem ${count} bình luận`}
                    >
                      <PixelCommentIcon dark={readerTheme === 'dark'} />
                      {count > 0 && (
                        <span className={cn("absolute -top-1.5 -right-1.5 text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center border shadow-sm animate-fade-in scale-90 select-none", THEME_MAPPING[readerTheme]?.badge || "bg-[#8B5E3C] text-white")}>
                          {count}
                        </span>
                      )}
                    </button>
                  </div>
                )
              }), [parsedParagraphs, paraCommentCounts, readerTheme, story.slug, chapter.number])

  return (
    <div className="relative">
      {/* 🌟 LỚP 1: NỀN TOÀN TRANG XANH LAM PASTEL (#DCEAF6) CHO MÈO LAM (CHỐNG SÓT NỀN KEM 2 BÊN) */}
      {isLam && (
        <div 
          className="fixed inset-0 z-0 pointer-events-none bg-[#DCEAF6] transition-colors duration-300" 
          aria-hidden="true" 
        />
      )}

      {contextMenuVisible && (
        <div className="fixed inset-0 z-[85]" onClick={() => setContextMenuVisible(false)} onContextMenu={(e) => { e.preventDefault(); setContextMenuVisible(false) }} />
      )}

      {contextMenuVisible && (
        <div onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} className="fixed z-[95] flex flex-col bg-stone-950 text-stone-100 py-1.5 rounded-xl shadow-2xl border border-stone-800 w-52 text-sm font-sans" style={{ top: `${contextMenuPosition.top}px`, left: `${contextMenuPosition.left}px` }}>
          <button type="button" onClick={() => { restoreCursorPosition(); document.execCommand('insertHTML', false, '<span id="MAGIC_MARKER"></span>'); fileInputRef.current?.click(); setContextMenuVisible(false) }} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-stone-900 text-left w-full text-amber-400 font-semibold">
            <Upload className="size-4 shrink-0" /> Tải ảnh từ máy
          </button>
          <button type="button" onClick={() => { setContextMenuVisible(false); setTimeout(() => { const url = prompt("Nhập URL ảnh:"); if (url) { restoreCursorPosition(); document.execCommand('insertHTML', false, `<br/><br/><img src="${url}" class="max-w-full mx-auto rounded-xl my-6 shadow-md" /><br/><br/>`); const editor = editorRef.current; if (editor) setEditText(editor.innerHTML) } }, 100) }} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-stone-900 text-left w-full text-stone-200">
            <ImageIconLucide className="size-4 shrink-0" /> Chèn ảnh URL
          </button>
          <div className="h-px bg-stone-800 my-1.5 mx-3" />
          <button type="button" onClick={() => { setContextMenuVisible(false); if (confirm("Xóa sạch toàn bộ nội dung?")) { const editor = editorRef.current; if (editor) editor.innerHTML = "" } }} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-stone-900 text-left w-full text-red-400">
            <X className="size-4 shrink-0" /> Xóa sạch nội dung
          </button>
        </div>
      )}

      <ReaderToolbar
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
        isSpeaking={isSpeaking}
        handleTTS={handleTTS}
        readerTheme={readerTheme}
        setReaderTheme={changeReaderTheme}
        fontSize={fontSize}
        setFontSize={(val) => { if (typeof val === 'function') { changeFontSize(val(fontSize)) } else { changeFontSize(val) } }}
        fontFamily={fontFamily}
        setFontFamily={changeFontFamily}
        lineHeight={lineHeight}
        setLineHeight={changeLineHeight}
        containerWidth={containerWidth}
        setContainerWidth={changeContainerWidth}
      />

      {/* 🌟 LỚP 2: KHUNG ĐỌC TRUYỆN CHÍNH NỔI BẬT Ở GIỮA (z-10) */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center">
        <article
          className={cn(
            "mx-auto w-full transition-all duration-300 relative border shadow-lg p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl animate-fade-in",
            containerWidth === 'xl' && "max-w-xl",
            containerWidth === '2xl' && "max-w-2xl",
            containerWidth === '3xl' && "max-w-3xl lg:max-w-[52rem]",
            THEME_MAPPING[readerTheme]?.container,
            THEME_MAPPING[readerTheme]?.text
          )}
        >
          
          {/* Toolbar Mục lục & Sửa chương (Đồng bộ Xanh Lam cho Mèo Lam) */}
          <div className={cn(
            "mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition-colors",
            isLam 
              ? "border-[#C5D8E9] bg-[#E5EFF8]/70" 
              : "border-border bg-card"
          )}>
            <div className="flex items-center gap-2">
              <Button 
                asChild 
                variant="ghost" 
                size="sm"
                className={cn(
                  isLam && "text-[#304B65] hover:bg-[#DCEAF6] hover:text-[#4F83B7]"
                )}
              >
                <Link href={`/truyen/${story.slug}`}><List className="size-4" /> Mục lục</Link>
              </Button>
              {isAdmin && !isEditing && (
                <Button 
                  onClick={startEditing} 
                  variant="outline" 
                  size="sm" 
                  className={cn(
                    "gap-1.5",
                    isLam
                      ? "bg-[#F2F7FC] text-[#304B65] border-[#C5D8E9] hover:bg-[#669ACB] hover:text-white hover:border-[#669ACB] transition-colors"
                      : "text-amber-800 dark:text-[#B5A5F5] border-amber-800/30"
                  )}
                >
                  <Edit className="size-4" /> Sửa chương này
                </Button>
              )}
            </div>
          </div>

          <header className="mb-6 text-center">
            <Link 
              href={`/truyen/${story.slug}`} 
              className={cn(
                "text-sm font-semibold hover:underline transition-colors",
                isLam ? "text-[#6D8298] hover:text-[#4F83B7]" : "text-primary"
              )}
            >
              {story.title}
            </Link>
            <h1 className={cn(
              "mt-2 font-serif text-2xl font-bold md:text-3xl",
              isLam && "text-[#304B65]"
            )}>
              {chapter.title}
            </h1>
            <ChapterStats
              key={`${story.slug}-${chapter.number}`}
              storySlug={story.slug}
              chapterNumber={chapter.number}
              initial={chapterStats}
              accentClassName={isLam ? 'text-[#4F83B7]' : 'text-primary'}
            />
          </header>

          <ReaderNav
            story={story}
            currentChapterNumber={chapter.number}
            goTo={goTo}
            readerTheme={readerTheme}
            THEME_MAPPING={THEME_MAPPING}
            hasPrev={hasPrev}
            hasNext={hasNext}
            className="mb-8 sm:mb-10"
          />

          {isEditing ? (
            <AdminEditor
              isZenEditing={isZenEditing}
              setIsZenEditing={setIsZenEditing}
              editTitle={editTitle}
              setEditTitle={setEditTitle}
              isSaving={isSaving}
              isUploading={isUploading}
              saveStatus={saveStatus}
              liveWordCount={liveWordCount}
              fontSize={fontSize}
              history={history}
              historyOpen={historyOpen}
              setHistoryOpen={setHistoryOpen}
              editorRef={editorRef}
              fileInputRef={fileInputRef}
              handleImageUpload={handleImageUpload}
              executeCommand={executeCommand}
              handleRestoreVersion={handleRestoreVersion}
              handleSave={handleSave}
              setIsEditing={setIsEditing}
              POPUP_THEME_MAPPING={POPUP_THEME_MAPPING}
              readerTheme={readerTheme}
              handleContextMenu={handleContextMenu}
              handleSelection={handleSelection}
              handleInput={handleEditorInput}
            />
          ) : (
            <div
              id="reader-body"
              className={cn(
                "flex flex-col [&_img]:max-w-full [&_img]:mx-auto [&_img]:rounded-xl [&_img]:shadow-md [&_p]:mb-1 text-pretty break-words",
                fontFamily === 'serif' ? 'font-serif' : '',
                lineHeight === 'normal' && "leading-normal gap-4 [&_p]:mb-4 [&_img]:my-4",
                lineHeight === 'relaxed' && "leading-relaxed gap-6 [&_p]:mb-6 [&_img]:my-6",
                lineHeight === 'loose' && "leading-loose gap-8 [&_p]:mb-8 [&_img]:my-8",
                isLam && "text-[#34495E]"
              )}
              style={{ fontSize, fontFamily: FONT_MAPPING[fontFamily] || "inherit" }}
            >
              {paragraphList}
            </div>
          )}

          <ReaderNav
            story={story}
            currentChapterNumber={chapter.number}
            goTo={goTo}
            readerTheme={readerTheme}
            THEME_MAPPING={THEME_MAPPING}
            hasPrev={hasPrev}
            hasNext={hasNext}
            className="mt-10 sm:mt-12 mb-8"
          />

          {!isEditing && (
            <ChapterComments
              chapterComments={chapterComments}
              isLoading={isLoadingChapterComments}
              isSending={isSending}
              isUploadingCommentImg={isUploadingChapterCommentImg}
              commentText={chapterCommentText}
              setCommentText={setChapterCommentText}
              commentImgUrl={chapterCommentImgUrl}
              setCommentImgUrl={setChapterCommentImgUrl}
              commentFileInputRef={chapterCommentFileInputRef}
              handleCommentImageUpload={handleChapterCommentImageUpload}
              handleStickerClick={handleChapterStickerClick}
              handleSendChapterComment={handleSendChapterComment}
              userReactions={chapterUserReactions}
              sortedStickers={sortedStickers}
              parsedParagraphs={parsedParagraphs}
              editingCommentId={editingCommentId}
              editingCommentText={editingCommentText}
              setEditingCommentText={setEditingCommentText}
              handleStartCommentEdit={handleStartCommentEdit}
              handleSaveCommentEdit={handleSaveCommentEdit}
              handleDeleteComment={handleDeleteComment}
              setEditingCommentId={setEditingCommentId}
              isSignedIn={!!isSignedIn}
              myId={myId}
              guestName={guestName}
              setGuestName={changeGuestName}
              user={user}
              isAdmin={!!isAdmin}
              POPUP_THEME_MAPPING={POPUP_THEME_MAPPING}
              readerTheme={readerTheme}
              replyingToId={chapterReplyingToId}
              setReplyingToId={setChapterReplyingToId}
              replyText={chapterReplyText}
              setReplyText={setChapterReplyText}
              handleSendReply={handleSendChapterReply}
              expandedCommentIds={chapterExpandedCommentIds}
              toggleExpanded={toggleChapterExpanded}
            />
          )}

          <ParagraphComments
            paraCommentOpen={paraCommentOpen}
            setParaCommentOpen={setParaCommentOpen}
            activeParaText={activeParaText}
            sortedStickers={sortedStickers}
            paraComments={paraComments}
            userReactions={userReactions}
            textComments={textComments}
            isLoadingComments={isLoadingComments}
            isSending={isSending}
            isUploadingCommentImg={isUploadingCommentImg}
            commentText={commentText}
            setCommentText={setCommentText}
            commentImgUrl={commentImgUrl}
            setCommentImgUrl={setCommentImgUrl}
            commentFileInputRef={commentFileInputRef}
            handleCommentImageUpload={handleCommentImageUpload}
            handleStickerClick={handleStickerClick}
            handleSendParaComment={handleSendParaComment}
            editingCommentId={editingCommentId}
            editingCommentText={editingCommentText}
            setEditingCommentText={setEditingCommentText}
            handleStartCommentEdit={handleStartCommentEdit}
            handleSaveCommentEdit={handleSaveCommentEdit}
            handleDeleteComment={handleDeleteComment}
            setEditingCommentId={setEditingCommentId}
            isSignedIn={!!isSignedIn}
            myId={myId}
            guestName={guestName}
            setGuestName={changeGuestName}
            user={user}
            isAdmin={!!isAdmin}
            POPUP_THEME_MAPPING={POPUP_THEME_MAPPING}
            readerTheme={readerTheme}
            replyingToId={replyingToId}
            setReplyingToId={setReplyingToId}
            replyText={replyText}
            setReplyText={setReplyText}
            handleSendReply={handleSendReply}
            expandedCommentIds={expandedCommentIds}
            toggleExpanded={toggleExpanded}
          />
        </article>
      </div>
    </div>
  )
}