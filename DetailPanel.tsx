import { useOpsCockpit } from '../context/OpsCockpitContext'
import { statusBadgeClass } from '../lib/statusStyles'
import { ActionButtons } from './ActionButtons'

function formatLong(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function DetailPanel() {
  const { selectedJob, pendingActionByJobId, actionErrorByJobId, network } = useOpsCockpit()

  if (!selectedJob) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center bg-slate-950/30 p-8 text-center">
        <div className="max-w-md text-lg font-semibold text-slate-200">No job selected</div>
        <p className="mt-2 text-sm text-slate-500">
          Pick a row from the queue to open the inspector. Selection is synced with the URL and
          the timeline below.
        </p>
      </div>
    )
  }

  const pending = pendingActionByJobId[selectedJob.id]
  const err = actionErrorByJobId[selectedJob.id]

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-slate-950/30">
      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Inspector
            </div>
            <h2 className="mt-1 truncate text-xl font-semibold text-slate-50">{selectedJob.name}</h2>
            <div className="mt-1 font-mono text-xs text-slate-500">{selectedJob.id}</div>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusBadgeClass(selectedJob.status)}`}
          >
            {selectedJob.status}
          </span>
        </div>

        {pending && (
          <div
            className="mt-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100"
            role="status"
          >
            Applying <span className="font-semibold">{pending}</span>… waiting for control plane
            acknowledgement.
          </div>
        )}

        {err && !pending && (
          <div
            className="mt-3 rounded-md border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-100"
            role="alert"
          >
            {err}
          </div>
        )}

        {network === 'offline' && (
          <div className="mt-3 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300">
            Read-only snapshot — reconnect to resume orchestration actions.
          </div>
        )}
      </div>

      <div className="space-y-5 px-5 py-4">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Schedule
          </h3>
          <dl className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
              <dt className="text-xs text-slate-500">Created</dt>
              <dd className="mt-1 font-mono text-slate-200">{formatLong(selectedJob.timestamp)}</dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
              <dt className="text-xs text-slate-500">Last updated</dt>
              <dd className="mt-1 font-mono text-slate-200">{formatLong(selectedJob.lastUpdated)}</dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3 sm:col-span-2">
              <dt className="text-xs text-slate-500">Assignee</dt>
              <dd className="mt-1 text-slate-200">{selectedJob.assignee ?? 'Unassigned'}</dd>
            </div>
          </dl>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Metadata</h3>
          <div className="mt-2 overflow-hidden rounded-lg border border-slate-800">
            <table className="w-full text-left text-sm">
              <tbody>
                {Object.entries(selectedJob.metadata).map(([k, v]) => (
                  <tr key={k} className="border-t border-slate-800 first:border-t-0">
                    <th className="w-1/3 bg-slate-900/60 px-3 py-2 font-medium text-slate-400">
                      {k}
                    </th>
                    <td className="px-3 py-2 font-mono text-xs text-slate-200">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</h3>
          <p className="mt-1 text-xs text-slate-500">
            Retry and Pause use optimistic UI with simulated confirmation or rollback.
          </p>
          <div className="mt-3">
            <ActionButtons job={selectedJob} />
          </div>
        </section>
      </div>
    </div>
  )
}
