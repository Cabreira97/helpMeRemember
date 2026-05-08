import { Suspense } from 'react'
import { Header } from '@/components/layout/Header'
import { TaskCard } from '@/components/tasks/TaskCard'
import { TaskFilters } from '@/components/tasks/TaskFilters'
import { getTasks } from '@/lib/actions/tasks'

interface TasksPageProps {
  searchParams: Promise<{
    status?: string
    priority?: string
    project?: string
    tag?: string
    search?: string
  }>
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const params = await searchParams

  const tasks = await getTasks({
    status: params.status ? [params.status] : undefined,
    priority: params.priority ? [params.priority] : undefined,
    project: params.project,
    tag: params.tag,
    search: params.search,
  })

  return (
    <>
      <Header title="Tarefas" action={{ label: 'Nova Tarefa', href: '/tasks/new' }} />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-5">
          <Suspense>
            <TaskFilters />
          </Suspense>
        </div>

        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-4xl">📭</p>
            <p className="mt-3 text-slate-300 font-medium">Nenhuma tarefa encontrada</p>
            <p className="mt-1 text-sm text-slate-500">
              Tente ajustar os filtros ou crie uma nova tarefa.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
