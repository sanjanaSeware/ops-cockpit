import { useToast } from '../context/ToastContext'

export function ToastHost() {
  const { toasts, dismissToast } = useToast()

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((t) => {
        const surface =
          t.tone === 'success'
            ? 'border-emerald-800/60 bg-emerald-950/90 text-emerald-50'
            : t.tone === 'error'
              ? 'border-rose-800/60 bg-rose-950/90 text-rose-50'
              : 'border-slate-800 bg-slate-950/90 text-slate-100'

        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-3 py-2 text-sm shadow-xl backdrop-blur ${surface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="pt-0.5">{t.message}</div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded px-1 text-xs text-white/60 hover:bg-white/5 hover:text-white"
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
