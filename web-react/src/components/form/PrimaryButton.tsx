import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import Button from '../ui/Button'

// Botón que cierra un formulario: ancho completo y con estado de carga.
export default function PrimaryButton({ loading, children, ...rest }: { loading?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <div className="y-submit"><Button {...rest} variant="primary" size="lg" block loading={loading}>{children}</Button></div>
}
