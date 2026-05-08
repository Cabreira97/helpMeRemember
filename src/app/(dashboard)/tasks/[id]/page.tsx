import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Github, Clock, RotateCcw } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { TaskForm } from '@/components/tasks/TaskForm'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'
import { StatusBadge } from '@/components/tasks/StatusBadge'
import { SubtaskList } from '@/components/tasks/SubtaskList'
import { NotesList } from '@/components/tasks/NotesList'
import { ReminderForm } from '@/components/tasks/ReminderForm'
import { DeleteTaskButton } from '@/components/tasks/DeleteTaskButton'
import { getTask } from '@/lib/actions/tasks'
import { formatDate, parseTags, type Priority, type Status } from '@/lib/utils'

interface TaskPageProps {
  params: Promise<{ id: string }>
}

export default async function TaskPage({ params }: TaskPageProps) {
  const { id } = await params
  const task = await getTask(Number(id))

  if (!task) notFound()

  const tags = parseTags(task.tags)
  const pomodoroCount = task.pomodoroSessions?.filter((s) => s.completed).length ?? 0

  return (
    <>
      <Header title={`Tarefa #${task.id}`} />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/tasks"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100"
          >
            <ArrowLeft className="size-4" />
            Voltar para tarefas
          </Link>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-5">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-bold text-slate-100">{task.title}</h1>
                    {task.description && (
                      <p className="mt-2 text-sm text-slate-400 whitespace-pre-wrap">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <DeleteTaskButton taskId={task.id} />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={task.priority as Priority} />
                  <StatusBadge status={task.status as Status} />
                  {task.project && (
                    <span className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-xs text-slate-300">
                      📁 {task.project}
                    </span>
                  )}
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-xs text-slate-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span>Criada: {formatDate(task.createdAt)}</span>
                  {task.completedAt && (
                    <span className="text-green-400">
                      Concluída: {formatDate(task.completedAt)}
                    </span>
                  )}
                  {task.estimatedMinutes && (
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      Estimado:{' '}
                      {task.estimatedMinutes < 60
                        ? `${task.estimatedMinutes}min`
                        : `${Math.floor(task.estimatedMinutes / 60)}h${task.estimatedMinutes % 60 > 0 ? `${task.estimatedMinutes % 60}m` : ''}`}
                    </span>
                  )}
                  {pomodoroCount > 0 && (
                    <span>🍅 × {pomodoroCount}</span>
                  )}
                  {task.snoozeCount > 0 && (
                    <span className="flex items-center gap-1">
                      <RotateCcw className="size-3" />
                      Adiado {task.snoozeCount}×
                    </span>
                  )}
                </div>

                {task.githubLink && (
                  <a
                    href={task.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-100"
                  >
                    <Github className="size-3.5" />
                    {task.githubLink}
                  </a>
                )}
              </div>

              <Section title="✅ Subtarefas">
                <SubtaskList taskId={task.id} initialSubtasks={task.subtasks ?? []} />
              </Section>

              <Section title="📝 Notas de Progresso">
                <NotesList taskId={task.id} initialNotes={task.notes ?? []} />
              </Section>
            </div>

            <div className="space-y-5">
              <Section title="✏️ Editar Tarefa">
                <TaskForm task={task} />
              </Section>

              <Section title="🔔 Lembretes">
                <ReminderForm
                  taskId={task.id}
                  priority={task.priority as Priority}
                  initialReminders={task.reminders ?? []}
                />
              </Section>

              {task.dependencies && task.dependencies.length > 0 && (
                <Section title="🔗 Depende De">
                  <ul className="space-y-1">
                    {task.dependencies.map((dep) => (
                      <li key={dep.id} className="flex items-center gap-2 text-sm">
                        <StatusBadge status={dep.dependsOn?.status as Status} />
                        <Link href={`/tasks/${dep.dependsOnId}`} className="text-violet-400 hover:text-violet-300">
                          #{dep.dependsOnId} {dep.dependsOn?.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">{title}</h3>
      {children}
    </div>
  )
}
