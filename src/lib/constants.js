export const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'var(--col-todo)' },
  { id: 'inprogress', label: 'In Progress', color: 'var(--col-progress)' },
  { id: 'review', label: 'In Review', color: 'var(--col-review)' },
  { id: 'done', label: 'Done', color: 'var(--col-done)' },
]

export const ITEM_TYPES = [
  { id: 'story', label: 'User Story', color: '#43a047' },
  { id: 'bug', label: 'Bug', color: '#ef4444' },
  { id: 'task', label: 'Task', color: '#3b82f6' },
  { id: 'spike', label: 'Spike', color: '#f59e0b' },
]

export const PRIORITIES = [
  { id: 'critical', label: 'Critical', color: '#ef4444' },
  { id: 'high', label: 'High', color: '#f97316' },
  { id: 'medium', label: 'Medium', color: '#eab308' },
  { id: 'low', label: 'Low', color: '#64748b' },
]

export const RETRO_CATEGORIES = [
  { id: 'start', label: 'Start doing', emoji: '🚀', color: '#22c55e' },
  { id: 'stop', label: 'Stop doing', emoji: '🛑', color: '#ef4444' },
  { id: 'continue', label: 'Continue doing', emoji: '✅', color: '#43a047' },
]

export const SPRINT_STATUS = {
  planning: { label: 'Planning', color: '#f59e0b' },
  active: { label: 'Active', color: '#22c55e' },
  completed: { label: 'Completed', color: '#64748b' },
}

export const NAV = [
  { path: '/', label: 'Dashboard', icon: 'LayoutDashboard', ceremony: null },
  { path: '/backlog', label: 'Product Backlog', icon: 'Layers', ceremony: null },
  { path: '/planning', label: 'Sprint Planning', icon: 'CalendarRange', ceremony: 'planning' },
  { path: '/board', label: 'Sprint Board', icon: 'Kanban', ceremony: null },
  { path: '/daily', label: 'Daily Scrum', icon: 'Users', ceremony: 'daily' },
  { path: '/review', label: 'Sprint Review', icon: 'Presentation', ceremony: 'review' },
  { path: '/retro', label: 'Retrospective', icon: 'MessageSquareHeart', ceremony: 'retro' },
]
