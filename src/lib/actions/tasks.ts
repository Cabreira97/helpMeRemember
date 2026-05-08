'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import {
  tasks,
  taskDependencies,
  taskNotes,
  taskSubtasks,
  reminders,
  pomodoroSessions,
  notifications,
} from '@/lib/db/schema'
import { eq, and, inArray, desc, asc } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'
import { stringifyTags } from '@/lib/utils'
import { z } from 'zod'

const taskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  priority: z.enum(['urgente', 'alta', 'media', 'baixa']).default('media'),
  status: z
    .enum(['pendente', 'em_andamento', 'aguardando', 'concluida', 'cancelada'])
    .default('pendente'),
  project: z.string().optional(),
  tags: z.array(z.string()).default([]),
  estimatedMinutes: z.number().int().positive().optional(),
  githubLink: z.string().url().optional().or(z.literal('')),
})

export async function createTask(formData: z.infer<typeof taskSchema>) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const parsed = taskSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos' }

  const { tags, githubLink, ...rest } = parsed.data

  const [task] = await db
    .insert(tasks)
    .values({
      ...rest,
      userId: session.user.id,
      tags: stringifyTags(tags),
      githubLink: githubLink || null,
    })
    .returning()

  revalidatePath('/tasks')
  revalidatePath('/kanban')
  revalidatePath('/dashboard')
  return { success: true, task }
}

export async function updateTask(id: number, formData: Partial<z.infer<typeof taskSchema>>) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const existing = await db.query.tasks.findFirst({
    where: and(eq(tasks.id, id), eq(tasks.userId, session.user.id)),
  })
  if (!existing) return { error: 'Tarefa não encontrada' }

  const { tags, githubLink, ...rest } = formData

  await db
    .update(tasks)
    .set({
      ...rest,
      ...(tags !== undefined && { tags: stringifyTags(tags) }),
      ...(githubLink !== undefined && { githubLink: githubLink || null }),
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.user.id)))

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${id}`)
  revalidatePath('/kanban')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateTaskStatus(
  id: number,
  status: 'pendente' | 'em_andamento' | 'aguardando' | 'concluida' | 'cancelada'
) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const completedAt = status === 'concluida' ? new Date().toISOString() : null

  await db
    .update(tasks)
    .set({ status, completedAt, updatedAt: new Date().toISOString() })
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.user.id)))

  if (status === 'concluida') {
    await notifyDependentsUnblocked(id, session.user.id)
  }

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${id}`)
  revalidatePath('/kanban')
  revalidatePath('/dashboard')
  return { success: true }
}

async function notifyDependentsUnblocked(completedTaskId: number, userId: string) {
  const deps = await db.query.taskDependencies.findMany({
    where: eq(taskDependencies.dependsOnId, completedTaskId),
    with: { task: true },
  })
  for (const dep of deps) {
    if (dep.task && dep.task.userId === userId) {
      await db.insert(notifications).values({
        userId,
        taskId: dep.taskId,
        type: 'dependency_unblocked',
        message: `A tarefa "#${dep.taskId} ${dep.task.title}" está desbloqueada!`,
      })
    }
  }
}

export async function deleteTask(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .delete(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.user.id)))

  revalidatePath('/tasks')
  revalidatePath('/kanban')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function getTasks(filters?: {
  status?: string[]
  priority?: string[]
  project?: string
  tag?: string
  search?: string
}) {
  const session = await getServerSession(authOptions)
  if (!session) return []

  const allTasks = await db.query.tasks.findMany({
    where: eq(tasks.userId, session.user.id),
    orderBy: [asc(tasks.status), desc(tasks.createdAt)],
  })

  let filtered = allTasks

  if (filters?.status?.length) {
    filtered = filtered.filter((t) => filters.status!.includes(t.status))
  }
  if (filters?.priority?.length) {
    filtered = filtered.filter((t) => filters.priority!.includes(t.priority))
  }
  if (filters?.project) {
    filtered = filtered.filter((t) => t.project === filters.project)
  }
  if (filters?.tag) {
    filtered = filtered.filter((t) => {
      try {
        const tags: string[] = JSON.parse(t.tags)
        return tags.includes(filters.tag!)
      } catch {
        return false
      }
    })
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase()
    filtered = filtered.filter(
      (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
    )
  }

  return filtered
}

export async function getTask(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return null

  return db.query.tasks.findFirst({
    where: and(eq(tasks.id, id), eq(tasks.userId, session.user.id)),
    with: {
      notes: { orderBy: [asc(taskNotes.createdAt)] },
      subtasks: { orderBy: [asc(taskSubtasks.position)] },
      reminders: { where: eq(reminders.fired, false) },
      pomodoroSessions: { orderBy: [desc(pomodoroSessions.startedAt)] },
      dependencies: { with: { dependsOn: true } },
      blockedBy: { with: { task: true } },
    },
  })
}

export async function addTaskDependency(taskId: number, dependsOnId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  if (taskId === dependsOnId) return { error: 'Uma tarefa não pode depender de si mesma' }

  await db.insert(taskDependencies).values({ taskId, dependsOnId })
  revalidatePath(`/tasks/${taskId}`)
  return { success: true }
}

export async function removeTaskDependency(taskId: number, dependsOnId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .delete(taskDependencies)
    .where(
      and(
        eq(taskDependencies.taskId, taskId),
        eq(taskDependencies.dependsOnId, dependsOnId)
      )
    )
  revalidatePath(`/tasks/${taskId}`)
  return { success: true }
}

export async function getDashboardData() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const activeTasks = await db.query.tasks.findMany({
    where: and(
      eq(tasks.userId, session.user.id),
      inArray(tasks.status, ['pendente', 'em_andamento', 'aguardando'])
    ),
    orderBy: [desc(tasks.createdAt)],
  })

  const today = new Date().toISOString().slice(0, 10)
  const pendingReminders = await db.query.reminders.findMany({
    where: and(eq(reminders.userId, session.user.id), eq(reminders.fired, false)),
    with: { task: true },
  })

  const todayReminders = pendingReminders.filter((r) => r.remindAt.startsWith(today))

  return {
    tasks: activeTasks,
    todayReminders,
    counts: {
      urgente: activeTasks.filter((t) => t.priority === 'urgente').length,
      alta: activeTasks.filter((t) => t.priority === 'alta').length,
      em_andamento: activeTasks.filter((t) => t.status === 'em_andamento').length,
      pendente: activeTasks.filter((t) => t.status === 'pendente').length,
      aguardando: activeTasks.filter((t) => t.status === 'aguardando').length,
    },
  }
}
