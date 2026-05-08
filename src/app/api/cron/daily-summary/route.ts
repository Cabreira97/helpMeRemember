import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { users, tasks, notifications, reminders } from '@/lib/db/schema'
import { eq, and, inArray, lte } from 'drizzle-orm'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export async function POST(req: Request) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const allUsers = await db.query.users.findMany()
  const today = format(new Date(), 'dd/MM', { locale: ptBR })
  let notified = 0

  for (const user of allUsers) {
    const activeTasks = await db.query.tasks.findMany({
      where: and(
        eq(tasks.userId, user.id),
        inArray(tasks.status, ['pendente', 'em_andamento', 'aguardando'])
      ),
    })

    if (activeTasks.length === 0) continue

    const urgente = activeTasks.filter((t) => t.priority === 'urgente')
    const em_andamento = activeTasks.filter((t) => t.status === 'em_andamento')
    const pendentes = activeTasks.filter(
      (t) => t.status === 'pendente' && t.priority !== 'urgente'
    )

    const todayStr = new Date().toISOString().slice(0, 10)
    const todayReminders = await db.query.reminders.findMany({
      where: and(eq(reminders.userId, user.id), eq(reminders.fired, false)),
    })
    const dueToday = todayReminders.filter((r) => r.remindAt.startsWith(todayStr))

    let message = `📋 Resumo de hoje (${today}):\n`
    if (urgente.length > 0) message += `🔴 Urgentes: ${urgente.length}\n`
    if (em_andamento.length > 0) message += `🔄 Em andamento: ${em_andamento.length}\n`
    if (pendentes.length > 0) message += `⏳ Pendentes: ${pendentes.length}\n`
    if (dueToday.length > 0) message += `📅 Lembretes hoje: ${dueToday.length}`

    await db.insert(notifications).values({
      userId: user.id,
      taskId: null,
      type: 'daily_summary',
      message,
    })

    notified++
  }

  return NextResponse.json({ success: true, notified })
}
