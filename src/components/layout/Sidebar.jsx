import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Layers, CalendarRange, Kanban, Users,
  Presentation, MessageSquareHeart, Command, Sun, Moon, RotateCcw,
} from 'lucide-react'
import useScrumerStore from '../../store/useScrumerStore.js'
import { useActiveSprint } from '../../hooks/useSelectors.js'
import { NAV } from '../../lib/constants.js'
import { cn } from '../../lib/utils.js'

const ICONS = {
  LayoutDashboard, Layers, CalendarRange, Kanban, Users,
  Presentation, MessageSquareHeart,
}

export default function Sidebar() {
  const location = useLocation()
  const sprint = useActiveSprint()
  const theme = useScrumerStore((s) => s.theme)
  const toggleTheme = useScrumerStore((s) => s.toggleTheme)
  const setCommandOpen = useScrumerStore((s) => s.setCommandOpen)
  const project = useScrumerStore((s) => s.project)

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-surface/80 backdrop-blur-xl">
      <div className="border-b border-border p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft">
            <Kanban className="h-5 w-5 text-accent" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">Scrumer</p>
            <p className="text-[0.65rem] text-muted">{project.name}</p>
          </div>
        </div>
        {sprint && (
          <div className="mt-4 rounded-xl border border-border bg-surface-2 p-3">
            <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-accent">Active sprint</p>
            <p className="mt-1 text-sm font-semibold">{sprint.name}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted">{sprint.goal}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 p-3">
        {NAV.map((item) => {
          const Icon = ICONS[item.icon]
          const active = location.pathname === item.path
          const done = item.ceremony && sprint?.ceremonies?.[item.ceremony]
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                active ? 'bg-accent text-white shadow-md shadow-accent/20' : 'text-muted hover:bg-surface-2 hover:text-text',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {done && !active && (
                <span className="h-1.5 w-1.5 rounded-full bg-success" title="Ceremony logged" />
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-1 border-t border-border p-3">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-text"
        >
          <Command className="h-4 w-4" />
          Command palette
          <kbd className="ml-auto rounded border border-border bg-surface-2 px-1.5 font-mono text-[0.6rem]">⌘K</kbd>
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-text"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </aside>
  )
}

export function TopBar({ title, subtitle, actions }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function ResetButton() {
  const reset = useScrumerStore((s) => s.resetDemo)
  return (
    <button
      type="button"
      onClick={() => { if (confirm('Reset all data to demo seed?')) reset() }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-danger"
    >
      <RotateCcw className="h-3 w-3" /> Reset demo
    </button>
  )
}
