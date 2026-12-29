// Última cuenta y categoría con las que se cargó algo, para arrancar por ahí.
const ACCOUNT = 'yumi_last_account'
const CATEGORY = 'yumi_last_category'

const read = (key: string, valid: { id: number }[]) => {
  const id = Number(localStorage.getItem(key))
  return valid.some((x) => x.id === id) ? id : undefined
}

export const lastAccount = (accounts: { id: number }[]) => read(ACCOUNT, accounts) ?? accounts[0]?.id
// Un ingreso no entra a una tarjeta de crédito: arranca en una cuenta con plata.
export const defaultAccount = (type: 'gasto' | 'ingreso', accounts: { id: number; type: string }[]) => lastAccount(type === 'ingreso' ? accounts.filter((a) => a.type !== 'credito') : accounts)
export const lastCategory = (categories: { id: number }[]) => read(CATEGORY, categories)

export function rememberUsed(accountId?: number, categoryId?: number) {
  if (accountId) localStorage.setItem(ACCOUNT, String(accountId))
  if (categoryId) localStorage.setItem(CATEGORY, String(categoryId)); else localStorage.removeItem(CATEGORY)
}
