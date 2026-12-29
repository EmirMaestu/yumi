// Símbolo de Yumi: dos círculos que se encuentran (iconos/yumi.svg del kit de Patio).
export function LogoMark() {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden>
      <path d="M38 24C38 28.85 34.07 32.77 29.23 32.77C27.27 32.77 25.46 32.13 24 31.05C22.54 32.13 20.73 32.77 18.77 32.77C13.93 32.77 10 28.85 10 24C10 19.15 13.93 15.23 18.77 15.23C20.73 15.23 22.54 15.87 24 16.95C25.46 15.87 27.27 15.23 29.23 15.23C34.07 15.23 38 19.15 38 24ZM27.55 24C27.55 21.11 26.15 18.55 24 16.95C21.85 18.55 20.45 21.11 20.45 24C20.45 26.89 21.85 29.45 24 31.05C26.15 29.45 27.55 26.89 27.55 24Z" />
    </svg>
  )
}

export default function Logo() {
  return <><span className="pui-appmark"><LogoMark /></span><span className="pui-brand__name">Yumi</span></>
}
