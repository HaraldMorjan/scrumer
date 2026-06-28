import { useState, useMemo } from 'react'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useTodayStandups, useSprintStandups } from '../hooks/useSelectors.js'
import { TopBar } from '../components/layout/Sidebar.jsx'
import { Avatar, Btn } from '../components/ui/index.jsx'
import { format } from 'date-fns'

export default function DailyPage() {
  const sprint = useActiveSprint()
  const allMembers = useScrumerStore((s) => s.members)
  const members = useMemo(
    () => allMembers.filter((m) => m.role.includes('Developer') || m.role.includes('Lead') || m.role.includes('QA')),
    [allMembers],
  )
  const addStandup = useScrumerStore((s) => s.addStandup)
  const todayStandups = useTodayStandups(sprint?.id)
  const standups = useSprintStandups(sprint?.id)
  const getMember = useScrumerStore((s) => s.getMember)

  const [form, setForm] = useState({ memberId: members[0]?.id || '', yesterday: '', today: '', blockers: '' })
  const today = format(new Date(), 'yyyy-MM-dd')

  function submit(e) {
    e.preventDefault()
    if (!sprint || !form.memberId) return
    addStandup({ sprintId: sprint.id, ...form })
    setForm({ ...form, yesterday: form.today, today: '', blockers: '' })
  }

  const loggedIds = new Set(todayStandups.map((s) => s.memberId))

  return (
    <>
      <TopBar
        title="Daily Scrum"
        subtitle={sprint ? `${sprint.name} · ${today}` : 'Stand-up for the active sprint'}
      />
      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_20rem]">
        {!sprint ? (
          <p className="text-muted">Start a sprint to log daily standups.</p>
        ) : (
          <>
            <section className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">Today&apos;s standups</h2>
              {members.map((m) => {
                const entry = todayStandups.find((s) => s.memberId === m.id)
                return (
                  <div key={m.id} className={`rounded-2xl border p-4 ${entry ? 'border-border bg-surface' : 'border-dashed border-border bg-surface/50'}`}>
                    <div className="flex items-center gap-3">
                      <Avatar member={m} />
                      <div>
                        <p className="font-semibold">{m.name}</p>
                        <p className="text-xs text-muted">{m.role}</p>
                      </div>
                      {!entry && <span className="ml-auto text-xs text-warning">Pending</span>}
                    </div>
                    {entry && (
                      <dl className="mt-4 space-y-2 text-sm">
                        <div><dt className="text-xs font-semibold text-muted">Yesterday</dt><dd>{entry.yesterday}</dd></div>
                        <div><dt className="text-xs font-semibold text-muted">Today</dt><dd>{entry.today}</dd></div>
                        {entry.blockers && <div><dt className="text-xs font-semibold text-danger">Blockers</dt><dd className="text-danger">{entry.blockers}</dd></div>}
                      </dl>
                    )}
                  </div>
                )
              })}
            </section>

            <aside className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-bold">Log standup</h3>
              <form className="mt-4 space-y-3" onSubmit={submit}>
                <label className="block text-xs text-muted">Team member
                  <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm">
                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </label>
                <label className="block text-xs text-muted">Yesterday
                  <input value={form.yesterday} onChange={(e) => setForm({ ...form, yesterday: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
                </label>
                <label className="block text-xs text-muted">Today
                  <input required value={form.today} onChange={(e) => setForm({ ...form, today: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
                </label>
                <label className="block text-xs text-muted">Blockers
                  <input value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} placeholder="None" className="mt-1 w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm" />
                </label>
                <Btn type="submit" className="w-full">Submit</Btn>
              </form>
              <p className="mt-3 text-xs text-muted">{loggedIds.size}/{members.length} logged today</p>
            </aside>

            <section className="lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">History</h2>
              <ul className="space-y-2">
                {standups.slice(0, 10).map((s) => (
                  <li key={s.id} className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
                    <span className="text-xs text-muted">{s.date} · {getMember(s.memberId)?.name}</span>
                    <p className="mt-1"><strong>Today:</strong> {s.today}</p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </>
  )
}
