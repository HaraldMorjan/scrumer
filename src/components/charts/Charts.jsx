export function BurndownChart({ data, height = 180 }) {
  if (!data.length) return null
  const max = Math.max(...data.map((d) => d.ideal), 1)
  const w = 100 / data.length

  return (
    <svg viewBox={`0 0 100 ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none" role="img" aria-label="Sprint burndown chart">
      {data.map((d, i) => (
        <g key={d.day}>
          {d.actual !== null && (
            <rect
              x={i * w + w * 0.15}
              y={height - (d.actual / max) * (height - 20)}
              width={w * 0.35}
              height={(d.actual / max) * (height - 20)}
              fill="var(--accent)"
              opacity="0.7"
              rx="0.5"
            />
          )}
          <rect
            x={i * w + w * 0.55}
            y={height - (d.ideal / max) * (height - 20)}
            width={w * 0.3}
            height={(d.ideal / max) * (height - 20)}
            fill="var(--muted)"
            opacity="0.3"
            rx="0.5"
          />
        </g>
      ))}
      <polyline
        fill="none"
        stroke="var(--accent)"
        strokeWidth="0.8"
        points={data.filter((d) => d.actual !== null).map((d, i) => `${i * w + w * 0.3},${height - (d.actual / max) * (height - 20)}`).join(' ')}
      />
    </svg>
  )
}

export function VelocityChart({ data, height = 140 }) {
  if (!data.length) return <p className="py-8 text-center text-sm text-muted">Complete sprints to see velocity</p>
  const max = Math.max(...data.map((d) => d.committed), 1)

  return (
    <div className="flex items-end justify-around gap-3" style={{ height }}>
      {data.map((d) => (
        <div key={d.name} className="flex flex-1 flex-col items-center gap-1">
          <span className="font-mono text-[0.6rem] text-muted">{d.velocity}</span>
          <div className="relative flex w-full max-w-12 flex-col items-center justify-end" style={{ height: height - 30 }}>
            <div
              className="w-full rounded-t-md bg-muted/30"
              style={{ height: `${(d.committed / max) * 100}%`, minHeight: 4 }}
              title={`Committed: ${d.committed}`}
            />
            <div
              className="absolute bottom-0 w-full rounded-t-md bg-accent"
              style={{ height: `${(d.velocity / max) * 100}%`, minHeight: 4 }}
              title={`Velocity: ${d.velocity}`}
            />
          </div>
          <span className="text-[0.6rem] font-medium text-muted">{d.name.replace('Sprint ', 'S')}</span>
        </div>
      ))}
    </div>
  )
}
