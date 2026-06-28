import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format, addDays } from 'date-fns'
import { SEED } from '../lib/seed.js'
import { uid } from '../lib/utils.js'

const useScrumerStore = create(
  persist(
    (set, get) => ({
      ...structuredClone(SEED),
      theme: 'dark',
      commandOpen: false,

      // ── UI ──────────────────────────────────────────────────────────────
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setCommandOpen: (commandOpen) => set({ commandOpen }),

      // ── Helpers ─────────────────────────────────────────────────────────
      getMember: (id) => get().members.find((m) => m.id === id),
      getEpic: (id) => get().epics.find((e) => e.id === id),
      getItem: (id) => get().items.find((i) => i.id === id),
      getSprint: (id) => get().sprints.find((s) => s.id === id),

      activeSprint: () => get().sprints.find((s) => s.status === 'active'),

      backlogItems: () => get().items.filter((i) => !i.sprintId),

      sprintItems: (sprintId) => {
        const id = sprintId ?? get().activeSprint()?.id
        return get().items.filter((i) => i.sprintId === id)
      },

      logActivity: (text, type = 'info', extra = {}) =>
        set((s) => ({
          activity: [{ id: uid('a'), at: new Date().toISOString(), text, type, ...extra }, ...s.activity].slice(0, 100),
        })),

      // ── Backlog ─────────────────────────────────────────────────────────
      addItem: (data) => {
        const item = {
          id: uid('i'),
          epicId: data.epicId || null,
          type: data.type || 'story',
          title: data.title,
          description: data.description || '',
          storyPoints: Number(data.storyPoints) || 0,
          priority: data.priority || 'medium',
          assigneeId: data.assigneeId || null,
          labels: data.labels || [],
          acceptanceCriteria: data.acceptanceCriteria || [],
          column: null,
          sprintId: null,
        }
        set((s) => ({ items: [item, ...s.items] }))
        get().logActivity(`Added "${item.title}" to backlog`, 'item', { itemId: item.id })
        return item
      },

      updateItem: (id, patch) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),

      deleteItem: (id) => {
        const item = get().getItem(id)
        set((s) => ({ items: s.items.filter((i) => i.id !== id) }))
        if (item) get().logActivity(`Removed "${item.title}"`, 'item')
      },

      moveItemColumn: (itemId, column) => {
        set((s) => ({
          items: s.items.map((i) => (i.id === itemId ? { ...i, column } : i)),
        }))
        const item = get().getItem(itemId)
        if (item && column === 'done') {
          get().logActivity(`"${item.title}" completed`, 'item', { itemId })
        }
      },

      // ── Sprints ─────────────────────────────────────────────────────────
      createSprint: ({ name, goal, startDate, endDate, itemIds = [] }) => {
        const sprint = {
          id: uid('s'),
          name,
          goal,
          startDate,
          endDate,
          status: 'planning',
          velocity: null,
          committedPoints: 0,
          ceremonies: { planning: true, daily: false, review: false, retro: false },
        }
        const points = itemIds.reduce((sum, id) => {
          const item = get().getItem(id)
          return sum + (item?.storyPoints || 0)
        }, 0)
        sprint.committedPoints = points

        set((s) => ({
          sprints: [sprint, ...s.sprints],
          items: s.items.map((i) =>
            itemIds.includes(i.id)
              ? { ...i, sprintId: sprint.id, column: i.column || 'todo' }
              : i,
          ),
          reviewNotes: { ...s.reviewNotes, [sprint.id]: { demos: [], stakeholderFeedback: '', acceptedItems: [] } },
        }))
        get().logActivity(`${name} created — ${itemIds.length} items (${points} pts)`, 'sprint')
        return sprint
      },

      startSprint: (sprintId) => {
        set((s) => ({
          sprints: s.sprints.map((sp) => {
            if (sp.id === sprintId) return { ...sp, status: 'active' }
            if (sp.status === 'active') return { ...sp, status: 'completed', velocity: get().calcVelocity(sp.id) }
            return sp
          }),
        }))
        const sprint = get().getSprint(sprintId)
        get().logActivity(`${sprint?.name} is now active`, 'sprint')
      },

      completeSprint: (sprintId) => {
        const doneIds = get()
          .sprintItems(sprintId)
          .filter((i) => i.column === 'done')
          .map((i) => i.id)
        const velocity = get().calcVelocity(sprintId)

        set((s) => ({
          sprints: s.sprints.map((sp) =>
            sp.id === sprintId ? { ...sp, status: 'completed', velocity } : sp,
          ),
          items: s.items.map((i) =>
            i.sprintId === sprintId && i.column !== 'done'
              ? { ...i, sprintId: null, column: null }
              : i,
          ),
        }))
        get().logActivity(`Sprint completed — velocity ${velocity} pts`, 'sprint')
        return { velocity, doneIds }
      },

      addToSprint: (sprintId, itemId) => {
        set((s) => ({
          items: s.items.map((i) =>
            i.id === itemId ? { ...i, sprintId, column: 'todo' } : i,
          ),
          sprints: s.sprints.map((sp) =>
            sp.id === sprintId
              ? {
                  ...sp,
                  committedPoints:
                    sp.committedPoints + (get().getItem(itemId)?.storyPoints || 0),
                }
              : sp,
          ),
        }))
      },

      removeFromSprint: (itemId) => {
        const item = get().getItem(itemId)
        set((s) => ({
          items: s.items.map((i) =>
            i.id === itemId ? { ...i, sprintId: null, column: null } : i,
          ),
          sprints: s.sprints.map((sp) =>
            sp.id === item?.sprintId
              ? { ...sp, committedPoints: Math.max(0, sp.committedPoints - (item?.storyPoints || 0)) }
              : sp,
          ),
        }))
      },

      calcVelocity: (sprintId) =>
        get()
          .sprintItems(sprintId)
          .filter((i) => i.column === 'done')
          .reduce((sum, i) => sum + (i.storyPoints || 0), 0),

      burndownData: (sprintId) => {
        const sprint = get().getSprint(sprintId)
        if (!sprint) return []
        const start = new Date(sprint.startDate)
        const end = new Date(sprint.endDate)
        const totalDays = Math.ceil((end - start) / 86400000) + 1
        const committed = sprint.committedPoints
        const items = get().sprintItems(sprintId)
        const donePoints = items.filter((i) => i.column === 'done').reduce((s, i) => s + i.storyPoints, 0)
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
      },

      velocityHistory: () =>
        get()
          .sprints.filter((s) => s.status === 'completed' && s.velocity != null)
          .slice(-6)
          .map((s) => ({ name: s.name, velocity: s.velocity, committed: s.committedPoints })),

      // ── Daily Scrum ─────────────────────────────────────────────────────
      addStandup: ({ sprintId, memberId, yesterday, today, blockers }) => {
        const entry = {
          id: uid('st'),
          sprintId,
          date: format(new Date(), 'yyyy-MM-dd'),
          memberId,
          yesterday,
          today,
          blockers: blockers || '',
        }
        set((s) => ({
          standups: [entry, ...s.standups],
          sprints: s.sprints.map((sp) =>
            sp.id === sprintId
              ? { ...sp, ceremonies: { ...sp.ceremonies, daily: true } }
              : sp,
          ),
        }))
        get().logActivity(`Standup logged by ${get().getMember(memberId)?.name}`, 'daily')
      },

      todayStandups: (sprintId) => {
        const today = format(new Date(), 'yyyy-MM-dd')
        return get().standups.filter((s) => s.sprintId === sprintId && s.date === today)
      },

      // ── Retrospective ───────────────────────────────────────────────────
      addRetroItem: (sprintId, category, text) => {
        const item = { id: uid('r'), sprintId, category, text, votes: 0, voterIds: [] }
        set((s) => ({
          retroItems: [item, ...s.retroItems],
          sprints: s.sprints.map((sp) =>
            sp.id === sprintId
              ? { ...sp, ceremonies: { ...sp.ceremonies, retro: true } }
              : sp,
          ),
        }))
      },

      voteRetro: (itemId, memberId) => {
        set((s) => ({
          retroItems: s.retroItems.map((r) => {
            if (r.id !== itemId) return r
            if (r.voterIds.includes(memberId)) {
              return { ...r, votes: r.votes - 1, voterIds: r.voterIds.filter((v) => v !== memberId) }
            }
            return { ...r, votes: r.votes + 1, voterIds: [...r.voterIds, memberId] }
          }),
        }))
      },

      sprintRetroItems: (sprintId) => get().retroItems.filter((r) => r.sprintId === sprintId),

      // ── Sprint Review ───────────────────────────────────────────────────
      updateReview: (sprintId, patch) =>
        set((s) => ({
          reviewNotes: {
            ...s.reviewNotes,
            [sprintId]: { ...s.reviewNotes[sprintId], ...patch },
          },
          sprints: s.sprints.map((sp) =>
            sp.id === sprintId
              ? { ...sp, ceremonies: { ...sp.ceremonies, review: true } }
              : sp,
          ),
        })),

      addDemo: (sprintId, text) => {
        const notes = get().reviewNotes[sprintId] || { demos: [], stakeholderFeedback: '', acceptedItems: [] }
        get().updateReview(sprintId, { demos: [...notes.demos, { id: uid('d'), text, done: false }] })
      },

      resetDemo: () => set(structuredClone(SEED)),
    }),
    { name: 'scrumer-store-v1' },
  ),
)

export default useScrumerStore
