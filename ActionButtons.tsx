import type { Job } from '../types'
import { useOpsCockpit } from '../context/OpsCockpitContext'

type Props = {
  job: Job
}

export function ActionButtons({ job }: Props) {
  const {
    network,
    pendingActionByJobId,
    retryJob,
    pauseJob,
    cancelJob,
    assignJob,
  } = useOpsCockpit()

  const pending = pendingActionByJobId[job.id]
  const disabled = network === 'offline' || network === 'loading' || Boolean(pending)

  const base =
    'inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={`${base} bg-sky-600 text-white hover:bg-sky-500`}
        disabled={disabled}
        onClick={() => retryJob(job.id)}
      >
        {pending === 'retry' ? 'Retrying…' : 'Retry'}
      </button>
      <button
        type="button"
        className={`${base} bg-amber-600/90 text-amber-50 hover:bg-amber-600`}
        disabled={disabled}
        onClick={() => pauseJob(job.id)}
      >
        {pending === 'pause' ? 'Pausing…' : 'Pause'}
      </button>
      <button
        type="button"
        className={`${base} bg-slate-800 text-slate-100 ring-1 ring-slate-700 hover:bg-slate-700`}
        disabled={disabled}
        onClick={() => cancelJob(job.id)}
      >
        {pending === 'cancel' ? 'Canceling…' : 'Cancel'}
      </button>
      <button
        type="button"
        className={`${base} bg-indigo-600 text-white hover:bg-indigo-500`}
        disabled={disabled}
        onClick={() => assignJob(job.id)}
      >
        {pending === 'assign' ? 'Assigning…' : 'Assign'}
      </button>
    </div>
  )
}
