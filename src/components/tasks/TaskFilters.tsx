'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

export function TaskFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.replace(`${pathname}?${params.toString()}`)
    },
    [pathname, router, searchParams]
  )

  const clearFilters = () => router.replace(pathname)

  const hasFilters = searchParams.toString().length > 0

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        placeholder="Buscar..."
        className="w-48"
        defaultValue={searchParams.get('search') ?? ''}
        onChange={(e) => updateFilter('search', e.target.value)}
      />

      <Select
        className="w-36"
        value={searchParams.get('status') ?? ''}
        onChange={(e) => updateFilter('status', e.target.value)}
      >
        <option value="">Todos status</option>
        <option value="pendente">⏳ Pendente</option>
        <option value="em_andamento">🔄 Em Andamento</option>
        <option value="aguardando">⏸️ Aguardando</option>
        <option value="concluida">✅ Concluída</option>
        <option value="cancelada">❌ Cancelada</option>
      </Select>

      <Select
        className="w-36"
        value={searchParams.get('priority') ?? ''}
        onChange={(e) => updateFilter('priority', e.target.value)}
      >
        <option value="">Todas prioridades</option>
        <option value="urgente">🔴 Urgente</option>
        <option value="alta">🟠 Alta</option>
        <option value="media">🟡 Média</option>
        <option value="baixa">🟢 Baixa</option>
      </Select>

      <Input
        placeholder="Projeto..."
        className="w-36"
        defaultValue={searchParams.get('project') ?? ''}
        onChange={(e) => updateFilter('project', e.target.value)}
      />

      <Input
        placeholder="Tag..."
        className="w-32"
        defaultValue={searchParams.get('tag') ?? ''}
        onChange={(e) => updateFilter('tag', e.target.value)}
      />

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <X className="size-4" />
          Limpar
        </Button>
      )}
    </div>
  )
}
