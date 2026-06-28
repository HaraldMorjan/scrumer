import { useState } from 'react'
import useScrumerStore from '../../store/useScrumerStore.js'
import { ITEM_TYPES, PRIORITIES } from '../../lib/constants.js'
import { Badge, Avatar, PointsBadge, Btn } from '../ui/index.jsx'
import { cn } from '../../lib/utils.js'

const inputCls = 'w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20'

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  )
}

function useStateForm(initial) {
  const [form, setForm] = useState({
    title: initial.title || '',
    description: initial.description || '',
    type: initial.type || 'story',
    storyPoints: initial.storyPoints ?? 3,
    priority: initial.priority || 'medium',
    assigneeId: initial.assigneeId || '',
    epicId: initial.epicId || '',
    labels: (initial.labels || []).join(', '),
    criteria: (initial.acceptanceCriteria || []).join('\n'),
  })
  return [form, setForm]
}

export default function ItemCard({ item, compact, onClick, draggableProps, dragHandleProps }) {
  const getMember = useScrumerStore((s) => s.getMember)
  const getEpic = useScrumerStore((s) => s.getEpic)
  const member = getMember(item.assigneeId)
  const epic = getEpic(item.epicId)
  const typeMeta = ITEM_TYPES.find((t) => t.id === item.type) || ITEM_TYPES[0]
  const priMeta = PRIORITIES.find((p) => p.id === item.priority)

  return (
    <article
      className={cn(
        'rounded-xl border border-border bg-surface-2 p-3 shadow-sm transition hover:border-accent/30 hover:shadow-md',
        compact && 'p-2.5',
      )}
      onClick={onClick}
      {...draggableProps}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge color={typeMeta.color}>{typeMeta.label}</Badge>
          {priMeta && item.priority !== 'medium' && (
            <Badge color={priMeta.color}>{priMeta.label}</Badge>
          )}
        </div>
        <div {...dragHandleProps} className="cursor-grab text-muted hover:text-text active:cursor-grabbing" aria-hidden="true">⠿</div>
      </div>
      <h3 className="mt-2 text-sm font-semibold leading-snug text-text">{item.title}</h3>
      {!compact && item.description && (
        <p className="mt-1 line-clamp-2 text-xs text-muted">{item.description}</p>
      )}
      {epic && (
        <p className="mt-2 text-[0.65rem] font-medium" style={{ color: epic.color }}>
          {epic.title}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {item.labels?.slice(0, 3).map((l) => (
            <span key={l} className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[0.6rem] text-muted">{l}</span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <PointsBadge points={item.storyPoints} />
          {member && <Avatar member={member} size="sm" />}
        </div>
      </div>
    </article>
  )
}

export function ItemForm({ initial = {}, onSubmit, onCancel }) {
  const epics = useScrumerStore((s) => s.epics)
  const members = useScrumerStore((s) => s.members)
  const [form, setForm] = useStateForm(initial)

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    onSubmit({
      ...form,
      storyPoints: Number(form.storyPoints) || 0,
      labels: form.labels.split(',').map((l) => l.trim()).filter(Boolean),
      acceptanceCriteria: form.criteria.split('\n').map((l) => l.trim()).filter(Boolean),
    })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field label="Title"><input required value={form.title} onChange={set('title')} className={inputCls} /></Field>
      <Field label="Description"><textarea value={form.description} onChange={set('description')} rows={3} className={inputCls} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <select value={form.type} onChange={set('type')} className={inputCls}>
            {ITEM_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </Field>
        <Field label="Story points">
          <input type="number" min="0" max="21" value={form.storyPoints} onChange={set('storyPoints')} className={inputCls} />
        </Field>
        <Field label="Priority">
          <select value={form.priority} onChange={set('priority')} className={inputCls}>
            {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </Field>
        <Field label="Assignee">
          <select value={form.assigneeId} onChange={set('assigneeId')} className={inputCls}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Epic">
        <select value={form.epicId} onChange={set('epicId')} className={inputCls}>
          <option value="">None</option>
          {epics.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
      </Field>
      <Field label="Labels (comma-separated)"><input value={form.labels} onChange={set('labels')} placeholder="auth, api" className={inputCls} /></Field>
      <Field label="Acceptance criteria (one per line)"><textarea value={form.criteria} onChange={set('criteria')} rows={3} className={inputCls} /></Field>
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>}
        <Btn type="submit">Save</Btn>
      </div>
    </form>
  )
}
