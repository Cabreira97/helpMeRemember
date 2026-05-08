'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { pomodoroSessions, tasks } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'

export async function startPomodoroSession(
  taskId: number | null,
  durationMinutes: number = 25
) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  if (taskId) {
    const task = await db.query.tasks.findFirst({
      where: and(eq(tasks.id, taskId), eq(tasks.userId, session.user.id)),
    })
    if (!task) return { error: 'Tarefa não encontrada' }
  }

  const [pomodoro] = await db
    .insert(pomodoroSessions)
    .values({
      taskId,
      userId: session.user.id,
      durationMinutes,
      startedAt: new Date().toISOString(),
    })
    .returning()

  if (taskId) revalidatePath(`/tasks/${taskId}`)
  revalidatePath('/pomodoro')
  return { success: true, pomodoro }
}

export async function completePomodoroSession(sessionId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const [updated] = await db
    .update(pomodoroSessions)
    .set({ endedAt: new Date().toISOString(), completed: true })
    .where(and(eq(pomodoroSessions.id, sessionId), eq(pomodoroSessions.userId, session.user.id)))
    .returning()

  if (!updated) return { error: 'Sessão não encontrada' }

  if (updated.taskId) revalidatePath(`/tasks/${updated.taskId}`)
  revalidatePath('/pomodoro')
  return { success: true }
}

export async function abandonPomodoroSession(sessionId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const [updated] = await db
    .update(pomodoroSessions)
    .set({ endedAt: new Date().toISOString(), completed: false })
    .where(and(eq(pomodoroSessions.id, sessionId), eq(pomodoroSessions.userId, session.user.id)))
    .returning()

  if (!updated) return { error: 'Sessão não encontrada' }

  if (updated.taskId) revalidatePath(`/tasks/${updated.taskId}`)
  revalidatePath('/pomodoro')
  return { success: true }
}

export async function getPomodoroStats(taskId?: number) {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const query = taskId
    ? and(eq(pomodoroSessions.userId, session.user.id), eq(pomodoroSessions.taskId, taskId))
    : eq(pomodoroSessions.userId, session.user.id)

  const sessions = await db.query.pomodoroSessions.findMany({
    where: query,
    orderBy: [desc(pomodoroSessions.startedAt)],
    with: { task: true },
  })

  const completed = sessions.filter((s) => s.completed)
  const totalMinutes = completed.reduce((acc, s) => acc + s.durationMinutes, 0)

  return { sessions, completed: completed.length, totalMinutes }
}
