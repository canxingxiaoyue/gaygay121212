// Hiện ngay khung chờ khi bấm đọc / sang chương, không phải đợi server trả dữ liệu
export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-16 w-full border-b border-border" />
      <main className="flex-1 px-4 py-8">
        <div className="mx-auto w-full max-w-3xl animate-pulse space-y-4 rounded-2xl border p-6 md:p-8">
          <div className="h-6 w-1/3 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-11/12 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-10/12 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-9/12 rounded bg-muted" />
        </div>
      </main>
    </div>
  )
}
