import { useMemo } from 'react'
import { useOpsCockpit } from '../context/OpsCockpitContext'
import type { TimelineEvent } from '../types'

function tone(type: TimelineEvent['type']): string {
  switch (type) {
    case 'Failed':
      return 'text-rose-300'
    case 'Completed':
      return 'text-emerald-300'
    case 'Retried':
      return 'text-sky-300'
    case 'Paused':
    case 'Canceled':
      return 'text-amber-200'
    default:
      return 'text-slate-200'
  }
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function Timeline() {
  const { selectedJobId, eventsByJobId } = useOpsCockpit()

  const events = useMemo(() => {
    if (!selectedJobId) return []
    const list = eventsByJobId[selectedJobId] ?? []
    return [...list].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
  }, [selectedJobId, eventsByJobId])

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-950/40">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Activity
          </div>
          <div className="text-sm font-medium text-slate-200">Timeline</div>
        </div>
        {selectedJobId && (
          <div className="font-mono text-xs text-slate-500">{selectedJobId}</div>
        )}
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {!selectedJobId && (
          <div className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-sm text-slate-500">
            Select a job to inspect its event stream.
          </div>
        )}
        {selectedJobId && !events.length && (
          <div className="text-sm text-slate-500">No events recorded yet.</div>
        )}
        <ol className="space-y-2">
          {events.map((e) => (
            <li
              key={e.id}
              className="rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className={`text-sm font-semibold ${tone(e.type)}`}>{e.type}</div>
                <div className="font-mono text-xs text-slate-500">{formatTime(e.at)}</div>
              </div>
              <p className="mt-1 text-sm text-slate-300">{e.message}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
