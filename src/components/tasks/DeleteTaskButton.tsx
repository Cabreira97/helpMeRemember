'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { deleteTask } from '@/lib/actions/tasks'

export function DeleteTaskButton({ taskId }: { taskId: number }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return
    startTransition(async () => {
      await deleteTask(taskId)
      router.push('/tasks')
    })
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}>
      <Trash2 className="size-4 text-slate-400 hover:text-red-400" />
    </Button>
  )
}
