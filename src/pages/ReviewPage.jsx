import { useState } from 'react'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useSprintItems } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import { Btn, PointsBadge } from '../components/ui/index.jsx'

export default function ReviewPage() {
  const active = useActiveSprint()
  const firstSprint = useScrumerStore((s) => s.sprints[0])
  const sprint = active || firstSprint
  const items = useSprintItems(sprint?.id)
  const reviewNotes = useScrumerStore((s) => s.reviewNotes[sprint?.id]) || { demos: [], stakeholderFeedback: '', acceptedItems: [] }
  const updateReview = useScrumerStore((s) => s.updateReview)
  const addDemo = useScrumerStore((s) => s.addDemo)
  const [demoText, setDemoText] = useState('')
  const [feedback, setFeedback] = useState(reviewNotes.stakeholderFeedback || '')

  const doneItems = items.filter((i) => i.column === 'done')

  if (!sprint) return <TopBar title="Sprint Review" subtitle="No sprint available" />

  function toggleDemo(id) {
    updateReview(sprint.id, {
      demos: reviewNotes.demos.map((d) => d.id === id ? { ...d, done: !d.done } : d),
    })
  }

  function toggleAccepted(itemId) {
    const list = reviewNotes.acceptedItems || []
    updateReview(sprint.id, {
      acceptedItems: list.includes(itemId) ? list.filter((x) => x !== itemId) : [...list, itemId],
    })
  }

  return (
    <>
      <TopBar title="Sprint Review" subtitle={`Demo completed work · ${sprint.name}`} />
      <div className="grid gap-6 p-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Completed work</h2>
          <p className="mt-1 text-xs text-muted">Mark items accepted by stakeholders</p>
          <ul className="mt-4 space-y-2">
            {doneItems.map((item) => {
              const accepted = reviewNotes.acceptedItems?.includes(item.id)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleAccepted(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${accepted ? 'border-success bg-success/10' : 'border-border bg-surface-2 hover:border-accent/30'}`}
                  >
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${accepted ? 'border-success bg-success text-white' : 'border-border'}`}>
                      {accepted ? '✓' : ''}
                    </span>
                    <span className="flex-1 text-sm font-medium">{item.title}</span>
                    <PointsBadge points={item.storyPoints} />
                  </button>
                </li>
              )
            })}
            {!doneItems.length && <p className="py-6 text-center text-sm text-muted">No completed items yet — move cards to Done on the board.</p>}
          </ul>
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Demo checklist</h2>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (demoText.trim()) { addDemo(sprint.id, demoText); setDemoText('') } }}>
              <input value={demoText} onChange={(e) => setDemoText(e.target.value)} placeholder="Add demo topic…" className="flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
              <Btn type="submit">Add</Btn>
            </form>
            <ul className="mt-3 space-y-2">
              {reviewNotes.demos?.map((d) => (
                <li key={d.id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-surface-2 px-3 py-2 text-sm">
                    <input type="checkbox" checked={d.done} onChange={() => toggleDemo(d.id)} className="accent-accent" />
                    <span className={d.done ? 'line-through text-muted' : ''}>{d.text}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Stakeholder feedback</h2>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onBlur={() => updateReview(sprint.id, { stakeholderFeedback: feedback })}
              rows={5}
              placeholder="Notes from product owners and stakeholders…"
              className="mt-3 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm"
            />
          </div>
        </section>
      </div>
    </>
  )
}
