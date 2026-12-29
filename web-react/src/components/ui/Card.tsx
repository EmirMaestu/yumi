import { type ReactNode } from 'react'

const TONE = { neutral: '', accent: ' pui-card--mist', forest: ' pui-card--forest', fog: ' pui-card--fog' }

export default function Card({ children, tone = 'neutral', flush, className }: { children: ReactNode; tone?: keyof typeof TONE; flush?: boolean; className?: string }) {
  return <div className={`pui-card${TONE[tone]}${flush ? ' pui-card--flush' : ''}${className ? ` ${className}` : ''}`}>{children}</div>
}
