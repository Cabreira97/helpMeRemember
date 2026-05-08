'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { createTask, updateTask } from '@/lib/actions/tasks'
import type { Task } from '@/lib/db/schema'
import { parseTags } from '@/lib/utils'
import { X } from 'lucide-react'

interface TaskFormProps {
  task?: Task
  onSuccess?: () => void
}

export function TaskForm({ task, onSuccess }: TaskFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(task ? parseTags(task.tags) : [])

  function addTag() {
    const t = tagInput.trim().replace(/^#/, '')
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t])
    }
    setTagInput('')
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    const data = {
      title: fd.get('title') as string,
      description: (fd.get('description') as string) || undefined,
      priority: fd.get('priority') as 'urgente' | 'alta' | 'media' | 'baixa',
      status: (fd.get('status') as any) || 'pendente',
      project: (fd.get('project') as string) || undefined,
      tags,
      estimatedMinutes: fd.get('estimatedMinutes')
        ? Number(fd.get('estimatedMinutes'))
        : undefined,
      githubLink: (fd.get('githubLink') as string) || undefined,
    }

    startTransition(async () => {
      const result = task
        ? await updateTask(task.id, data)
        : await createTask(data)

      if ('error' in result && result.error) {
        setError(result.error)
      } else {
        onSuccess?.()
        if (!task) router.push('/tasks')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      <div>
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          name="title"
          defaultValue={task?.title}
          placeholder="O que precisa ser feito?"
          required
          autoFocus
        />
      </div>

      <div>
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={task?.description ?? ''}
          placeholder="Detalhes adicionais..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priority">Prioridade</Label>
          <Select id="priority" name="priority" defaultValue={task?.priority ?? 'media'}>
            <option value="urgente">🔴 Urgente</option>
            <option value="alta">🟠 Alta</option>
            <option value="media">🟡 Média</option>
            <option value="baixa">🟢 Baixa</option>
          </Select>
        </div>

        {task && (
          <div>
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={task.status}>
              <option value="pendente">⏳ Pendente</option>
              <option value="em_andamento">🔄 Em Andamento</option>
              <option value="aguardando">⏸️ Aguardando</option>
              <option value="concluida">✅ Concluída</option>
              <option value="cancelada">❌ Cancelada</option>
            </Select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="project">Projeto</Label>
          <Input
            id="project"
            name="project"
            defaultValue={task?.project ?? ''}
            placeholder="ex: chatlabs-admin"
          />
        </div>

        <div>
          <Label htmlFor="estimatedMinutes">Estimativa (min)</Label>
          <Input
            id="estimatedMinutes"
            name="estimatedMinutes"
            type="number"
            defaultValue={task?.estimatedMinutes ?? ''}
            placeholder="ex: 120"
            min={1}
          />
        </div>
      </div>

      <div>
        <Label>Tags</Label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Adicionar tag..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addTag}>
            +
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-xs text-slate-300"
              >
                #{tag}
                <button type="button" onClick={() => removeTag(tag)}>
                  <X className="size-3 hover:text-red-400" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="githubLink">Link do GitHub (PR/Issue)</Label>
        <Input
          id="githubLink"
          name="githubLink"
          type="url"
          defaultValue={task?.githubLink ?? ''}
          placeholder="https://github.com/org/repo/pull/88"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => (onSuccess ? onSuccess() : router.back())}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Salvando...' : task ? 'Atualizar Tarefa' : 'Criar Tarefa'}
        </Button>
      </div>
    </form>
  )
}
