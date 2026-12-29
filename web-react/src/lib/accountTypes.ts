import { type Account } from './types'

export const ACCOUNT_TYPES: Record<Account['type'], { label: string; icon: string }> = {
  efectivo: { label: 'Efectivo', icon: 'ti-cash' },
  billetera: { label: 'Billetera', icon: 'ti-wallet' },
  debito: { label: 'Débito', icon: 'ti-credit-card' },
  credito: { label: 'Crédito', icon: 'ti-credit-card' },
  banco: { label: 'Banco', icon: 'ti-building-bank' },
  dolares: { label: 'Dólares (USD)', icon: 'ti-currency-dollar' },
  cripto: { label: 'Cripto', icon: 'ti-coin' },
  inversion: { label: 'Inversión', icon: 'ti-chart-line' },
}
