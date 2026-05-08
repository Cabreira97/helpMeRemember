import { Suspense } from 'react'
import { Header } from '@/components/layout/Header'
import { DailySummary } from '@/components/dashboard/DailySummary'

export default function DashboardPage() {
  return (
    <>
      <Header title="Dashboard" action={{ label: 'Nova Tarefa', href: '/tasks/new' }} />
      <div className="flex-1 overflow-y-auto p-6">
        <Suspense fallback={<DashboardSkeleton />}>
          <DailySummary />
        </Suspense>
      </div>
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-slate-800" />
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-800" />
        ))}
      </div>
      <div className="h-48 rounded-xl bg-slate-800" />
    </div>
  )
}
