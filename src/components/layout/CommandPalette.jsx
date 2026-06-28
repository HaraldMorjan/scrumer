import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useScrumerStore from '../../store/useScrumerStore.js'
import { useActiveSprint } from '../../hooks/useSelectors.js'
import { NAV } from '../../lib/constants.js'

export default function CommandPalette() {
  const open = useScrumerStore((s) => s.commandOpen)
  const setOpen = useScrumerStore((s) => s.setCommandOpen)
  const sprint = useActiveSprint()
  const items = useScrumerStore((s) => s.items)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)

  const actions = useMemo(() => {
    const nav = NAV.map((n) => ({ type: 'nav', label: `Go to ${n.label}`, path: n.path }))
    const stories = items.slice(0, 8).map((i) => ({
      type: 'item', label: i.title, sub: i.type, path: i.sprintId ? '/board' : '/backlog',
    }))
    return [...nav, ...stories]
  }, [items])

  const filtered = useMemo(() => {
    const query = q.toLowerCase()
    if (!query) return actions
    return actions.filter((a) => a.label.toLowerCase().includes(query))
  }, [actions, q])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(!open) }
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && filtered[idx]) {
        navigate(filtered[idx].path)
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, idx, navigate, setOpen])

  useEffect(() => { setIdx(0); setQ('') }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 pt-[15vh] p-4" onClick={() => setOpen(false)}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search pages, stories…"
          className="w-full border-b border-border bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-muted"
        />
        <ul className="max-h-72 overflow-y-auto p-2">
          {filtered.map((a, i) => (
            <li key={`${a.type}-${a.label}`}>
              <button
                type="button"
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${i === idx ? 'bg-accent text-white' : 'text-text hover:bg-surface-2'}`}
                onClick={() => { navigate(a.path); setOpen(false) }}
              >
                <span className="flex-1">{a.label}</span>
                {a.sub && <span className={`text-xs capitalize ${i === idx ? 'text-white/70' : 'text-muted'}`}>{a.sub}</span>}
              </button>
            </li>
          ))}
          {!filtered.length && <li className="px-3 py-6 text-center text-sm text-muted">No matches</li>}
        </ul>
        {sprint && (
          <div className="border-t border-border px-4 py-2 text-xs text-muted">
            Active: {sprint.name}
          </div>
        )}
      </div>
    </div>
  )
}
