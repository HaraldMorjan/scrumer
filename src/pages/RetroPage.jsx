import { useState } from 'react'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useSprintRetroItems } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import { Btn } from '../components/ui/index.jsx'
import { RETRO_CATEGORIES } from '../lib/constants.js'

export default function RetroPage() {
  const active = useActiveSprint()
  const firstSprint = useScrumerStore((s) => s.sprints[0])
  const sprint = active || firstSprint
  const retroItems = useSprintRetroItems(sprint?.id)
  const addRetroItem = useScrumerStore((s) => s.addRetroItem)
  const voteRetro = useScrumerStore((s) => s.voteRetro)
  const members = useScrumerStore((s) => s.members)
  const [text, setText] = useState('')
  const [category, setCategory] = useState('continue')
  const voterId = members[0]?.id

  if (!sprint) return <TopBar title="Retrospective" subtitle="No sprint available" />

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    addRetroItem(sprint.id, category, text.trim())
    setText('')
  }

  return (
    <>
      <TopBar title="Sprint Retrospective" subtitle={`Reflect & improve · ${sprint.name}`} />
      <div className="p-6">
        <form className="mb-6 flex flex-wrap gap-3 rounded-2xl border border-border bg-surface p-4" onSubmit={submit}>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm">
            {RETRO_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share an insight…"
            className="min-w-[200px] flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm"
          />
          <Btn type="submit">Add</Btn>
        </form>

        <div className="grid gap-4 lg:grid-cols-3">
          {RETRO_CATEGORIES.map((cat) => {
            const items = retroItems.filter((r) => r.category === cat.id).sort((a, b) => b.votes - a.votes)
            return (
              <section key={cat.id} className="rounded-2xl border border-border bg-surface p-4">
                <h2 className="flex items-center gap-2 text-sm font-bold" style={{ color: cat.color }}>
                  <span>{cat.emoji}</span> {cat.label}
                </h2>
                <ul className="mt-4 space-y-2">
                  {items.map((item) => (
                    <li key={item.id} className="rounded-xl border border-border bg-surface-2 p-3">
                      <p className="text-sm">{item.text}</p>
                      <button
                        type="button"
                        onClick={() => voteRetro(item.id, voterId)}
                        className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition ${item.voterIds?.includes(voterId) ? 'bg-accent text-white' : 'bg-elevated text-muted hover:text-text'}`}
                      >
                        ▲ {item.votes}
                      </button>
                    </li>
                  ))}
                  {!items.length && <p className="py-6 text-center text-xs text-muted">No items yet</p>}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
