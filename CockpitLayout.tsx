import { useOpsCockpit } from '../context/OpsCockpitContext'
import { HeaderBar } from './HeaderBar'
import { NetworkBanner } from './NetworkBanner'
import { QueueList } from './QueueList'
import { DetailPanel } from './DetailPanel'
import { Timeline } from './Timeline'
import { ToastHost } from './ToastHost'

export function CockpitLayout() {
  const { network } = useOpsCockpit()

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <HeaderBar />
      <NetworkBanner network={network} />

      <div className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col lg:flex-row">
        <aside className="flex h-[min(52vh,480px)] w-full shrink-0 flex-col border-slate-800 lg:h-auto lg:max-h-none lg:min-h-0 lg:w-[380px] lg:border-r">
          <QueueList />
        </aside>

        <main className="min-h-[280px] min-w-0 flex-1 border-t border-slate-800 lg:border-t-0">
          <DetailPanel />
        </main>
      </div>

      <section className="h-56 shrink-0 border-t border-slate-800 bg-slate-950 lg:h-52">
        <Timeline />
      </section>

      <ToastHost />
    </div>
  )
}
