'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { reminders, tasks } from '@/lib/db/schema'
import { eq, and, lte, desc } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'
import { addMinutes, addHours, addDays, parseISO, format } from 'date-fns'
import { z } from 'zod'

const reminderSchema = z.object({
  taskId: z.number().int().positive(),
  remindAt: z.string().datetime(),
})

export async function createReminder(taskId: number, remindAt: string) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const parsed = reminderSchema.safeParse({ taskId, remindAt })
  if (!parsed.success) return { error: 'Dados inválidos' }

  const task = await db.query.tasks.findFirst({
    where: and(eq(tasks.id, taskId), eq(tasks.userId, session.user.id)),
  })
  if (!task) return { error: 'Tarefa não encontrada' }

  const [reminder] = await db
    .insert(reminders)
    .values({ taskId, userId: session.user.id, remindAt })
    .returning()

  revalidatePath(`/tasks/${taskId}`)
  return { success: true, reminder }
}

export async function createReminderRelative(
  taskId: number,
  amount: number,
  unit: 'minutes' | 'hours' | 'days'
) {
  const now = new Date()
  let remindAt: Date

  if (unit === 'minutes') remindAt = addMinutes(now, amount)
  else if (unit === 'hours') remindAt = addHours(now, amount)
  else remindAt = addDays(now, amount)

  return createReminder(taskId, remindAt.toISOString())
}

export async function deleteReminder(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .delete(reminders)
    .where(and(eq(reminders.id, id), eq(reminders.userId, session.user.id)))

  revalidatePath('/tasks')
  return { success: true }
}

export async function snoozeReminder(reminderId: number, minutes: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  const reminder = await db.query.reminders.findFirst({
    where: and(eq(reminders.id, reminderId), eq(reminders.userId, session.user.id)),
  })
  if (!reminder) return { error: 'Lembrete não encontrado' }

  const newTime = addMinutes(new Date(), minutes).toISOString()

  await db.update(reminders).set({ remindAt: newTime, fired: false }).where(eq(reminders.id, reminderId))

  // Increment snooze count on the task
  await db
    .update(tasks)
    .set({ snoozeCount: (reminder.taskId ? 1 : 0) + 1 })
    .where(eq(tasks.id, reminder.taskId))

  revalidatePath('/tasks')
  return { success: true }
}

export async function getReminders(taskId: number) {
  const session = await getServerSession(authOptions)
  if (!session) return []

  return db.query.reminders.findMany({
    where: and(eq(reminders.taskId, taskId), eq(reminders.userId, session.user.id)),
    orderBy: [desc(reminders.remindAt)],
  })
}

// Called by cron job to fire due reminders
export async function fireDueReminders() {
  const now = new Date().toISOString()

  const due = await db.query.reminders.findMany({
    where: and(eq(reminders.fired, false), lte(reminders.remindAt, now)),
    with: { task: true, user: true },
  })

  const { notifications } = await import('@/lib/db/schema')

  for (const reminder of due) {
    if (!reminder.task) continue

    await db.insert(notifications).values({
      userId: reminder.userId,
      taskId: reminder.taskId,
      type: 'reminder',
      message: `Lembrete: ${reminder.task.title}`,
    })

    await db
      .update(reminders)
      .set({ fired: true })
      .where(eq(reminders.id, reminder.id))
  }

  return { fired: due.length }
}

