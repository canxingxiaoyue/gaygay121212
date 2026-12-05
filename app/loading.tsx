// Hiện ngay khung chờ khi chuyển trang (Hướng dẫn, Trăng non, Trăng tròn, Yêu thích...)
export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-16 w-full border-b border-border" />
      <main className="mx-auto w-full max-w-5xl flex-1 animate-pulse space-y-4 px-4 py-8">
        <div className="h-40 w-full rounded-2xl bg-muted/60" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="h-48 rounded-2xl bg-muted/60" />
          <div className="h-48 rounded-2xl bg-muted/60" />
          <div className="hidden h-48 rounded-2xl bg-muted/60 sm:block" />
        </div>
      </main>
    </div>
  )
}
