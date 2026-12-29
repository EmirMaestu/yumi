import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export default function StatNumber({ label, children, to, tone }: { label: string; children: ReactNode; to?: string; tone?: 'positive' }) {
  const inner = <><span className="pui-stat__label">{label}</span><span className={`pui-stat__value${tone ? ' pui-money--in' : ''}`}>{children}</span></>
  return to ? <Link to={to} className="pui-stat">{inner}</Link> : <div className="pui-stat">{inner}</div>
}
