import { addDays, format, differenceInCalendarDays, parseISO, isWithinInterval } from 'date-fns'

export function fmtDate(d) {
  if (!d) return '—'
  return format(typeof d === 'string' ? parseISO(d) : d, 'MMM d, yyyy')
}

export function fmtShort(d) {
  if (!d) return '—'
  return format(typeof d === 'string' ? parseISO(d) : d, 'MMM d')
}

export function sprintDayInfo(startDate, endDate) {
  const start = parseISO(startDate)
  const end = parseISO(endDate)
  const today = new Date()
  const total = differenceInCalendarDays(end, start) + 1
  const current = Math.min(total, Math.max(1, differenceInCalendarDays(today, start) + 1))
  const pct = Math.round((current / total) * 100)
  const active = isWithinInterval(today, { start, end })
  return { total, current, pct, active }
}

export function sprintDates(startDate, weeks = 2) {
  const start = parseISO(startDate)
  const end = addDays(start, weeks * 7 - 1)
  return { startDate, endDate: format(end, 'yyyy-MM-dd') }
}

export function initials(name) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
