import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { OpsCockpitProvider } from './context/OpsCockpitContext'
import { CockpitLayout } from './components/CockpitLayout'

function CockpitRoute() {
  return (
    <OpsCockpitProvider>
      <CockpitLayout />
    </OpsCockpitProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<CockpitRoute />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  )
}
