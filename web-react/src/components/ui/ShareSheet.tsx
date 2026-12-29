import { useEffect, useState } from 'react'
import Sheet from './Sheet'
import Button from './Button'
import Notice from './Notice'
import { Avatar, IconTile } from './Avatar'
import { useHouseholdMembers, useShareState, useShareMutation } from '../../hooks/useShare'
import type { ShareEntity } from '../../lib/types'

type Mode = 'private' | 'all' | 'people'
const NOUN: Record<ShareEntity, string> = { tareas: 'esta tarea', notas: 'esta nota', lists: 'esta lista', eventos: 'este evento', recordatorios: 'este recordatorio' }

export default function ShareSheet({ open, onClose, entity, id }: { open: boolean; onClose: () => void; entity: ShareEntity; id: number | null }) {
  const { data: members } = useHouseholdMembers()
  const { data: state, isLoading } = useShareState(entity, id, open)
  const save = useShareMutation(entity)
  const others = (members ?? []).filter((m) => !m.is_me)
  const [mode, setMode] = useState<Mode>('private')
  const [selected, setSelected] = useState<number[]>([])

  // Precarga con el estado actual cuando abre o llega la respuesta.
  useEffect(() => {
    if (!open || !state) return
    setMode(state.shared ? 'all' : state.members.length ? 'people' : 'private')
    setSelected(state.shared ? [] : state.members)
  }, [open, state])

  const onSave = () => {
    if (id == null) return
    save.mutate({ id, shared: mode === 'all' ? 1 : 0, members: mode === 'people' ? selected : [] }, { onSuccess: onClose })
  }

  const options: { mode: Mode; icon: string; label: string; desc: string }[] = [
    { mode: 'private', icon: 'ti-lock', label: 'Solo yo', desc: 'Nadie más lo ve' },
    { mode: 'all', icon: 'ti-users', label: 'Todos', desc: 'Cualquiera del plan puede verlo y colaborar' },
    ...(others.length > 1 || mode === 'people' ? [{ mode: 'people' as const, icon: 'ti-user-check', label: 'Algunas personas', desc: 'Elegís con quién' }] : []),
  ]

  return (
    <Sheet open={open} onClose={onClose} title="Compartir">
      <div className="pui-form">
        <p className="pui-text pui-muted">Quién puede ver {NOUN[entity]} y colaborar. Borrarlo o cambiarle el nombre sigue siendo cosa tuya.</p>
        {others.length === 0
          ? <Notice icon="ti-users" title="Todavía estás solo en el plan" action={<Button size="sm" to="/yo" onClick={onClose}>Invitar</Button>}>Invitá a alguien desde Tu cuenta para compartir.</Notice>
          : (
            <>
              <div className="y-options" role="radiogroup" aria-label="Quién lo ve">
                {options.map((o) => (
                  <button key={o.mode} type="button" role="radio" aria-checked={mode === o.mode} className="pui-choice pui-choice--card" onClick={() => setMode(o.mode)}>
                    <IconTile icon={o.icon} size="sm" />
                    <span className="pui-row__body"><span className="pui-row__title">{o.label}</span><span className="pui-row__sub">{o.desc}</span></span>
                    <span className="pui-radio" data-state={mode === o.mode ? 'checked' : undefined} aria-hidden />
                  </button>
                ))}
              </div>
              {mode === 'people' && (
                <div className="y-options" role="group" aria-label="Personas">
                  {others.map((m) => {
                    const on = selected.includes(m.id)
                    return (
                      <button key={m.id} type="button" role="checkbox" aria-checked={on} className="pui-choice pui-choice--card" onClick={() => setSelected((s) => (on ? s.filter((x) => x !== m.id) : [...s, m.id]))}>
                        <Avatar name={m.name} color={m.color} size="sm" /><span className="pui-row__body"><span className="pui-row__title">{m.name}</span></span>
                        <span className="pui-check" data-state={on ? 'checked' : undefined} aria-hidden />
                      </button>
                    )
                  })}
                </div>
              )}
              <Button variant="primary" size="lg" block onClick={onSave} loading={save.isPending} disabled={isLoading || (mode === 'people' && selected.length === 0)}>Guardar cambios</Button>
            </>
          )}
      </div>
    </Sheet>
  )
}
