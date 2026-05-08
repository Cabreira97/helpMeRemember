'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { updateTaskStatus } from '@/lib/actions/tasks'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'
import { parseTags, type Priority, type Status, STATUS_CONFIG } from '@/lib/utils'
import type { Task } from '@/lib/db/schema'

const KANBAN_COLUMNS: { status: Status; title: string }[] = [
  { status: 'pendente', title: '📋 Pendente' },
  { status: 'em_andamento', title: '🔄 Em Andamento' },
  { status: 'aguardando', title: '⏸️ Aguardando' },
  { status: 'concluida', title: '✅ Concluída' },
]

interface KanbanBoardProps {
  initialTasks: Task[]
}

export function KanbanBoard({ initialTasks }: KanbanBoardProps) {
  const [tasks, setTasks] = useState(initialTasks)
  const [dragging, setDragging] = useState<number | null>(null)
  const [over, setOver] = useState<Status | null>(null)
  const [isPending, startTransition] = useTransition()

  function byStatus(status: Status) {
    return tasks.filter((t) => t.status === status)
  }

  function handleDragStart(taskId: number) {
    setDragging(taskId)
  }

  function handleDrop(status: Status) {
    if (dragging === null) return
    const task = tasks.find((t) => t.id === dragging)
    if (!task || task.status === status) {
      setDragging(null)
      setOver(null)
      return
    }

    setTasks((prev) =>
      prev.map((t) =>
        t.id === dragging
          ? { ...t, status, completedAt: status === 'concluida' ? new Date().toISOString() : null }
          : t
      )
    )
    startTransition(async () => { await updateTaskStatus(dragging, status) })
    setDragging(null)
    setOver(null)
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {KANBAN_COLUMNS.map(({ status, title }) => {
        const col = byStatus(status)
        const isOver = over === status

        return (
          <div
            key={status}
            className={`flex w-72 shrink-0 flex-col rounded-xl border transition-colors ${
              isOver
                ? 'border-violet-500/50 bg-violet-500/5'
                : 'border-slate-800 bg-slate-900/50'
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setOver(status)
            }}
            onDragLeave={() => setOver(null)}
            onDrop={() => handleDrop(status)}
          >
            <div className="flex items-center justify-between p-3 border-b border-slate-800">
              <span className="text-sm font-medium text-slate-300">{title}</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                {col.length}
              </span>
            </div>

            <div className="flex flex-col gap-2 p-3 min-h-32">
              {col.map((task) => (
                <KanbanCard
                  key={task.id}
                  task={task}
                  onDragStart={() => handleDragStart(task.id)}
                  onDragEnd={() => setDragging(null)}
                  dragging={dragging === task.id}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function KanbanCard({
  task,
  onDragStart,
  onDragEnd,
  dragging,
}: {
  task: Task
  onDragStart: () => void
  onDragEnd: () => void
  dragging: boolean
}) {
  const tags = parseTags(task.tags)

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`rounded-lg border border-slate-800 bg-slate-900 p-3 cursor-grab active:cursor-grabbing select-none transition-all ${
        dragging ? 'opacity-50 scale-95' : 'hover:border-slate-700'
      }`}
    >
      <Link href={`/tasks/${task.id}`} onClick={(e) => e.stopPropagation()}>
        <p className="text-sm font-medium text-slate-100 hover:text-violet-400 transition-colors">
          <span className="text-slate-500 text-xs mr-1">#{task.id}</span>
          {task.title}
        </p>
      </Link>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority as Priority} />
        {task.project && (
          <span className="text-xs text-slate-500">{task.project}</span>
        )}
      </div>

      {tags.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
