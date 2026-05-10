import { useState } from 'react'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="surface-grid min-h-screen">
      <div className="flex min-h-screen">
        <Sidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />

        <div className="min-w-0 flex-1">
          <Topbar onOpenSidebar={() => setMobileOpen(true)} />
          <main className="px-4 py-6 md:px-7 md:py-7">
            <div className="mx-auto max-w-[1760px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
