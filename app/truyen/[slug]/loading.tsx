export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-16 w-full border-b border-border" />
      <main className="mx-auto w-full max-w-5xl flex-1 animate-pulse space-y-4 px-4 py-8">
        <div className="h-48 w-full rounded-2xl bg-muted" />
        <div className="h-6 w-1/2 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-10/12 rounded bg-muted" />
      </main>
    </div>
  )
}
