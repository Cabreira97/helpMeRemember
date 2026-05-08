import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { users, tasks, notifications } from '@/lib/db/schema'
import { eq, and, gte } from 'drizzle-orm'
import { subDays, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export async function POST(req: Request) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const allUsers = await db.query.users.findMany()
  const weekAgo = subDays(new Date(), 7).toISOString()
  let notified = 0

  for (const user of allUsers) {
    const recentTasks = await db.query.tasks.findMany({
      where: and(eq(tasks.userId, user.id), gte(tasks.createdAt, weekAgo)),
    })

    const completed = recentTasks.filter((t) => t.status === 'concluida')
    const total = recentTasks.length

    if (total === 0) continue

    const rate = total > 0 ? Math.round((completed.length / total) * 100) : 0

    const byPriority = {
      urgente: recentTasks.filter((t) => t.priority === 'urgente' && t.status === 'concluida').length,
      alta: recentTasks.filter((t) => t.priority === 'alta' && t.status === 'concluida').length,
      media: recentTasks.filter((t) => t.priority === 'media' && t.status === 'concluida').length,
      baixa: recentTasks.filter((t) => t.priority === 'baixa' && t.status === 'concluida').length,
    }

    const highSnooze = recentTasks.filter((t) => t.snoozeCount >= 3)

    let message = `📊 Relatório Semanal:\n`
    message += `✅ ${completed.length}/${total} tarefas concluídas (${rate}%)\n`
    message += `🔴 Urgentes concluídas: ${byPriority.urgente}\n`
    message += `🟠 Alta prioridade concluídas: ${byPriority.alta}\n`
    if (highSnooze.length > 0) {
      message += `⚠️ ${highSnooze.length} tarefa(s) adiadas 3+ vezes`
    }

    await db.insert(notifications).values({
      userId: user.id,
      taskId: null,
      type: 'weekly_report',
      message,
    })

    notified++
  }

  return NextResponse.json({ success: true, notified })
}
