import { type ReactNode } from 'react'
import BackButton from './BackButton'

// Marco de cada pantalla. wide = aprovecha el ancho en escritorio.
export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <div className={`pui-page y-page${wide ? '' : ' y-page--narrow'}`}>{children}</div>
}

export function PageHeader({ title, subtitle, back, actions }: { title: ReactNode; subtitle?: ReactNode; back?: string; actions?: ReactNode }) {
  return (
    <header className="pui-pagehead">
      {back && <BackButton fallback={back} />}
      <div className="pui-pagehead__body">
        <h1 className="pui-title pui-title--screen">{title}</h1>
        {subtitle && <p className="pui-pagehead__sub">{subtitle}</p>}
      </div>
      {actions && <div className="pui-pagehead__actions">{actions}</div>}
    </header>
  )
}

export function Section({ title, count, action, children, tone }: { title?: ReactNode; count?: number; action?: ReactNode; children: ReactNode; tone?: 'danger' }) {
  return (
    <section>
      {(title || action) && (
        <div className="pui-section-head">
          {title && <h2 className={`pui-title pui-title--sm y-sectitle${tone === 'danger' ? ' is-negative' : ''}`}>{title}{count != null && <span className="pui-count">{count}</span>}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
