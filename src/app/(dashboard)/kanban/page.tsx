import { Header } from '@/components/layout/Header'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { getTasks } from '@/lib/actions/tasks'

export default async function KanbanPage() {
  const tasks = await getTasks({
    status: ['pendente', 'em_andamento', 'aguardando', 'concluida'],
  })

  return (
    <>
      <Header title="Kanban" action={{ label: 'Nova Tarefa', href: '/tasks/new' }} />
      <div className="flex-1 overflow-auto p-6">
        <KanbanBoard initialTasks={tasks} />
      </div>
    </>
  )
}
