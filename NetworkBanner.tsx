import type { NetworkState } from '../types'

type Props = {
  network: NetworkState
}

export function NetworkBanner({ network }: Props) {
  if (network === 'online') return null

  const styles: Record<Exclude<NetworkState, 'online'>, { bar: string; title: string; body: string }> = {
    loading: {
      bar: 'border-b border-slate-800 bg-slate-900/80',
      title: 'Loading queue',
      body: 'Fetching the latest job graph from the control plane…',
    },
    offline: {
      bar: 'border-b border-rose-900/60 bg-rose-950/50',
      title: 'Offline',
      body: 'Actions are disabled. Timeline may be stale until you reconnect.',
    },
    reconnecting: {
      bar: 'border-b border-amber-900/50 bg-amber-950/40',
      title: 'Reconnecting',
      body: 'Restoring session — applying buffered updates shortly.',
    },
  }

  const s = styles[network]

  return (
    <div className={`px-4 py-2 text-sm ${s.bar}`} role="status" aria-live="polite">
      <div className="mx-auto flex max-w-6xl flex-col gap-0.5">
        <div className="font-medium text-slate-100">{s.title}</div>
        <div className="text-slate-400">{s.body}</div>
      </div>
    </div>
  )
}
