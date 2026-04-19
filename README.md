# Ops Cockpit

Ops Cockpit is a **frontend-only operations dashboard** for monitoring and steering a large workflow queue. It is built as a realistic control-room UI: dense data, synchronized panels, optimistic actions, simulated network modes, and a live updating event stream.

## What it does

- Presents **84 mock jobs** with realistic names, regions, priorities, and lifecycle metadata.
- Keeps three panels in sync: **queue**, **inspector**, and **timeline**.
- Simulates **live mutations** (random status shifts + timeline entries) while the session is online.
- Models **network health** (`loading`, `online`, `offline`, `reconnecting`) with clear banners and guarded actions.
- Implements **optimistic UI** for Retry / Pause / Cancel / Assign with randomized confirm vs rollback.
- Persists **selection and filters in the URL** for shareable deep links.

## Architecture overview

```
BrowserRouter
└─ ToastProvider (ephemeral notifications)
   └─ Route "/"
      └─ OpsCockpitProvider (domain state + side effects)
         └─ CockpitLayout
            ├─ HeaderBar
            ├─ NetworkBanner
            ├─ QueueList ──► JobItem (memoized rows)
            ├─ DetailPanel ──► ActionButtons
            ├─ Timeline
            └─ ToastHost
```

- **Presentation** lives in `src/components/*`.
- **Domain state** is centralized in `src/state/opsReducer.ts` and orchestrated by `src/context/OpsCockpitContext.tsx`.
- **URL state** is handled by `src/hooks/useUrlSyncedFilters.ts` (`job`, `status` query params).
- **Mock data** is generated in `src/mock/generateMockData.ts`.

## State management

The app uses a **single `useReducer` store** for jobs, per-job timelines, action errors, and network mode. A lightweight ref map stores **optimistic rollback snapshots** (job + events) while an action is in flight.

Why this shape?

- **Jobs + timelines** are updated together often (live ticks, optimistic retries). A reducer keeps updates predictable and easy to audit.
- **URL state** (selected id + filter) stays outside the reducer so the browser back/forward buttons behave naturally and the store stays focused on “server-shaped” data.

## Live updates (simulation)

On hydrate, the provider schedules a one-shot timeout (~1.2s) to mimic an initial fetch, then dispatches `HYDRATE`.

While `network === 'online'`, a `setInterval` (~3.8s) picks a random job id (via a ref to avoid resetting the interval every render) and dispatches `LIVE_TICK`, which:

- patches `lastUpdated` (and sometimes `status`)
- appends a new timeline row

The interval is torn down whenever the dashboard is not online (for example offline mode).

## Tradeoffs

- **All-in-one context** keeps the MVP cohesive, but it will re-render consumers when the reducer updates. Mitigations included: `React.memo` on rows, memoized filtering, and a ref-backed random picker for the live loop.
- **Optimistic snapshots** use `structuredClone` for simplicity; for extremely large timelines you would switch to structural sharing or event sourcing on the server.
- **Simulated failure rate** is intentionally high (~28%) so rollback paths are easy to demo in a short session.

## Future improvements

- Virtualize the queue list (`@tanstack/react-virtual`) once timelines and row chrome grow heavier.
- Split context into `JobsContext` + `NetworkContext` to reduce unrelated renders.
- Add persisted operator preferences (column visibility, density) via `localStorage`.
- Wire to a real control plane with idempotent commands and server-driven timelines.

## Commands

```bash
npm install
npm run dev
npm run build
```

## URL examples

- `/?job=job-0042`
- `/?status=failed&job=job-0012`

Status values in the URL are lowercase (`running`, `failed`, `completed`, `pending`, `all`).
