import { format, addDays, subDays } from 'date-fns'

const today = new Date()
const sprintStart = format(subDays(today, 4), 'yyyy-MM-dd')
const sprintEnd = format(addDays(today, 6), 'yyyy-MM-dd')

export const SEED = {
  project: {
    name: 'Nova Platform',
    description: 'Enterprise SaaS rebuild — Scrum team workspace',
  },
  members: [
    { id: 'm1', name: 'Harald Morjan', role: 'Tech Lead', avatar: '#43a047' },
    { id: 'm2', name: 'Alex Rivera', role: 'Product Owner', avatar: '#f97316' },
    { id: 'm3', name: 'Sam Chen', role: 'Scrum Master', avatar: '#22c55e' },
    { id: 'm4', name: 'Jordan Lee', role: 'Developer', avatar: '#3b82f6' },
    { id: 'm5', name: 'Casey Morgan', role: 'Developer', avatar: '#a855f7' },
    { id: 'm6', name: 'Riley Park', role: 'QA Engineer', avatar: '#ec4899' },
  ],
  epics: [
    { id: 'e1', title: 'Authentication & SSO', color: '#43a047' },
    { id: 'e2', title: 'Analytics Dashboard', color: '#66bb6a' },
    { id: 'e3', title: 'API Gateway Migration', color: '#26a69a' },
  ],
  items: [
    {
      id: 'i1', epicId: 'e1', type: 'story', title: 'OAuth2 login with Azure AD',
      description: 'Implement OAuth2 authorization code flow with PKCE for enterprise SSO.',
      storyPoints: 8, priority: 'high', assigneeId: 'm4',
      labels: ['auth', 'security'], acceptanceCriteria: ['AD login works', 'Token refresh', 'Logout clears session'],
      column: 'done', sprintId: 's1',
    },
    {
      id: 'i2', epicId: 'e1', type: 'story', title: 'Role-based access control matrix',
      description: 'Define and enforce RBAC roles across all API endpoints.',
      storyPoints: 5, priority: 'high', assigneeId: 'm5',
      labels: ['auth'], acceptanceCriteria: ['Admin/Editor/Viewer roles', 'Middleware checks', 'Audit log'],
      column: 'review', sprintId: 's1',
    },
    {
      id: 'i3', epicId: 'e2', type: 'story', title: 'Real-time metrics widget library',
      description: 'Reusable chart widgets fed by WebSocket streams.',
      storyPoints: 8, priority: 'medium', assigneeId: 'm4',
      labels: ['frontend', 'realtime'], acceptanceCriteria: ['Line/bar/donut widgets', '<100ms update', 'Theming'],
      column: 'inprogress', sprintId: 's1',
    },
    {
      id: 'i4', epicId: 'e2', type: 'bug', title: 'Dashboard flickers on tab switch',
      description: 'Chart components remount causing visible flash when switching browser tabs.',
      storyPoints: 2, priority: 'critical', assigneeId: 'm6',
      labels: ['bug', 'ux'], acceptanceCriteria: ['No flicker on visibility change'],
      column: 'inprogress', sprintId: 's1',
    },
    {
      id: 'i5', epicId: 'e3', type: 'story', title: 'Migrate rate limiting to API gateway',
      description: 'Move throttling from app layer to Kong gateway with per-tenant quotas.',
      storyPoints: 5, priority: 'medium', assigneeId: 'm5',
      labels: ['api', 'infra'], acceptanceCriteria: ['Kong plugin configured', 'Per-tenant limits', 'Fallback 429'],
      column: 'todo', sprintId: 's1',
    },
    {
      id: 'i6', epicId: 'e3', type: 'task', title: 'Document API versioning strategy',
      description: 'Write ADR for v1/v2 coexistence and deprecation policy.',
      storyPoints: 3, priority: 'low', assigneeId: 'm1',
      labels: ['docs'], acceptanceCriteria: ['ADR published', 'Team reviewed'],
      column: 'todo', sprintId: 's1',
    },
    {
      id: 'i7', epicId: 'e1', type: 'story', title: 'MFA enrollment flow',
      description: 'TOTP and SMS backup for multi-factor authentication.',
      storyPoints: 8, priority: 'high', assigneeId: null,
      labels: ['auth', 'security'], acceptanceCriteria: ['TOTP setup', 'Recovery codes'],
      column: null, sprintId: null,
    },
    {
      id: 'i8', epicId: 'e2', type: 'spike', title: 'Evaluate Chart.js vs Recharts perf',
      description: 'Benchmark rendering 10k data points across chart libraries.',
      storyPoints: 3, priority: 'medium', assigneeId: null,
      labels: ['research'], acceptanceCriteria: ['Benchmark doc', 'Recommendation'],
      column: null, sprintId: null,
    },
    {
      id: 'i9', epicId: 'e3', type: 'story', title: 'Webhook retry with dead-letter queue',
      description: 'Reliable webhook delivery with exponential backoff.',
      storyPoints: 5, priority: 'high', assigneeId: null,
      labels: ['api'], acceptanceCriteria: ['3 retries', 'DLQ dashboard', 'Alert on failure'],
      column: null, sprintId: null,
    },
  ],
  sprints: [
    {
      id: 's0', name: 'Sprint 12', goal: 'Ship auth MVP and dashboard foundation',
      startDate: format(subDays(today, 18), 'yyyy-MM-dd'),
      endDate: format(subDays(today, 5), 'yyyy-MM-dd'),
      status: 'completed', velocity: 34, committedPoints: 36,
    },
    {
      id: 's1', name: 'Sprint 13', goal: 'Complete SSO rollout and stabilize analytics widgets',
      startDate: sprintStart, endDate: sprintEnd,
      status: 'active', velocity: null, committedPoints: 31,
      ceremonies: { planning: true, daily: true, review: false, retro: false },
    },
  ],
  standups: [
    { id: 'st1', sprintId: 's1', date: format(subDays(today, 1), 'yyyy-MM-dd'), memberId: 'm4', yesterday: 'Finished OAuth token refresh edge cases', today: 'Metrics widget WebSocket handler', blockers: '' },
    { id: 'st2', sprintId: 's1', date: format(subDays(today, 1), 'yyyy-MM-dd'), memberId: 'm5', yesterday: 'RBAC middleware for admin routes', today: 'Rate limit Kong plugin config', blockers: 'Waiting on infra API key' },
    { id: 'st3', sprintId: 's1', date: format(today, 'yyyy-MM-dd'), memberId: 'm4', yesterday: 'WebSocket reconnect logic', today: 'Widget theming API', blockers: '' },
    { id: 'st4', sprintId: 's1', date: format(today, 'yyyy-MM-dd'), memberId: 'm6', yesterday: 'Reproduced tab-switch flicker', today: 'Fix + regression test', blockers: '' },
  ],
  retroItems: [],
  reviewNotes: {
    s1: { demos: [], stakeholderFeedback: '', acceptedItems: [] },
  },
  activity: [
    { id: 'a1', at: subDays(today, 4).toISOString(), text: 'Sprint 13 started — 6 items committed (31 pts)', type: 'sprint' },
    { id: 'a2', at: subDays(today, 2).toISOString(), text: 'OAuth2 login moved to Done', type: 'item', itemId: 'i1' },
    { id: 'a3', at: subDays(today, 1).toISOString(), text: 'Daily Scrum logged for 4 members', type: 'daily' },
  ],
}
