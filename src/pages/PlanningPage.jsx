import { useState } from 'react'
import { format, addDays } from 'date-fns'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useBacklogItems } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import ItemCard from '../components/items/ItemCard.jsx'
import { Btn, PointsBadge } from '../components/ui/index.jsx'
import { fmtDate } from '../lib/utils.js'

export default function PlanningPage() {
  const backlogItems = useBacklogItems()
  const sprints = useScrumerStore((s) => s.sprints)
  const createSprint = useScrumerStore((s) => s.createSprint)
  const startSprint = useScrumerStore((s) => s.startSprint)
  const activeSprint = useActiveSprint()
  const planningSprint = sprints.find((s) => s.status === 'planning')

  const [name, setName] = useState(`Sprint ${sprints.length + 1}`)
  const [goal, setGoal] = useState('')
  const [weeks, setWeeks] = useState(2)
  const [selected, setSelected] = useState([])

  const startDate = format(new Date(), 'yyyy-MM-dd')
  const endDate = format(addDays(new Date(), weeks * 7 - 1), 'yyyy-MM-dd')
  const selectedPts = selected.reduce((s, id) => {
    const item = backlogItems.find((i) => i.id === id)
    return s + (item?.storyPoints || 0)
  }, 0)

  function toggleItem(id) {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  function handleCreate() {
    if (!name.trim() || !selected.length) return
    const sprint = createSprint({ name, goal, startDate, endDate, itemIds: selected })
    startSprint(sprint.id)
    setSelected([])
    setGoal('')
  }

  return (
    <>
      <TopBar
        title="Sprint Planning"
        subtitle="Select backlog items, define the sprint goal, and commit capacity"
      />
      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_22rem]">
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">Backlog candidates</h2>
          <div className="space-y-3">
            {backlogItems.map((item) => {
              const on = selected.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className={`block w-full text-left transition ${on ? 'ring-2 ring-accent rounded-xl' : ''}`}
                >
                  <ItemCard item={item} compact />
                </button>
              )
            })}
            {!backlogItems.length && (
              <p className="py-8 text-center text-sm text-muted">No backlog items — add some first.</p>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          {activeSprint && (
            <div className="rounded-2xl border border-success/30 bg-success/5 p-4">
              <p className="text-xs font-semibold uppercase text-success">Active sprint</p>
              <p className="mt-1 font-bold">{activeSprint.name}</p>
              <p className="text-sm text-muted">{activeSprint.committedPoints} pts committed</p>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="font-bold">New sprint</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-muted">Sprint name
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
              </label>
              <label className="block text-xs text-muted">Sprint goal
                <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} placeholder="What will we achieve?" className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
              </label>
              <label className="block text-xs text-muted">Duration (weeks)
                <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm">
                  <option value={1}>1 week</option>
                  <option value={2}>2 weeks</option>
                  <option value={3}>3 weeks</option>
                </select>
              </label>
              <p className="text-xs text-muted">{fmtDate(startDate)} → {fmtDate(endDate)}</p>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-2 p-3">
              <span className="text-sm text-muted">Selected</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm">{selected.length} items</span>
                <PointsBadge points={selectedPts} />
              </div>
            </div>

            <Btn
              className="mt-4 w-full"
              disabled={!selected.length || !goal.trim()}
              onClick={handleCreate}
            >
              Create & start sprint
            </Btn>
          </div>

          {planningSprint && (
            <div className="rounded-2xl border border-warning/30 bg-warning/5 p-4 text-sm">
              <p className="font-semibold text-warning">Planning in progress</p>
              <p className="mt-1 text-muted">{planningSprint.name} — start it from the dashboard.</p>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
