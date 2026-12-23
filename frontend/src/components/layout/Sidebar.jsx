import {
  LayoutDashboard,
  BriefcaseBusiness,
  Layers,
  CalendarDays,
  Sparkles,
  FileText,
  UserRound,
  LogOut,
  GraduationCap,
  Menu,
  X,
} from 'lucide-react'

import { useState } from 'react'

const navigationGroups = [
  {
    title: 'Workspace',
    items: [
      {
        name: 'Dashboard',
        icon: LayoutDashboard,
        color: 'text-brand',
      },
      {
        name: 'Applications',
        icon: BriefcaseBusiness,
        color: 'text-application',
      },
      {
        name: 'My Skills',
        icon: Layers,
        color: 'text-skill',
      },
      {
        name: 'Interviews',
        icon: CalendarDays,
        color: 'text-interview',
      },
    ],
  },
  {
    title: 'AI Tools',
    items: [
      {
        name: 'AI Analyzer',
        icon: Sparkles,
        color: 'text-ai',
      },
      {
        name: 'Resume Import',
        icon: FileText,
        color: 'text-resume',
      },
    ],
  },
  {
    title: 'Account',
    items: [
      {
        name: 'Profile',
        icon: UserRound,
        color: 'text-foreground-muted',
      },
    ],
  },
]

export default function Sidebar({
  activePage,
  onNavigate,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleNavigate(page) {
    onNavigate(page)
    setMobileOpen(false)
  }

  return (
    <aside
      className="
        carbon-theme
        w-full md:w-64
        md:sticky md:top-0
        md:h-dvh md:overflow-y-auto
        bg-carbon-sidebar
        border-b md:border-b-0 md:border-r
        border-carbon-border
        flex flex-col shrink-0
      "
    >
      {/* Brand */}

      <div className="
        flex items-center justify-between
        gap-3 px-5 py-6
      ">
        <div className="flex items-center gap-3">
          <div className="
            flex items-center justify-center
            size-11 rounded-xl
            bg-brand text-brand-foreground
            shrink-0
          ">
            <GraduationCap
              size={26}
              aria-hidden="true"
            />
          </div>

          <div>
            <div className="
              text-xl font-bold
              tracking-tight text-foreground
            ">
              Skill<span className="text-brand">Sync</span>
            </div>

            <p className="
              text-[11px] text-foreground-muted
              mt-0.5
            ">
              Career workspace
            </p>
          </div>
        </div>

        {/* Mobile Menu Toggle */}

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={
            mobileOpen
              ? 'Close navigation'
              : 'Open navigation'
          }
          aria-expanded={mobileOpen}
          aria-controls="sidebar-navigation"
          className="
            md:hidden p-2 rounded-control
            text-foreground-muted
            hover:bg-carbon-elevated
            hover:text-foreground
          "
        >
          {mobileOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Navigation Container */}

      <div
        id="sidebar-navigation"
        className={`
          ${mobileOpen ? 'flex' : 'hidden'}
          md:flex flex-col flex-1
          px-3 pb-4
        `}
      >
        <nav
          aria-label="Main navigation"
          className="space-y-7"
        >
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="
                px-3 mb-3
                text-[10px] font-semibold
                uppercase tracking-widest
                text-foreground-subtle
              ">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive =
                    activePage === item.name

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() =>
                        handleNavigate(item.name)
                      }
                      aria-current={
                        isActive ? 'page' : undefined
                      }
                      className={`
                        relative flex items-center
                        gap-3 w-full px-3 py-3
                        rounded-control text-left
                        text-sm transition-colors
                        ${
                          isActive
                            ? 'bg-brand-soft text-brand font-semibold'
                            : 'text-foreground-muted hover:bg-carbon-elevated hover:text-foreground'
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className={`
                          shrink-0
                          ${
                            isActive
                              ? 'text-brand'
                              : item.color
                          }
                        `}
                      />

                      <span className="flex-1">
                        {item.name}
                      </span>

                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="
                            absolute right-0
                            h-6 w-[3px]
                            rounded-l-full
                            bg-brand
                          "
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}

        <div className="mt-auto pt-8">
          <div className="
            border-t border-carbon-border
            pt-4
          ">
            <button
              type="button"
              onClick={onLogout}
              className="
                flex items-center gap-3
                w-full px-3 py-3
                rounded-control text-sm
                text-foreground-muted
                hover:bg-danger-soft
                hover:text-danger
                transition-colors
              "
            >
              <LogOut
                size={19}
                aria-hidden="true"
                className="text-danger"
              />

              Logout
            </button>
          </div>

          <p className="
            mt-4 text-center text-[10px]
            text-foreground-subtle
          ">
            SkillSync · Career management
          </p>
        </div>
      </div>
    </aside>
  )
}