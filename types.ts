export type JobStatus = 'Running' | 'Failed' | 'Completed' | 'Pending'

export type NetworkState = 'loading' | 'online' | 'offline' | 'reconnecting'

export type Job = {
  id: string
  name: string
  status: JobStatus
  timestamp: string
  lastUpdated: string
  metadata: Record<string, string>
  assignee?: string
}

export type TimelineEventType =
  | 'Started'
  | 'Updated'
  | 'Failed'
  | 'Retried'
  | 'Paused'
  | 'Canceled'
  | 'Completed'
  | 'Assigned'

export type TimelineEvent = {
  id: string
  jobId: string
  type: TimelineEventType
  message: string
  at: string
}

export type StatusFilter = JobStatus | 'all'

export type OptimisticKind = 'retry' | 'pause' | 'cancel' | 'assign'
