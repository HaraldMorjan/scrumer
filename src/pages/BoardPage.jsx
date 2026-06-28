import { Link } from 'react-router-dom'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useSprintItems } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import SprintBoard from '../components/board/SprintBoard.jsx'
import { Btn } from '../components/ui/index.jsx'
import { COLUMNS } from '../lib/constants.js'

export default function BoardPage() {
  const sprint = useActiveSprint()
  const items = useSprintItems(sprint?.id)
  const completeSprint = useScrumerStore((s) => s.completeSprint)

  const stats = COLUMNS.map((col) => ({
    ...col,
    count: items.filter((i) => (i.column || 'todo') === col.id).length,
    pts: items.filter((i) => (i.column || 'todo') === col.id).reduce((s, i) => s + i.storyPoints, 0),
  }))

  function handleComplete() {
    if (!confirm('Complete this sprint? Undone items return to the backlog.')) return
    completeSprint(sprint.id)
  }

  return (
    <>
      <TopBar
        title="Sprint Board"
        subtitle={sprint ? `${sprint.name} — drag cards across columns` : 'No active sprint'}
        actions={
          sprint && (
            <Btn variant="ghost" onClick={handleComplete}>Complete sprint</Btn>
          )
        }
      />
      <div className="p-6">
        {!sprint ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center">
            <p className="font-semibold">No active sprint</p>
            <Link to="/planning" className="mt-3 inline-block text-sm text-accent hover:underline">Plan a sprint →</Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap gap-3">
              {stats.map((s) => (
                <div key={s.id} className="flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="font-mono text-xs text-muted">{s.count} · {s.pts}pts</span>
                </div>
              ))}
            </div>
            <SprintBoard />
          </>
        )}
      </div>
    </>
  )
}
