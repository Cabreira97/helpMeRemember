'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { taskSubtasks, tasks } from '@/lib/db/schema'
import { eq, and, max } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'

export async function addSubtask(taskId: number, title: string) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  if (!title.trim()) return { error: 'Título não pode ser vazio' }

  const task = await db.query.tasks.findFirst({
    where: and(eq(tasks.id, taskId), eq(tasks.userId, session.user.id)),
  })
  if (!task) return { error: 'Tarefa não encontrada' }

  const [maxPos] = await db
    .select({ max: max(taskSubtasks.position) })
    .from(taskSubtasks)
    .where(eq(taskSubtasks.taskId, taskId))

  const position = (maxPos?.max ?? -1) + 1

  const [subtask] = await db
    .insert(taskSubtasks)
    .values({ taskId, title: title.trim(), position })
    .returning()

  revalidatePath(`/tasks/${taskId}`)
  return { success: true, subtask }
}

export async function toggleSubtask(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const subtask = await db.query.taskSubtasks.findFirst({
    where: eq(taskSubtasks.id, id),
    with: { task: true },
  })

  if (!subtask || subtask.task?.userId !== session.user.id) {
    return { error: 'Subtarefa não encontrada' }
  }

  await db
    .update(taskSubtasks)
    .set({ done: !subtask.done })
    .where(eq(taskSubtasks.id, id))

  revalidatePath(`/tasks/${subtask.taskId}`)
  return { success: true }
}

export async function deleteSubtask(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const subtask = await db.query.taskSubtasks.findFirst({
    where: eq(taskSubtasks.id, id),
    with: { task: true },
  })

  if (!subtask || subtask.task?.userId !== session.user.id) {
    return { error: 'Subtarefa não encontrada' }
  }

  await db.delete(taskSubtasks).where(eq(taskSubtasks.id, id))

  revalidatePath(`/tasks/${subtask.taskId}`)
  return { success: true }
}
