import { Header } from '@/components/layout/Header'
import { PomodoroTimer } from '@/components/pomodoro/PomodoroTimer'
import { getPomodoroStats } from '@/lib/actions/pomodoro'
import { getTasks } from '@/lib/actions/tasks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function PomodoroPage() {
  const [tasks, stats] = await Promise.all([
    getTasks({ status: ['pendente', 'em_andamento', 'aguardando'] }),
    getPomodoroStats(),
  ])

  return (
    <>
      <Header title="Pomodoro" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <PomodoroTimer tasks={tasks} />

          {stats && stats.completed > 0 && (
            <div className="mt-8">
              <h3 className="mb-4 text-sm font-semibold text-slate-300">
                Histórico de Sessões
              </h3>
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Card className="text-center">
                  <CardContent className="pt-4">
                    <p className="text-2xl font-bold text-slate-100">
                      🍅 × {stats.completed}
                    </p>
                    <p className="text-xs text-slate-400">Pomodoros completos</p>
                  </CardContent>
                </Card>
                <Card className="text-center">
                  <CardContent className="pt-4">
                    <p className="text-2xl font-bold text-slate-100">
                      {Math.floor(stats.totalMinutes / 60)}h{stats.totalMinutes % 60}m
                    </p>
                    <p className="text-xs text-slate-400">Tempo total de foco</p>
                  </CardContent>
                </Card>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900">
                <div className="border-b border-slate-800 px-4 py-3">
                  <span className="text-sm font-medium text-slate-300">Últimas sessões</span>
                </div>
                <ul className="divide-y divide-slate-800">
                  {stats.sessions.slice(0, 10).map((session) => (
                    <li key={session.id} className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-base">{session.completed ? '🍅' : '❌'}</span>
                        <div>
                          <p className="text-sm text-slate-200">
                            {session.task?.title ?? 'Sem tarefa'}
                          </p>
                          <p className="text-xs text-slate-500">{formatDate(session.startedAt)}</p>
                        </div>
                      </div>
                      <span className="text-sm text-slate-400">
                        {session.durationMinutes}min
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
