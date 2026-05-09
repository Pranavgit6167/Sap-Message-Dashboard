import { Menu } from 'lucide-react'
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
          <main className="px-4 py-5 md:px-8 md:py-8">
            <div className="mx-auto max-w-[1720px]">{children}</div>
          </main>
        </div>
      </div>

      {!mobileOpen ? (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="glass-panel fixed bottom-5 left-5 z-40 rounded-2xl p-3 text-slate-100 xl:hidden"
        >
          <Menu size={20} />
        </button>
      ) : null}
    </div>
  )
}
