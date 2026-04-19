import { useOpsCockpit } from '../context/OpsCockpitContext'

function Dot({ color }: { color: string }) {
  return <span className={`h-2 w-2 rounded-full ${color}`} />
}

export function HeaderBar() {
  const { network, goOffline, goReconnecting, goOnline } = useOpsCockpit()

  const statusLabel =
    network === 'online'
      ? 'Live'
      : network === 'loading'
        ? 'Bootstrapping'
        : network === 'reconnecting'
          ? 'Reconnecting'
          : 'Offline'

  const dot =
    network === 'online'
      ? 'bg-emerald-400'
      : network === 'loading'
        ? 'bg-sky-400 animate-pulse'
        : network === 'reconnecting'
          ? 'bg-amber-300 animate-pulse'
          : 'bg-rose-400'

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-sky-900/40">
            OC
          </div>
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold tracking-tight text-slate-50">
              Ops Cockpit
            </div>
            <div className="text-xs text-slate-500">Workflow control room</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-xs text-slate-300">
            <Dot color={dot} />
            <span className="font-medium">{statusLabel}</span>
          </div>
          <button
            type="button"
            onClick={goOffline}
            className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:bg-slate-800"
          >
            Simulate offline
          </button>
          <button
            type="button"
            onClick={goReconnecting}
            className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:bg-slate-800"
          >
            Simulate reconnect
          </button>
          <button
            type="button"
            onClick={goOnline}
            className="rounded-md border border-emerald-900/50 bg-emerald-950/40 px-2.5 py-1.5 text-xs font-medium text-emerald-100 hover:bg-emerald-950/70"
          >
            Force online
          </button>
        </div>
      </div>
    </header>
  )
}
