import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { StatusFilter } from '../types'
import { useOpsCockpit } from '../context/OpsCockpitContext'
import { useFilteredJobs } from '../hooks/useFilteredJobs'
import { JobItem } from './JobItem'
import { QueueSkeleton } from './QueueSkeleton'

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Running', value: 'Running' },
  { label: 'Failed', value: 'Failed' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Pending', value: 'Pending' },
]

export function QueueList() {
  const {
    jobs,
    network,
    selectedJobId,
    setSelectedJobId,
    statusFilter,
    setStatusFilter,
  } = useOpsCockpit()

  const filtered = useFilteredJobs(jobs, statusFilter)
  const listRef = useRef<HTMLDivElement>(null)

  const ids = useMemo(() => filtered.map((j) => j.id), [filtered])

  const focusSelected = useCallback(() => {
    if (!selectedJobId) return
    const el = document.getElementById(`job-row-${selectedJobId}`)
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selectedJobId])

  useEffect(() => {
    focusSelected()
  }, [focusSelected, selectedJobId, statusFilter])

  const moveSelection = useCallback(
    (dir: -1 | 1) => {
      if (!ids.length) return
      const currentIndex = selectedJobId ? ids.indexOf(selectedJobId) : -1
      const nextIndex =
        currentIndex === -1
          ? dir === 1
            ? 0
            : ids.length - 1
          : Math.min(Math.max(currentIndex + dir, 0), ids.length - 1)
      const nextId = ids[nextIndex]
      if (nextId) setSelectedJobId(nextId)
    },
    [ids, selectedJobId, setSelectedJobId],
  )

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        moveSelection(1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        moveSelection(-1)
      }
    },
    [moveSelection],
  )

  if (network === 'loading' && !jobs.length) {
    return (
      <div className="flex h-full min-h-0 flex-col border-r border-slate-800 bg-slate-950/60">
        <div className="border-b border-slate-800 px-3 py-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Queue
          </div>
          <div className="mt-1 text-lg font-semibold text-slate-100">Workflow jobs</div>
        </div>
        <QueueSkeleton />
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col border-r border-slate-800 bg-slate-950/60">
      <div className="border-b border-slate-800 px-3 py-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Queue
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-100">Workflow jobs</div>
        <p className="mt-1 text-xs text-slate-500">
          Use <kbd className="rounded bg-slate-800 px-1">↑</kbd>{' '}
          <kbd className="rounded bg-slate-800 px-1">↓</kbd> when this panel is focused.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                statusFilter === f.value
                  ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-500/40'
                  : 'bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={listRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 py-2 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        role="listbox"
        aria-label="Job queue"
        aria-activedescendant={selectedJobId ? `job-row-${selectedJobId}` : undefined}
      >
        <div className="space-y-1.5 pb-2">
          {filtered.map((job) => (
            <JobItem
              key={job.id}
              job={job}
              selected={job.id === selectedJobId}
              onSelect={setSelectedJobId}
            />
          ))}
          {!filtered.length && (
            <div className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-sm text-slate-500">
              No jobs match this filter.
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800 px-3 py-2 text-xs text-slate-500">
        Showing {filtered.length} of {jobs.length}
      </div>
    </div>
  )
}
