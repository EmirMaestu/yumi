import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

export function List({ children, label }: { children: ReactNode; label?: string }) {
  return <ul className="pui-list y-list" aria-label={label}>{children}</ul>
}

// Fila de lista: algo a la izquierda, título y detalle, un valor a la derecha y,
// fuera de la zona que se toca, controles propios (before, trailing).
export function Row({ leading, before, title, sub, value, valueSub, trailing, to, href, onClick, chevron, dimmed, done, download, children }: {
  leading?: ReactNode; before?: ReactNode; title: ReactNode; sub?: ReactNode; value?: ReactNode; valueSub?: ReactNode; trailing?: ReactNode
  to?: string; href?: string; onClick?: () => void; chevron?: boolean; dimmed?: boolean; done?: boolean; download?: boolean; children?: ReactNode
}) {
  const hasValue = value != null && value !== false
  const main = (
    <>
      {leading && <span className="pui-row__lead">{leading}</span>}
      <span className="pui-row__body">
        <span className="pui-row__title">{title}</span>
        {sub && <span className="pui-row__sub">{sub}</span>}
      </span>
      {(hasValue || valueSub) && (
        <span className="pui-row__trail pui-row__trail--stack">
          {hasValue && <span className="pui-money">{value}</span>}
          {valueSub && <span className="pui-row__sub">{valueSub}</span>}
        </span>
      )}
      {chevron && <Icon name="ti-chevron-right" className="pui-row__chev" />}
    </>
  )
  const cls = `pui-row${done ? ' pui-row--done' : ''}`
  return (
    <li className={`y-row${dimmed ? ' is-dimmed' : ''}`}>
      <div className="y-row__line">
        {before}
        {to ? <Link to={to} className={cls}>{main}</Link>
          : href ? <a href={href} download={download || undefined} className={cls}>{main}</a>
            : onClick ? <button type="button" onClick={onClick} className={cls}>{main}</button>
              : <div className={cls}>{main}</div>}
        {trailing}
      </div>
      {children && <div className={`y-row__extra${before ? ' y-row__extra--before' : ''}${leading ? ' y-row__extra--lead' : ''}`}>{children}</div>}
    </li>
  )
}
