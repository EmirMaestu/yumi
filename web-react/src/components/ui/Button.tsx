import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

type Variant = 'primary' | 'secondary' | 'outline' | 'neutral' | 'ghost' | 'danger' | 'danger-soft'
interface Base {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  icon?: string
  loading?: boolean
  children: ReactNode
}
type AsButton = Base & { to?: undefined; href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>
type AsLink = Base & { to: string; href?: undefined; onClick?: () => void }
type AsAnchor = Base & { to?: undefined; href: string } & AnchorHTMLAttributes<HTMLAnchorElement>

// El lima (primary) va una sola vez por vista: es LA acción.
export default function Button(props: AsButton | AsLink | AsAnchor) {
  const { variant = 'secondary', size = 'md', block, icon, loading, children, ...rest } = props
  const cls = `pui-btn pui-btn--${variant}${size === 'md' ? '' : ` pui-btn--${size}`}${block ? ' pui-btn--block' : ''}${loading ? ' pui-btn--busy' : ''}`
  const inner = <>{icon && <Icon name={icon} />}{children}</>
  if (rest.to !== undefined) {
    const { to, onClick } = rest as AsLink
    return <Link to={to} onClick={onClick} className={cls}>{inner}</Link>
  }
  if (rest.href !== undefined) return <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>{inner}</a>
  const b = rest as ButtonHTMLAttributes<HTMLButtonElement>
  // Mientras guarda no se deshabilita (perdería el foco): ignora el segundo toque.
  return (
    <button type="button" {...b} aria-busy={loading || undefined} aria-disabled={loading || undefined} className={cls}
      onClick={loading ? (e) => e.preventDefault() : b.onClick}>{inner}</button>
  )
}
