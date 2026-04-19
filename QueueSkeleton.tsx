export function QueueSkeleton() {
  return (
    <div className="space-y-2 p-3" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-lg border border-slate-800 bg-slate-900/60 p-3"
        >
          <div className="mb-2 h-3 w-2/3 rounded bg-slate-800" />
          <div className="h-2 w-1/3 rounded bg-slate-800/80" />
        </div>
      ))}
    </div>
  )
}
