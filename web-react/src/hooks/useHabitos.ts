import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPatch } from '../lib/api'
import { type HabitosResponse } from '../lib/types'

export function useHabitos(days = 7) {
  return useQuery({
    queryKey: ['habitos', days],
    queryFn: () => apiGet<HabitosResponse>(`/api/habitos?days=${days}`),
  })
}

interface HabitoCreate {
  name: string
  value?: number | null
  unit?: string | null
  note?: string | null
  logged_at?: string | null
}

interface HabitoUpdate {
  id: number
  name?: string
  value?: number | null
  unit?: string | null
  note?: string | null
  logged_at?: string | null
}

export function useHabitosMutations() {
  const qc = useQueryClient()
  const inval = () => qc.invalidateQueries({ queryKey: ['habitos'] })

  return {
    create: useMutation({
      mutationFn: (b: HabitoCreate) => apiPost<{ id: number; ok: boolean }>('/api/habitos', b),
      onSuccess: inval,
    }),
    update: useMutation({
      mutationFn: ({ id, ...b }: HabitoUpdate) => apiPatch<{ ok: boolean }>(`/api/habitos/${id}`, b),
      onSuccess: inval,
    }),
    // soft-delete a single habit-log entry (papelera)
    remove: useMutation({
      mutationFn: (id: number) => apiPost<{ ok: boolean }>(`/api/trash/habitos/${id}`),
      onSuccess: inval,
    }),
    // Un hábito son todos sus registros: renombrar o borrar los recorre a todos, no
    // solo a los que se ven en pantalla.
    renameAll: useMutation({
      mutationFn: ({ name, newName }: { name: string; newName: string }) =>
        forAllLogs(name, (id) => apiPatch(`/api/habitos/${id}`, { name: newName })),
      onSettled: inval,
    }),
    removeAll: useMutation({
      mutationFn: (name: string) => forAllLogs(name, (id) => apiPost(`/api/trash/habitos/${id}`)),
      onSettled: inval,
    }),
    removeMany: useMutation({
      mutationFn: (ids: number[]) => inBatches(ids, (id) => apiPost(`/api/trash/habitos/${id}`)),
      onSettled: inval,
    }),
  }
}

async function inBatches(ids: number[], run: (id: number) => Promise<unknown>) {
  for (let i = 0; i < ids.length; i += 8) await Promise.all(ids.slice(i, i + 8).map(run))
}

async function forAllLogs(name: string, run: (id: number) => Promise<unknown>) {
  const { items } = await apiGet<HabitosResponse>('/api/habitos?days=3650')
  await inBatches(items.filter((l) => l.name === name).map((l) => l.id), run)
}
