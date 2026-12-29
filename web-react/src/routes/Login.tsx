import { useEffect, useState } from 'react'
import { LogoMark } from '../components/nav/Logo'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Notice from '../components/ui/Notice'
import Icon from '../components/ui/Icon'
import { IconTile } from '../components/ui/Avatar'

const TELEGRAM_URL = 'https://t.me/assistant_emir_bot'
const EXAMPLES = [
  { icon: 'ti-receipt', text: 'Gasté 12.400 en nafta' },
  { icon: 'ti-shopping-cart', text: 'Sumá yerba al súper' },
  { icon: 'ti-calendar', text: 'Dentista el jueves a las 16' },
]

// Lo que puede traer la vuelta de Patio en ?patio=. Nunca se muestra un texto que venga en la dirección.
const PATIO_ERRORS: Record<string, string> = {
  error: 'No pudimos entrar con tu cuenta Patio. Probá de nuevo.',
  vencido: 'El ingreso con Patio venció. Probá de nuevo.',
  limite: 'Demasiados intentos. Esperá unos minutos.',
}

export default function Login() {
  const [patio, setPatio] = useState<{ enabled: boolean; pending: string | null }>({ enabled: false, pending: null })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(() => PATIO_ERRORS[new URLSearchParams(location.search).get('patio') ?? ''] ?? '')
  // Entró a Patio pero su usuario de Yumi todavía no está unido: lo escribe por única vez.
  const linking = patio.pending !== null

  useEffect(() => {
    // Sin respuesta queda el ingreso de siempre.
    fetch('/api/patio/estado').then((res) => (res.ok ? res.json() : null)).then((data) => { if (data) setPatio(data) }).catch(() => {})
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!username.trim() || !password) { setError('Completá tu usuario y tu contraseña'); return }
    setError('')
    setBusy(true)
    try {
      const res = await fetch(linking ? '/api/patio/unir' : '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      })
      if (res.ok) { location.assign('/app/'); return }
      const j = await res.json().catch(() => ({}))
      setError(j.detail || 'Usuario o contraseña incorrectos')
    } catch {
      setError('No pudimos conectarnos. Revisá tu conexión y probá de nuevo.')
    }
    setBusy(false)
  }

  return (
    <div className="pui-auth">
      <aside className="pui-auth__brand">
        <span className="pui-brand"><span className="pui-appmark pui-appmark--lime"><LogoMark /></span>Yumi</span>
        <p className="pui-display">Tu vida en común, en un mensaje</p>
        <ul className="y-says" aria-label="Ejemplos de mensajes">
          {EXAMPLES.map((x) => <li key={x.text}><Icon name={x.icon} />{x.text}</li>)}
        </ul>
      </aside>
      <main className="pui-auth__main">
        <div className="pui-auth__form">
          <div className="y-auth__head">
            <span className="pui-appmark pui-appmark--lg"><LogoMark /></span>
            <h1 className="pui-title pui-title--screen">{linking ? 'Uní tu usuario de Yumi' : 'Entrá a Yumi'}</h1>
            {linking
              ? <p className="pui-muted">Entraste a Patio como <strong className="pui-strong">{patio.pending}</strong>. Escribí por única vez el usuario y la clave que te dio el bot; la próxima entrás directo con Patio.</p>
              : <p className="pui-muted">{patio.enabled ? 'Con tu cuenta Patio, la misma de todas las apps.' : <>Con el usuario y la clave que te dio el bot. ¿Querés cambiarla? Escribile <code className="pui-code">/password</code>.</>}</p>}
          </div>
          {patio.enabled && !linking && (
            <>
              <Button variant="primary" size="lg" block href="/api/patio/login">Entrar con Patio</Button>
              <div className="pui-auth__or">o con tu usuario de Yumi</div>
            </>
          )}
          <form onSubmit={onSubmit} className="pui-form" noValidate>
            <div className="pui-field">
              <label className="pui-field__label" htmlFor="login-user">Usuario</label>
              <input id="login-user" className="pui-input" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div className="pui-field">
              <label className="pui-field__label" htmlFor="login-pass">Contraseña</label>
              <div className="pui-group">
                <input id="login-pass" className="pui-input" type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <IconButton icon={visible ? 'ti-eye-off' : 'ti-eye'} label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible((v) => !v)} />
              </div>
            </div>
            {error && <Notice tone="danger" icon="ti-alert-circle">{error}</Notice>}
            <Button type="submit" variant={patio.enabled && !linking ? 'outline' : 'primary'} size="lg" block loading={busy}>{linking ? 'Unir y entrar' : 'Entrar'}</Button>
            {linking && <Button variant="ghost" block href="/api/patio/login?otra=1">Usar otra cuenta Patio</Button>}
          </form>
          <div className="pui-auth__or">¿Todavía no tenés cuenta?</div>
          <div className="y-auth__new">
            <IconTile icon="ti-users" />
            <p className="y-muted">Yumi es por invitación. Pedile el enlace a quien te invitó, o escribinos y empezás ahí mismo.</p>
          </div>
          <Button variant="outline" block icon="ti-brand-telegram" href={TELEGRAM_URL}>Escribir por Telegram</Button>
        </div>
      </main>
    </div>
  )
}
