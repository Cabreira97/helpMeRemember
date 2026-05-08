'use server'

import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { notifications } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { authOptions } from '@/lib/auth'

export async function getNotifications(limit = 20) {
  const session = await getServerSession(authOptions)
  if (!session) return []

  return db.query.notifications.findMany({
    where: eq(notifications.userId, session.user.id),
    orderBy: [desc(notifications.createdAt)],
    limit,
    with: { task: true },
  })
}

export async function getUnreadCount() {
  const session = await getServerSession(authOptions)
  if (!session) return 0

  const unread = await db.query.notifications.findMany({
    where: and(
      eq(notifications.userId, session.user.id),
      eq(notifications.read, false)
    ),
    columns: { id: true },
  })

  return unread.length
}

export async function markNotificationRead(id: number) {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .update(notifications)
    .set({ read: true })
    .where(and(eq(notifications.id, id), eq(notifications.userId, session.user.id)))

  revalidatePath('/')
  return { success: true }
}

export async function markAllNotificationsRead() {
  const session = await getServerSession(authOptions)
  if (!session) return { error: 'Não autorizado' }

  await db
    .update(notifications)
    .set({ read: true })
    .where(and(eq(notifications.userId, session.user.id), eq(notifications.read, false)))

  revalidatePath('/')
  return { success: true }
}
