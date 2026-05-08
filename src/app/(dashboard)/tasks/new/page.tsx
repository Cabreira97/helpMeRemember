import { Header } from '@/components/layout/Header'
import { TaskForm } from '@/components/tasks/TaskForm'

export default function NewTaskPage() {
  return (
    <>
      <Header title="Nova Tarefa" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-6 text-lg font-semibold text-slate-100">Criar Nova Tarefa</h2>
          <TaskForm />
        </div>
      </div>
    </>
  )
}
