import { type ReactNode } from 'react'
import Icon from './Icon'

const TONE = { neutral: 'neutral', accent: 'ok', warn: 'warn', danger: 'danger' }

export default function Notice({ children, title, tone = 'neutral', icon, action }: {
  children?: ReactNode; title?: ReactNode; tone?: keyof typeof TONE; icon?: string; action?: ReactNode
}) {
  return (
    <div className={`pui-alert pui-alert--${TONE[tone]} y-notice`} role={tone === 'danger' ? 'alert' : undefined}>
      {icon && <Icon name={icon} />}
      <div className="pui-alert__body">
        {title && <span className="pui-alert__title">{title}</span>}
        {children}
      </div>
      {action && <div className="y-notice__end">{action}</div>}
    </div>
  )
}
