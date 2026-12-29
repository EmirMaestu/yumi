// Pantallas de carga: un encabezado y el bloque que viene, con la misma forma.
function Skel({ h, w = '100%', r }: { h: number; w?: number | string; r?: number | string }) {
  return <span aria-hidden className="pui-skel" style={{ height: h, width: w, borderRadius: r }} />
}

function Shell({ children, hero }: { children: React.ReactNode; hero?: boolean }) {
  return (
    <div className="pui-page y-page y-page--narrow" role="status" aria-label="Cargando">
      <Skel h={hero ? 20 : 34} w={hero ? '34%' : '48%'} />
      {hero && <Skel h={52} w="70%" />}
      {children}
    </div>
  )
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="y-skel-list">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i}>
          <Skel h={44} w={44} r="50%" />
          <span><Skel h={14} w="55%" /><Skel h={12} w="35%" /></span>
          <Skel h={14} w={72} />
        </div>
      ))}
    </div>
  )
}

export const InicioSkeleton = () => <Shell hero><Skel h={48} w="80%" r={999} /><Skel h={180} r={16} /><ListSkeleton rows={4} /></Shell>
export const MovimientosSkeleton = () => <Shell><Skel h={48} r={999} /><ListSkeleton /></Shell>
export const CuentasSkeleton = () => <Shell><ListSkeleton rows={5} /></Shell>
export const CategoriasSkeleton = () => <Shell><ListSkeleton rows={8} /></Shell>
export const TarjetasSkeleton = () => <Shell><Skel h={190} r={16} /><Skel h={190} r={16} /></Shell>
export const TarjetaDetalleSkeleton = () => <Shell><Skel h={240} r={16} /><ListSkeleton rows={3} /></Shell>
