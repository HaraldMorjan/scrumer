import { cn } from '../../lib/utils.js'

export function Badge({ children, color, className }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide', className)}
      style={{ backgroundColor: `${color}22`, color }}
    >
      {children}
    </span>
  )
}

export function Avatar({ member, size = 'md' }) {
  if (!member) return null
  const sizes = { sm: 'h-6 w-6 text-[0.6rem]', md: 'h-8 w-8 text-xs', lg: 'h-10 w-10 text-sm' }
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white', sizes[size])}
      style={{ backgroundColor: member.avatar }}
      title={`${member.name} · ${member.role}`}
    >
      {member.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
    </span>
  )
}

export function Btn({ children, variant = 'primary', className, ...props }) {
  const variants = {
    primary: 'bg-accent text-white hover:brightness-110 shadow-lg shadow-accent/20',
    ghost: 'border border-border bg-surface text-muted hover:text-text hover:border-accent/40',
    danger: 'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20',
  }
  return (
    <button
      type="button"
      className={cn('rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50', variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={onClose}>
      <div
        className={cn('max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl', wide ? 'max-w-2xl' : 'max-w-lg')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" className="rounded-lg p-1 text-muted hover:text-text" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PointsBadge({ points }) {
  return (
    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-accent-soft px-1.5 font-mono text-xs font-bold text-accent">
      {points}
    </span>
  )
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
      {Icon && <Icon className="mb-3 h-10 w-10 text-muted opacity-50" />}
      <p className="font-semibold text-text">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
    </div>
  )
}
