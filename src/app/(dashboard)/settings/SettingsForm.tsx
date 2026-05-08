'use client'

import { useState, useTransition } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { updateSettings } from '@/lib/actions/users'
import { CheckCircle } from 'lucide-react'

const TIMEZONES = [
  'America/Sao_Paulo',
  'America/Manaus',
  'America/Belem',
  'America/Fortaleza',
  'America/Recife',
  'America/Noronha',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Lisbon',
  'Europe/Berlin',
  'Europe/Paris',
  'UTC',
]

interface SettingsFormProps {
  initialName: string
  initialEmail: string
  initialTimezone: string
  initialSummaryTime: string
}

export function SettingsForm({
  initialName,
  initialEmail,
  initialTimezone,
  initialSummaryTime,
}: SettingsFormProps) {
  const { update } = useSession()
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [name, setName] = useState(initialName)
  const [timezone, setTimezone] = useState(initialTimezone)
  const [summaryTime, setSummaryTime] = useState(initialSummaryTime)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await updateSettings({ name, timezone, dailySummaryTime: summaryTime })
      await update({ name })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
            />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              value={initialEmail}
              disabled
              className="opacity-50 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-slate-500">O email não pode ser alterado.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferências</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="timezone">Fuso Horário</Label>
            <Select
              id="timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="summaryTime">Horário do Resumo Diário</Label>
            <Input
              id="summaryTime"
              type="time"
              value={summaryTime}
              onChange={(e) => setSummaryTime(e.target.value)}
            />
            <p className="mt-1 text-xs text-slate-500">
              Requer integração com cron externo (ver abaixo).
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-green-400">
            <CheckCircle className="size-4" />
            Salvo!
          </span>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Salvando...' : 'Salvar Configurações'}
        </Button>
      </div>
    </form>
  )
}
