import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import useScrumerStore from '../store/useScrumerStore.js'
import { useBacklogItems } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import ItemCard, { ItemForm } from '../components/items/ItemCard.jsx'
import { Modal, Btn, EmptyState } from '../components/ui/index.jsx'
import { PRIORITIES } from '../lib/constants.js'

export default function BacklogPage() {
  const backlogItems = useBacklogItems()
  const addItem = useScrumerStore((s) => s.addItem)
  const deleteItem = useScrumerStore((s) => s.deleteItem)
  const epics = useScrumerStore((s) => s.epics)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filterEpic, setFilterEpic] = useState('')
  const [filterPri, setFilterPri] = useState('')

  const filtered = backlogItems.filter((i) => {
    if (query && !i.title.toLowerCase().includes(query.toLowerCase())) return false
    if (filterEpic && i.epicId !== filterEpic) return false
    if (filterPri && i.priority !== filterPri) return false
    return true
  })

  const totalPts = filtered.reduce((s, i) => s + i.storyPoints, 0)

  return (
    <>
      <TopBar
        title="Product Backlog"
        subtitle={`${backlogItems.length} items · ${backlogItems.reduce((s, i) => s + i.storyPoints, 0)} story points`}
        actions={<Btn onClick={() => setOpen(true)}><Plus className="mr-1 inline h-4 w-4" /> New item</Btn>}
      />
      <div className="p-6">
        <div className="mb-6 flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search backlog…"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent"
            />
          </div>
          <select value={filterEpic} onChange={(e) => setFilterEpic(e.target.value)} className="rounded-xl border border-border bg-surface px-3 py-2 text-sm">
            <option value="">All epics</option>
            {epics.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <select value={filterPri} onChange={(e) => setFilterPri(e.target.value)} className="rounded-xl border border-border bg-surface px-3 py-2 text-sm">
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>

        <p className="mb-4 text-xs text-muted">Showing {filtered.length} items · {totalPts} pts</p>

        {filtered.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {filtered.map((item) => (
              <div key={item.id} className="group relative">
                <ItemCard item={item} />
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="absolute right-3 top-3 rounded-lg bg-surface px-2 py-1 text-xs text-muted opacity-0 transition group-hover:opacity-100 hover:text-danger"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Search} title="Backlog is empty" description="Add user stories, bugs, and tasks to prioritize for upcoming sprints." />
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New backlog item" wide>
        <ItemForm
          onCancel={() => setOpen(false)}
          onSubmit={(data) => { addItem(data); setOpen(false) }}
        />
      </Modal>
    </>
  )
}
