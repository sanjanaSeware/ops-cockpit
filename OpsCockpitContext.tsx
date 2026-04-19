import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'
import { generateMockData } from '../mock/generateMockData'
import type { Job, JobStatus, NetworkState, OptimisticKind, TimelineEvent } from '../types'
import { initialOpsState, opsReducer } from '../state/opsReducer'
import { useUrlSyncedFilters } from '../hooks/useUrlSyncedFilters'
import { useToast } from './ToastContext'

type Snapshot = { job: Job; events: TimelineEvent[] }

type OpsCockpitContextValue = {
  jobs: Job[]
  eventsByJobId: Record<string, TimelineEvent[]>
  network: NetworkState
  selectedJobId: string | null
  selectedJob: Job | undefined
  statusFilter: import('../types').StatusFilter
  setSelectedJobId: (id: string | null) => void
  setStatusFilter: (f: import('../types').StatusFilter) => void
  actionErrorByJobId: Record<string, string>
  pendingActionByJobId: Record<string, OptimisticKind | undefined>
  goOffline: () => void
  goReconnecting: () => void
  goOnline: () => void
  runOptimisticAction: (
    jobId: string,
    kind: OptimisticKind,
    apply: () => void,
    rollback: () => void,
  ) => void
  retryJob: (jobId: string) => void
  pauseJob: (jobId: string) => void
  cancelJob: (jobId: string) => void
  assignJob: (jobId: string) => void
}

const OpsCockpitContext = createContext<OpsCockpitContextValue | null>(null)

function newEvent(
  jobId: string,
  type: TimelineEvent['type'],
  message: string,
): TimelineEvent {
  return {
    id: `evt-${jobId}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    jobId,
    type,
    message,
    at: new Date().toISOString(),
  }
}

function randomJobId(jobs: Job[]): string | null {
  if (!jobs.length) return null
  return jobs[Math.floor(Math.random() * jobs.length)]!.id
}

export function OpsCockpitProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(opsReducer, initialOpsState)
  const stateRef = useRef(state)
  const jobsRef = useRef(state.jobs)

  useLayoutEffect(() => {
    stateRef.current = state
    jobsRef.current = state.jobs
  }, [state])

  const { selectedJobId, statusFilter, setSelectedJobId, setStatusFilter } =
    useUrlSyncedFilters()
  const { pushToast } = useToast()

  const snapshots = useRef(new Map<string, Snapshot>())
  const pendingTimers = useRef(new Map<string, number>())
  const [pendingActionByJobId, setPendingActionByJobId] = useState<
    Record<string, OptimisticKind | undefined>
  >({})

  useEffect(() => {
    const t = window.setTimeout(() => {
      const { jobs, eventsByJobId } = generateMockData(84)
      dispatch({ type: 'HYDRATE', jobs, eventsByJobId })
      pushToast('Queue synchronized', 'success')
    }, 1200)
    return () => window.clearTimeout(t)
  }, [pushToast])

  useEffect(() => {
    if (state.network !== 'online') return
    const id = window.setInterval(() => {
      const jobs = jobsRef.current
      const jobId = randomJobId(jobs)
      if (!jobId) return

      const roll = Math.random()
      let nextStatus: JobStatus | undefined
      let evtType: TimelineEvent['type'] = 'Updated'
      let message = 'Progress heartbeat received'

      if (roll < 0.15) {
        nextStatus = 'Running'
        message = 'Job transitioned to running'
        evtType = 'Updated'
      } else if (roll < 0.22) {
        nextStatus = 'Failed'
        message = 'Transient dependency timeout'
        evtType = 'Failed'
      } else if (roll < 0.28) {
        nextStatus = 'Completed'
        message = 'Job finished successfully'
        evtType = 'Completed'
      } else if (roll < 0.34) {
        nextStatus = 'Pending'
        message = 'Throttled — rescheduled'
        evtType = 'Updated'
      }

      const jobPatch: Partial<Job> = {
        lastUpdated: new Date().toISOString(),
        ...(nextStatus ? { status: nextStatus } : {}),
      }

      dispatch({
        type: 'LIVE_TICK',
        jobId,
        jobPatch,
        newEvents: [newEvent(jobId, evtType, message)],
      })
    }, 3800)

    return () => window.clearInterval(id)
  }, [state.network])

  useEffect(() => {
    if (!selectedJobId) return
    const exists = state.jobs.some((j) => j.id === selectedJobId)
    if (state.jobs.length > 0 && !exists) {
      setSelectedJobId(null)
      pushToast('Selected job no longer exists — cleared selection', 'info')
    }
  }, [selectedJobId, state.jobs, setSelectedJobId, pushToast])

  const captureSnapshot = useCallback((jobId: string) => {
    const job = stateRef.current.jobs.find((j) => j.id === jobId)
    if (!job) return
    const events = stateRef.current.eventsByJobId[jobId] ?? []
    snapshots.current.set(jobId, {
      job: structuredClone(job),
      events: structuredClone(events),
    })
  }, [])

  const runOptimisticAction = useCallback(
    (jobId: string, kind: OptimisticKind, apply: () => void, rollback: () => void) => {
      if (stateRef.current.network === 'offline') {
        pushToast('You are offline — action not sent', 'error')
        return
      }

      const existing = pendingTimers.current.get(jobId)
      if (existing) window.clearTimeout(existing)

      captureSnapshot(jobId)
      setPendingActionByJobId((p) => ({ ...p, [jobId]: kind }))
      dispatch({ type: 'SET_ACTION_ERROR', jobId, message: null })
      apply()

      const delay = 700 + Math.floor(Math.random() * 900)
      const timer = window.setTimeout(() => {
        const ok = Math.random() > 0.28
        if (ok) {
          pushToast('Change confirmed by control plane', 'success')
        } else {
          rollback()
          const snap = snapshots.current.get(jobId)
          if (snap) {
            dispatch({ type: 'REPLACE_JOB', job: snap.job })
            dispatch({ type: 'REPLACE_EVENTS', jobId, events: snap.events })
          }
          dispatch({
            type: 'SET_ACTION_ERROR',
            jobId,
            message: 'Control plane rejected the change (simulated).',
          })
          pushToast('Action failed — rolled back', 'error')
        }
        setPendingActionByJobId((p) => {
          const next = { ...p }
          delete next[jobId]
          return next
        })
        pendingTimers.current.delete(jobId)
      }, delay)

      pendingTimers.current.set(jobId, timer)
    },
    [captureSnapshot, pushToast],
  )

  const goOffline = useCallback(() => {
    dispatch({ type: 'SET_NETWORK', network: 'offline' })
    pushToast('Connection lost — entering offline mode', 'error')
  }, [pushToast])

  const goReconnecting = useCallback(() => {
    dispatch({ type: 'SET_NETWORK', network: 'reconnecting' })
    pushToast('Reconnecting…', 'info')
    window.setTimeout(() => {
      dispatch({ type: 'SET_NETWORK', network: 'online' })
      pushToast('Back online', 'success')
    }, 1600)
  }, [pushToast])

  const goOnline = useCallback(() => {
    dispatch({ type: 'SET_NETWORK', network: 'online' })
    pushToast('Network healthy', 'success')
  }, [pushToast])

  const retryJob = useCallback(
    (jobId: string) => {
      runOptimisticAction(
        jobId,
        'retry',
        () => {
          const job = stateRef.current.jobs.find((j) => j.id === jobId)
          if (!job) return
          const next: Job = {
            ...job,
            status: 'Running',
            lastUpdated: new Date().toISOString(),
          }
          dispatch({ type: 'REPLACE_JOB', job: next })
          dispatch({
            type: 'APPEND_EVENTS',
            jobId,
            events: [newEvent(jobId, 'Retried', 'Retry requested by operator')],
          })
        },
        () => {},
      )
    },
    [runOptimisticAction],
  )

  const pauseJob = useCallback(
    (jobId: string) => {
      runOptimisticAction(
        jobId,
        'pause',
        () => {
          const job = stateRef.current.jobs.find((j) => j.id === jobId)
          if (!job) return
          const next: Job = {
            ...job,
            status: 'Pending',
            lastUpdated: new Date().toISOString(),
          }
          dispatch({ type: 'REPLACE_JOB', job: next })
          dispatch({
            type: 'APPEND_EVENTS',
            jobId,
            events: [newEvent(jobId, 'Paused', 'Pause signal applied (optimistic)')],
          })
        },
        () => {},
      )
    },
    [runOptimisticAction],
  )

  const cancelJob = useCallback(
    (jobId: string) => {
      runOptimisticAction(
        jobId,
        'cancel',
        () => {
          const job = stateRef.current.jobs.find((j) => j.id === jobId)
          if (!job) return
          const next: Job = {
            ...job,
            status: 'Failed',
            lastUpdated: new Date().toISOString(),
            metadata: {
              ...job.metadata,
              canceled: 'true',
            },
          }
          dispatch({ type: 'REPLACE_JOB', job: next })
          dispatch({
            type: 'APPEND_EVENTS',
            jobId,
            events: [newEvent(jobId, 'Canceled', 'Cancellation requested')],
          })
        },
        () => {},
      )
    },
    [runOptimisticAction],
  )

  const assignJob = useCallback(
    (jobId: string) => {
      runOptimisticAction(
        jobId,
        'assign',
        () => {
          const job = stateRef.current.jobs.find((j) => j.id === jobId)
          if (!job) return
          const next: Job = {
            ...job,
            assignee: `shift-${(Math.floor(Math.random() * 6) + 1).toString()}`,
            lastUpdated: new Date().toISOString(),
          }
          dispatch({ type: 'REPLACE_JOB', job: next })
          dispatch({
            type: 'APPEND_EVENTS',
            jobId,
            events: [
              newEvent(jobId, 'Assigned', `Routed to ${next.assignee ?? 'pool'}`),
            ],
          })
        },
        () => {},
      )
    },
    [runOptimisticAction],
  )

  const selectedJob = useMemo(
    () => state.jobs.find((j) => j.id === selectedJobId),
    [state.jobs, selectedJobId],
  )

  const value = useMemo<OpsCockpitContextValue>(
    () => ({
      jobs: state.jobs,
      eventsByJobId: state.eventsByJobId,
      network: state.network,
      selectedJobId,
      selectedJob,
      statusFilter,
      setSelectedJobId,
      setStatusFilter,
      actionErrorByJobId: state.actionErrorByJobId,
      pendingActionByJobId,
      goOffline,
      goReconnecting,
      goOnline,
      runOptimisticAction,
      retryJob,
      pauseJob,
      cancelJob,
      assignJob,
    }),
    [
      state.jobs,
      state.eventsByJobId,
      state.network,
      state.actionErrorByJobId,
      selectedJobId,
      selectedJob,
      statusFilter,
      setSelectedJobId,
      setStatusFilter,
      goOffline,
      goReconnecting,
      goOnline,
      runOptimisticAction,
      retryJob,
      pauseJob,
      cancelJob,
      assignJob,
      pendingActionByJobId,
    ],
  )

  return (
    <OpsCockpitContext.Provider value={value}>{children}</OpsCockpitContext.Provider>
  )
}

export function useOpsCockpit() {
  const ctx = useContext(OpsCockpitContext)
  if (!ctx) throw new Error('useOpsCockpit must be used within OpsCockpitProvider')
  return ctx
}
