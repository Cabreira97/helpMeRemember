'use client'

import { useState, useTransition } from 'react'
import { CheckSquare, Square, Trash2, Plus } from 'lucide-react'
import { addSubtask, toggleSubtask, deleteSubtask } from '@/lib/actions/subtasks'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import type { TaskSubtask } from '@/lib/db/schema'

interface SubtaskListProps {
  taskId: number
  initialSubtasks: TaskSubtask[]
}

export function SubtaskList({ taskId, initialSubtasks }: SubtaskListProps) {
  const [subtasks, setSubtasks] = useState(initialSubtasks)
  const [newTitle, setNewTitle] = useState('')
  const [isPending, startTransition] = useTransition()

  const completed = subtasks.filter((s) => s.done).length

  function handleAdd() {
    if (!newTitle.trim()) return
    startTransition(async () => {
      const result = await addSubtask(taskId, newTitle.trim())
      if (result.success && result.subtask) {
        setSubtasks((prev) => [...prev, result.subtask!])
        setNewTitle('')
      }
    })
  }

  function handleToggle(id: number) {
    startTransition(async () => {
      await toggleSubtask(id)
      setSubtasks((prev) =>
        prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s))
      )
    })
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      await deleteSubtask(id)
      setSubtasks((prev) => prev.filter((s) => s.id !== id))
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">
          {completed}/{subtasks.length} concluídas
        </span>
        {subtasks.length > 0 && (
          <div className="w-32">
            <Progress value={completed} max={subtasks.length} />
          </div>
        )}
      </div>

      <ul className="space-y-1">
        {subtasks.map((subtask) => (
          <li
            key={subtask.id}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800/50 group"
          >
            <button onClick={() => handleToggle(subtask.id)} className="shrink-0">
              {subtask.done ? (
                <CheckSquare className="size-4 text-green-500" />
              ) : (
                <Square className="size-4 text-slate-500" />
              )}
            </button>
            <span
              className={`flex-1 text-sm ${
                subtask.done ? 'line-through text-slate-500' : 'text-slate-200'
              }`}
            >
              {subtask.title}
            </span>
            <button
              onClick={() => handleDelete(subtask.id)}
              className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
            >
              <Trash2 className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Nova subtarefa..."
          className="text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAdd()
            }
          }}
        />
        <Button size="sm" variant="outline" onClick={handleAdd} disabled={isPending}>
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  )
}
