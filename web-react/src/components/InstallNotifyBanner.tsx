import { useEffect, useState } from 'react'
import { pushSupported, isSubscribed, enablePush, notifPermission, sendTestPush } from '../lib/push'
import Card from './ui/Card'
import Button from './ui/Button'
import IconButton from './ui/IconButton'
import { IconTile } from './ui/Avatar'

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
const KEY = 'yumi.banner.dismissed'

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

// Ofrece instalar la app y prender los avisos, hasta que se haga o se cierre.
export default function InstallNotifyBanner() {
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(KEY) === '1')
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null)
  const [standalone, setStandalone] = useState(isStandalone)
  const [notif, setNotif] = useState<'unknown' | 'off' | 'on' | 'denied' | 'working'>('unknown')
  const [iosSteps, setIosSteps] = useState(false)

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallEvt(e as InstallEvent) }
    const onInstalled = () => setStandalone(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])

  useEffect(() => {
    if (!pushSupported()) return
    if (notifPermission() === 'denied') setNotif('denied')
    else if (notifPermission() === 'granted') isSubscribed().then((s) => setNotif(s ? 'on' : 'off'))
    else setNotif('off')
  }, [])

  const dismiss = () => { localStorage.setItem(KEY, '1'); setDismissed(true) }
  const install = async () => {
    if (!installEvt) { setIosSteps((v) => !v); return }
    await installEvt.prompt()
    await installEvt.userChoice.catch(() => null)
    setInstallEvt(null)
  }
  const enable = async () => {
    setNotif('working')
    const r = await enablePush()
    setNotif(r.ok ? 'on' : r.reason === 'denied' ? 'denied' : 'off')
    if (r.ok) sendTestPush() // llega un aviso de prueba en el momento
  }

  const canInstall = !standalone && (installEvt !== null || isIOS())
  // En iPhone los avisos solo funcionan con la app instalada. Bloqueados, se arregla desde Tu cuenta.
  const canNotify = (notif === 'off' || notif === 'working') && !(isIOS() && !standalone)
  if (dismissed || (!canInstall && !canNotify)) return null

  return (
    <Card tone="fog" className="y-banner">
      <div className="y-banner__head">
        <IconTile icon={canInstall ? 'ti-device-mobile' : 'ti-bell'} tone="accent" />
        <div>
          <p className="pui-title pui-title--xs">{canInstall ? 'Yumi, en tu pantalla de inicio' : 'Que no se te pase nada'}</p>
          <p className="y-muted">{canInstall && canNotify ? 'Instalala y prendé los avisos de vencimientos.' : canInstall ? 'Abre al toque, como cualquier app.' : 'Te avisamos de vencimientos y recordatorios.'}</p>
        </div>
        <IconButton icon="ti-x" label="No mostrar más" onClick={dismiss} />
      </div>
      <div className="pui-actions">
        {canInstall && <Button onClick={install} aria-expanded={installEvt ? undefined : iosSteps}>{installEvt ? 'Instalar' : 'Cómo se instala'}</Button>}
        {canNotify && <Button variant={canInstall ? 'ghost' : 'secondary'} loading={notif === 'working'} onClick={enable}>Prender avisos</Button>}
      </div>
      {iosSteps && <p className="y-muted">Abrí esta página en Safari, tocá Compartir y elegí “Agregar a inicio”. Después entrá desde el ícono para poder recibir avisos.</p>}
    </Card>
  )
}
