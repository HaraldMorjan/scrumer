import { useMemo } from 'react'
import useScrumerStore from '../store/useScrumerStore.js'
import { addDays, format } from 'date-fns'

/** Active sprint — stable reference from the sprints array. */
export function useActiveSprint() {
  return useScrumerStore((s) => s.sprints.find((sp) => sp.status === 'active') ?? null)
}

export function useBacklogItems() {
  const items = useScrumerStore((s) => s.items)
  return useMemo(() => items.filter((i) => !i.sprintId), [items])
}

export function useSprintItems(sprintId) {
  const items = useScrumerStore((s) => s.items)
  return useMemo(
    () => (sprintId ? items.filter((i) => i.sprintId === sprintId) : []),
    [items, sprintId],
  )
}

export function useBurndownData(sprintId) {
  const sprints = useScrumerStore((s) => s.sprints)
  const items = useScrumerStore((s) => s.items)

  return useMemo(() => {
    const sprint = sprints.find((sp) => sp.id === sprintId)
    if (!sprint) return []

    const start = new Date(sprint.startDate)
    const end = new Date(sprint.endDate)
    const totalDays = Math.ceil((end - start) / 86400000) + 1
    const committed = sprint.committedPoints
    const sprintItems = items.filter((i) => i.sprintId === sprintId)
    const donePoints = sprintItems
      .filter((i) => i.column === 'done')
      .reduce((sum, i) => sum + i.storyPoints, 0)
    const remaining = committed - donePoints

    const points = []
    for (let d = 0; d < totalDays; d++) {
      const ideal = Math.round(committed - (committed / (totalDays - 1 || 1)) * d)
      const dayDate = addDays(start, d)
      const isPast = dayDate <= new Date()
      const actual = isPast
        ? d === totalDays - 1
          ? remaining
          : Math.round(committed - (donePoints * (d + 1)) / totalDays)
        : null
      points.push({
        day: d + 1,
        label: format(dayDate, 'EEE'),
        ideal: Math.max(0, ideal),
        actual: actual !== null ? Math.max(0, actual) : null,
      })
    }
    return points
  }, [sprints, items, sprintId])
}

export function useVelocityHistory() {
  const sprints = useScrumerStore((s) => s.sprints)
  return useMemo(
    () =>
      sprints
        .filter((s) => s.status === 'completed' && s.velocity != null)
        .slice(-6)
        .map((s) => ({ name: s.name, velocity: s.velocity, committed: s.committedPoints })),
    [sprints],
  )
}

export function useTodayStandups(sprintId) {
  const standups = useScrumerStore((s) => s.standups)
  return useMemo(() => {
    if (!sprintId) return []
    const today = format(new Date(), 'yyyy-MM-dd')
    return standups.filter((st) => st.sprintId === sprintId && st.date === today)
  }, [standups, sprintId])
}

export function useSprintRetroItems(sprintId) {
  const retroItems = useScrumerStore((s) => s.retroItems)
  return useMemo(
    () => (sprintId ? retroItems.filter((r) => r.sprintId === sprintId) : []),
    [retroItems, sprintId],
  )
}

export function useSprintStandups(sprintId) {
  const standups = useScrumerStore((s) => s.standups)
  return useMemo(
    () => (sprintId ? standups.filter((st) => st.sprintId === sprintId) : []),
    [standups, sprintId],
  )
}
