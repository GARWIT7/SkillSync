import Sidebar from './Sidebar'
import Header from './Header'

export default function AppLayout({
  activePage,
  onNavigate,
  onLogout,
  children,
}) {
  return (
    <div className="carbon-theme min-h-dvh bg-carbon flex flex-col md:flex-row">

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">

        <Header
          activePage={activePage}
          onNavigate={onNavigate}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  )
}