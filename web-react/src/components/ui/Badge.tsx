import { type ReactNode } from 'react'
import Icon from './Icon'

const TONE = { neutral: '', accent: ' pui-badge--ok', warn: ' pui-badge--warn', danger: ' pui-badge--danger' }

export default function Badge({ children, tone = 'neutral', icon }: { children: ReactNode; tone?: keyof typeof TONE; icon?: string }) {
  return <span className={`pui-badge pui-badge--sm${TONE[tone]}`}>{icon && <Icon name={icon} />}{children}</span>
}
