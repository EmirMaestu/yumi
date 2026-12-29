import { useEffect, useState } from 'react'
import { pushSupported, notifPermission, isSubscribed, enablePush, disablePush, sendTestPush } from '../lib/push'
import { notifyErr } from '../lib/notify'
import { IconTile } from './ui/Avatar'
import { Row } from './ui/List'
import Switch from './ui/Switch'

// Avisos en este dispositivo (una fila de Tu cuenta).
export default function NotifToggle() {
  const [state, setState] = useState<'loading' | 'on' | 'off' | 'denied' | 'unsupported' | 'working'>(() => (!pushSupported() ? 'unsupported' : notifPermission() === 'denied' ? 'denied' : 'loading'))

  useEffect(() => {
    if (state !== 'loading') return
    if (notifPermission() !== 'granted') { setState('off'); return }
    isSubscribed().then((s) => setState(s ? 'on' : 'off'))
  }, [state])

  const toggle = async (on: boolean) => {
    setState('working')
    if (!on) { await disablePush(); setState('off'); return }
    const r = await enablePush()
    if (r.ok) { setState('on'); sendTestPush(); return } // llega un aviso de prueba
    setState(r.reason === 'denied' ? 'denied' : 'off')
    if (r.reason !== 'denied') notifyErr(new Error('No pudimos prender los avisos. Probá de nuevo en un rato.'))
  }

  const sub = state === 'unsupported' ? 'En iPhone, instalá la app desde Safari para recibirlos'
    : state === 'denied' ? 'Bloqueados: habilitalos en los permisos del navegador'
      : 'Vencimientos y recordatorios, en este dispositivo'
  return (
    <Row leading={<IconTile icon="ti-bell" />} title="Avisos" sub={sub}
      trailing={state !== 'unsupported' && <Switch label="Avisos en este dispositivo" checked={state === 'on'} disabled={state === 'denied' || state === 'working' || state === 'loading'} onChange={toggle} />} />
  )
}
