import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SettingsForm } from './SettingsForm'
import { getSettings } from '@/lib/actions/users'

function EndpointInfo({
  label,
  method,
  path,
  schedule,
}: {
  label: string
  method: string
  path: string
  schedule: string
}) {
  return (
    <div className="rounded-lg bg-slate-800/50 border border-slate-800 p-3">
      <p className="text-xs font-medium text-slate-300 mb-1">{label}</p>
      <code className="text-xs text-violet-400">
        {method} {path}
      </code>
      <p className="mt-1 text-xs text-slate-500">Cron: {schedule}</p>
    </div>
  )
}

export default async function SettingsPage() {
  const [session, settings] = await Promise.all([
    getServerSession(authOptions),
    getSettings(),
  ])

  return (
    <>
      <Header title="Configurações" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-lg space-y-6">
          <SettingsForm
            initialName={session?.user?.name ?? ''}
            initialEmail={session?.user?.email ?? ''}
            initialTimezone={settings?.timezone ?? 'America/Sao_Paulo'}
            initialSummaryTime={settings?.dailySummaryTime ?? '09:00'}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-slate-300">Integração com Cron</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-400">
                Configure um cron job externo para chamar os endpoints abaixo com o header{' '}
                <code className="rounded bg-slate-800 px-1 text-violet-400">x-cron-secret</code>.
              </p>
              <div className="space-y-2">
                <EndpointInfo
                  label="Resumo Diário"
                  method="POST"
                  path="/api/cron/daily-summary"
                  schedule="0 9 * * *"
                />
                <EndpointInfo
                  label="Disparar Lembretes"
                  method="POST"
                  path="/api/cron/fire-reminders"
                  schedule="* * * * *"
                />
                <EndpointInfo
                  label="Relatório Semanal"
                  method="POST"
                  path="/api/cron/weekly-report"
                  schedule="0 20 * * 0"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
