'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { taskNotes, tasks } from '@/lib/db/schema'
import { eq, and, asc } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'

export async function addNote(taskId: number, content: string) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  if (!content.trim()) return { error: 'Nota não pode ser vazia' }

  const task = await db.query.tasks.findFirst({
    where: and(eq(tasks.id, taskId), eq(tasks.userId, session.user.id)),
  })
  if (!task) return { error: 'Tarefa não encontrada' }

  const [note] = await db
    .insert(taskNotes)
    .values({ taskId, userId: session.user.id, content: content.trim() })
    .returning()

  revalidatePath(`/tasks/${taskId}`)
  return { success: true, note }
}

export async function deleteNote(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .delete(taskNotes)
    .where(and(eq(taskNotes.id, id), eq(taskNotes.userId, session.user.id)))

  revalidatePath('/tasks')
  return { success: true }
}

export async function getNotes(taskId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return []

  return db.query.taskNotes.findMany({
    where: and(eq(taskNotes.taskId, taskId), eq(taskNotes.userId, session.user.id)),
    orderBy: [asc(taskNotes.createdAt)],
  })
}
