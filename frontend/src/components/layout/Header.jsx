import {
  House,
  ChevronRight,
  UserRound,
} from 'lucide-react'

export default function Header({
  activePage = 'Dashboard',
  onNavigate,
}) {
  return (
    <header
      className="
        carbon-theme
        sticky top-0 z-20
        flex items-center justify-between
        gap-3 min-h-18
        px-4 md:px-8 py-3
        bg-carbon-sidebar
        border-b border-carbon-border
      "
    >
      {/* Breadcrumb Navigation */}

      <nav
        aria-label="Breadcrumb"
        className="min-w-0"
      >
        <ol className="
          flex items-center gap-2
          text-sm min-w-0
        ">
          <li className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('Dashboard')}
              aria-label="Go to dashboard"
              className="
                flex items-center gap-2
                rounded-control p-1
                text-foreground-muted
                hover:text-brand
                transition-colors
              "
            >
              <House
                size={17}
                aria-hidden="true"
              />

              <span className="hidden sm:inline">
                Workspace
              </span>
            </button>
          </li>

          <li
            aria-hidden="true"
            className="text-foreground-subtle shrink-0"
          >
            <ChevronRight size={15} />
          </li>

          <li
            aria-current="page"
            className="
              font-medium text-foreground
              truncate
            "
          >
            {activePage}
          </li>
        </ol>
      </nav>

      {/* Profile Shortcut */}

      <button
        type="button"
        onClick={() => onNavigate('Profile')}
        aria-label="View your profile"
        className="
          flex items-center gap-3
          rounded-control p-2
          shrink-0
          hover:bg-carbon-elevated
          transition-colors
        "
      >
        <div className="
          flex items-center justify-center
          size-10 rounded-full
          bg-brand-soft text-brand
        ">
          <UserRound
            size={20}
            aria-hidden="true"
          />
        </div>

        <div className="hidden sm:block text-left">
          <p className="
            text-sm font-semibold
            text-foreground
          ">
            My Account
          </p>

          <p className="
            text-xs text-foreground-muted
            mt-0.5
          ">
            View profile
          </p>
        </div>

        <ChevronRight
          size={16}
          aria-hidden="true"
          className="
            hidden md:block
            text-foreground-subtle
          "
        />
      </button>
    </header>
  )
}