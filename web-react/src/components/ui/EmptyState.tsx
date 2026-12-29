import { type ReactNode } from 'react'
import Icon from './Icon'
import Button from './Button'

// small: vacío adentro de una sección, no de toda la pantalla.
export default function EmptyState({ children, icon, title, action, small }: { children?: ReactNode; icon?: string; title?: string; action?: ReactNode; small?: boolean }) {
  return (
    <div className={`pui-empty${small ? ' pui-empty--sm' : ''}`}>
      {icon && <span className="pui-empty__icon"><Icon name={icon} /></span>}
      {title && <p className="pui-empty__title">{title}</p>}
      {children && <p>{children}</p>}
      {action && <div className="pui-empty__actions">{action}</div>}
    </div>
  )
}

export function ErrorState({ onRetry, children = 'Puede ser la conexión. Tus datos están a salvo.' }: { onRetry: () => void; children?: ReactNode }) {
  return (
    <div className="pui-empty pui-empty--error" role="alert">
      <span className="pui-empty__icon"><Icon name="ti-alert-circle" /></span>
      <p className="pui-empty__title">No pudimos cargar esto</p>
      <p>{children}</p>
      <div className="pui-empty__actions"><Button onClick={onRetry} icon="ti-refresh">Reintentar</Button></div>
    </div>
  )
}
