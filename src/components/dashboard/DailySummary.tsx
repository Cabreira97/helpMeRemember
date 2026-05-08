import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AlertCircle, Clock, CheckCircle2, Play } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'
import { StatusBadge } from '@/components/tasks/StatusBadge'
import { getDashboardData } from '@/lib/actions/tasks'
import type { Priority, Status } from '@/lib/utils'

export async function DailySummary() {
  const data = await getDashboardData()
  if (!data) return null

  const { tasks, todayReminders, counts } = data
  const today = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })

  const urgentTasks = tasks.filter((t) => t.priority === 'urgente')
  const inProgressTasks = tasks.filter((t) => t.status === 'em_andamento')
  const pendingTasks = tasks.filter((t) => t.status === 'pendente' && t.priority !== 'urgente')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">
          Bom dia! 👋
        </h2>
        <p className="text-sm text-slate-400 capitalize">{today}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<AlertCircle className="size-5 text-red-400" />} label="Urgentes" value={counts.urgente} color="border-red-500/20 bg-red-500/5" />
        <StatCard icon={<Play className="size-5 text-blue-400" />} label="Em Andamento" value={counts.em_andamento} color="border-blue-500/20 bg-blue-500/5" />
        <StatCard icon={<Clock className="size-5 text-yellow-400" />} label="Pendentes" value={counts.pendente} color="border-yellow-500/20 bg-yellow-500/5" />
        <StatCard icon={<CheckCircle2 className="size-5 text-purple-400" />} label="Aguardando" value={counts.aguardando} color="border-purple-500/20 bg-purple-500/5" />
      </div>

      {urgentTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-red-400 flex items-center gap-2">
              🔴 Urgentes ({urgentTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {urgentTasks.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {inProgressTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-blue-400 flex items-center gap-2">
              🔄 Em Andamento ({inProgressTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {inProgressTasks.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {pendingTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-slate-300 flex items-center gap-2">
              ⏳ Pendentes ({pendingTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {pendingTasks.slice(0, 8).map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
              {pendingTasks.length > 8 && (
                <li>
                  <Link href="/tasks?status=pendente" className="text-xs text-violet-400 hover:text-violet-300">
                    Ver mais {pendingTasks.length - 8} pendentes...
                  </Link>
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}

      {todayReminders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-orange-400 flex items-center gap-2">
              📅 Lembretes de Hoje ({todayReminders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {todayReminders.map((r) => (
                <li key={r.id} className="flex items-center gap-2 text-sm text-slate-300">
                  <span className="text-slate-500">
                    {format(new Date(r.remindAt), 'HH:mm')}
                  </span>
                  {r.task && (
                    <Link href={`/tasks/${r.taskId}`} className="hover:text-violet-400">
                      #{r.taskId} {r.task.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {tasks.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-slate-300 font-medium">Tudo em dia!</p>
            <p className="text-slate-500 text-sm mt-1">Nenhuma tarefa ativa no momento.</p>
            <Link href="/tasks/new" className="mt-4 inline-block text-sm text-violet-400 hover:text-violet-300">
              Criar nova tarefa →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
}) {
  return (
    <div className={`flex flex-col gap-2 rounded-xl border p-4 ${color}`}>
      {icon}
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  )
}

function TaskRow({ task }: { task: { id: number; title: string; status: string; priority: string } }) {
  return (
    <li className="flex items-center gap-2">
      <Link href={`/tasks/${task.id}`} className="flex-1 text-sm text-slate-200 hover:text-violet-400 transition-colors truncate">
        <span className="text-slate-500 text-xs mr-1">#{task.id}</span>
        {task.title}
      </Link>
      <StatusBadge status={task.status as Status} />
    </li>
  )
}
