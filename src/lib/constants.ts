export const REMINDER_SUGGESTIONS = {
  urgente: [
    { label: '15 minutos', amount: 15, unit: 'minutes' as const },
    { label: '30 minutos', amount: 30, unit: 'minutes' as const },
    { label: '1 hora', amount: 1, unit: 'hours' as const },
  ],
  alta: [
    { label: '1 hora', amount: 1, unit: 'hours' as const },
    { label: '3 horas', amount: 3, unit: 'hours' as const },
    { label: 'Amanhã cedo', amount: 1, unit: 'days' as const },
  ],
  media: [
    { label: 'Amanhã', amount: 1, unit: 'days' as const },
    { label: 'Em 2 dias', amount: 2, unit: 'days' as const },
  ],
  baixa: [
    { label: 'Em 3 dias', amount: 3, unit: 'days' as const },
    { label: 'Semana que vem', amount: 7, unit: 'days' as const },
  ],
} as const
