import { memo } from 'react'
import type { Job } from '../types'
import { statusBadgeClass, statusDotClass } from '../lib/statusStyles'

type Props = {
  job: Job
  selected: boolean
  onSelect: (id: string) => void
}

function formatShort(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function JobItemInner({ job, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      id={`job-row-${job.id}`}
      onClick={() => onSelect(job.id)}
      className={`group flex w-full cursor-pointer flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition ${
        selected
          ? 'border-sky-500/60 bg-sky-500/10 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]'
          : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/70'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-slate-100">{job.name}</div>
          <div className="truncate font-mono text-xs text-slate-500">{job.id}</div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusBadgeClass(job.status)}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass(job.status)}`} />
          {job.status}
        </span>
      </div>
      <div className="text-xs text-slate-500">Updated {formatShort(job.lastUpdated)}</div>
    </button>
  )
}

export const JobItem = memo(JobItemInner)
