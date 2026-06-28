import {
  DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors, useDroppable,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import useScrumerStore from '../../store/useScrumerStore.js'
import { useActiveSprint, useSprintItems } from '../../hooks/useSelectors.js'
import { COLUMNS } from '../../lib/constants.js'
import ItemCard from '../items/ItemCard.jsx'

function SortableCard({ item }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}>
      <ItemCard item={item} draggableProps={attributes} dragHandleProps={listeners} />
    </div>
  )
}

function Column({ col, items }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id })
  return (
    <div ref={setNodeRef} className={`flex w-72 shrink-0 flex-col rounded-2xl border bg-surface/60 transition ${isOver ? 'border-accent ring-2 ring-accent/20' : 'border-border'}`}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: col.color }} />
        <h3 className="text-sm font-semibold">{col.label}</h3>
        <span className="ml-auto rounded-full bg-elevated px-2 py-0.5 font-mono text-xs text-muted">{items.length}</span>
      </div>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3" style={{ minHeight: 320, maxHeight: 'calc(100vh - 220px)' }}>
          {items.map((item) => <SortableCard key={item.id} item={item} />)}
        </div>
      </SortableContext>
    </div>
  )
}

export default function SprintBoard() {
  const sprint = useActiveSprint()
  const items = useSprintItems(sprint?.id)
  const moveItemColumn = useScrumerStore((s) => s.moveItemColumn)
  const [activeId, setActiveId] = useState(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  if (!sprint) return null

  const byColumn = (colId) => items.filter((i) => (i.column || 'todo') === colId)
  const activeItem = items.find((i) => i.id === activeId)

  function onDragEnd({ active, over }) {
    setActiveId(null)
    if (!over) return
    const overId = over.id
    let targetCol = COLUMNS.find((c) => c.id === overId)?.id
    if (!targetCol) {
      const overItem = items.find((i) => i.id === overId)
      targetCol = overItem?.column || 'todo'
    }
    if (targetCol) moveItemColumn(active.id, targetCol)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <Column key={col.id} col={col} items={byColumn(col.id)} />
        ))}
      </div>
      <DragOverlay>
        {activeItem ? <ItemCard item={activeItem} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
