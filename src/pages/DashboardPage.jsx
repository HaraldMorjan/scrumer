import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Circle, Zap } from 'lucide-react'
import useScrumerStore from '../store/useScrumerStore.js'
import { useActiveSprint, useSprintItems, useBurndownData, useVelocityHistory } from '../hooks/useSelectors.js'
import { TopBar, ResetButton } from '../components/layout/Sidebar.jsx'
import { BurndownChart, VelocityChart } from '../components/charts/Charts.jsx'
import { Avatar } from '../components/ui/index.jsx'
import { fmtDate, sprintDayInfo } from '../lib/utils.js'
import { NAV } from '../lib/constants.js'

export default function DashboardPage() {
  const sprint = useActiveSprint()
  const items = useSprintItems(sprint?.id)
  const burndownData = useBurndownData(sprint?.id)
  const velocityHistory = useVelocityHistory()
  const activity = useScrumerStore((s) => s.activity)
  const members = useScrumerStore((s) => s.members)
  const project = useScrumerStore((s) => s.project)

  const done = items.filter((i) => i.column === 'done')
  const donePts = done.reduce((s, i) => s + i.storyPoints, 0)
  const totalPts = sprint?.committedPoints || 0
  const dayInfo = sprint ? sprintDayInfo(sprint.startDate, sprint.endDate) : null

  const ceremonies = sprint ? [
    { key: 'planning', label: 'Sprint Planning', path: '/planning' },
    { key: 'daily', label: 'Daily Scrum', path: '/daily' },
    { key: 'review', label: 'Sprint Review', path: '/review' },
    { key: 'retro', label: 'Retrospective', path: '/retro' },
  ] : []

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle={project.description}
        actions={<ResetButton />}
      />
      <div className="space-y-6 p-6">
        {!sprint ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-lg font-semibold">No active sprint</p>
            <p className="mt-2 text-sm text-muted">Create one in Sprint Planning to get started.</p>
            <Link to="/planning" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white">
              Go to Planning <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Sprint hero */}
            <section className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">{sprint.name}</p>
                  <h2 className="mt-1 text-xl font-bold">{sprint.goal}</h2>
                  <p className="mt-2 text-sm text-muted">{fmtDate(sprint.startDate)} → {fmtDate(sprint.endDate)}</p>
                </div>
                {dayInfo && (
                  <div className="text-right">
                    <p className="font-mono text-3xl font-bold tabular-nums">Day {dayInfo.current}<span className="text-lg text-muted">/{dayInfo.total}</span></p>
                    <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-elevated">
                      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${dayInfo.pct}%` }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-4">
                {[
                  { label: 'Committed', value: `${totalPts} pts` },
                  { label: 'Completed', value: `${donePts} pts` },
                  { label: 'Stories done', value: `${done.length}/${items.length}` },
                  { label: 'Remaining', value: `${totalPts - donePts} pts` },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-border bg-surface-2 p-4">
                    <p className="text-xs text-muted">{s.label}</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Burndown */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted">Burndown</h3>
                <div className="mt-4 flex gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-accent" /> Actual</span>
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-muted/50" /> Ideal</span>
                </div>
                <BurndownChart data={burndownData} />
                <div className="mt-1 flex justify-between text-[0.6rem] text-muted">
                  {burndownData.map((d) => <span key={d.day}>{d.label}</span>)}
                </div>
              </section>

              {/* Velocity */}
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted">Velocity history</h3>
                <VelocityChart data={velocityHistory} />
              </section>
            </div>

            {/* Ceremonies checklist */}
            <section className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">Scrum ceremonies</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {ceremonies.map((c) => {
                  const done = sprint.ceremonies?.[c.key]
                  return (
                    <Link
                      key={c.key}
                      to={c.path}
                      className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-4 transition hover:border-accent/40"
                    >
                      {done ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted" />}
                      <span className="text-sm font-medium">{c.label}</span>
                    </Link>
                  )
                })}
                <Link to="/board" className="flex items-center gap-3 rounded-xl border border-accent/30 bg-accent-soft p-4 transition hover:border-accent">
                  <Zap className="h-5 w-5 text-accent" />
                  <span className="text-sm font-medium text-accent">Sprint Board →</span>
                </Link>
              </div>
            </section>

            {/* Team + activity */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">Team</h3>
                <ul className="space-y-3">
                  {members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3">
                      <Avatar member={m} />
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted">{m.role}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">Activity</h3>
                <ul className="max-h-64 space-y-2 overflow-y-auto">
                  {activity.slice(0, 12).map((a) => (
                    <li key={a.id} className="rounded-lg bg-surface-2 px-3 py-2 text-xs">
                      <span className="text-muted">{new Date(a.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      <p className="mt-0.5 text-text">{a.text}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </div>
    </>
  )
}
