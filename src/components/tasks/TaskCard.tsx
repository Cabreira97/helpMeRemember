'use client'

import Link from 'next/link'
import { Clock, Tag, FolderOpen, CheckSquare } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { parseTags, formatRelative, type Priority, type Status } from '@/lib/utils'
import type { Task } from '@/lib/db/schema'
import { updateTaskStatus } from '@/lib/actions/tasks'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'

interface TaskCardProps {
  task: Task
  compact?: boolean
}

const QUICK_ACTIONS: { status: Status; label: string }[] = [
  { status: 'em_andamento', label: '▶ Iniciar' },
  { status: 'concluida', label: '✓ Concluir' },
  { status: 'aguardando', label: '⏸ Aguardar' },
]

export function TaskCard({ task, compact = false }: TaskCardProps) {
  const [isPending, startTransition] = useTransition()
  const tags = parseTags(task.tags)

  function handleStatusChange(status: Status) {
    startTransition(async () => { await updateTaskStatus(task.id, status) })
  }

  return (
    <Card className="group hover:border-slate-700 transition-all">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <Link href={`/tasks/${task.id}`} className="hover:text-violet-400 transition-colors">
            <p className="font-medium text-slate-100 truncate">
              <span className="text-slate-500 text-xs mr-1">#{task.id}</span>
              {task.title}
            </p>
          </Link>
          {!compact && task.description && (
            <p className="mt-1 text-xs text-slate-400 line-clamp-2">{task.description}</p>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <PriorityBadge priority={task.priority as Priority} />
          <StatusBadge status={task.status as Status} />
        </div>
      </div>

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {task.project && (
            <span className="flex items-center gap-1">
              <FolderOpen className="size-3" />
              {task.project}
            </span>
          )}
          {tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="size-3" />
              {tags.slice(0, 3).join(', ')}
              {tags.length > 3 && ` +${tags.length - 3}`}
            </span>
          )}
          {task.estimatedMinutes && (
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {task.estimatedMinutes < 60
                ? `${task.estimatedMinutes}min`
                : `${Math.floor(task.estimatedMinutes / 60)}h`}
            </span>
          )}
          <span className="ml-auto">{formatRelative(task.createdAt)}</span>
        </div>
      )}

      {!compact && task.status !== 'concluida' && task.status !== 'cancelada' && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800 pt-3 opacity-0 group-hover:opacity-100 transition-opacity">
          {QUICK_ACTIONS.filter((a) => a.status !== task.status).map((action) => (
            <Button
              key={action.status}
              size="sm"
              variant="ghost"
              className="text-xs py-1 h-auto"
              disabled={isPending}
              onClick={() => handleStatusChange(action.status)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </Card>
  )
}
