import { getReuniones, getPendientesByReunion, getHistorial } from '@/lib/airtable'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [reuniones, historial] = await Promise.all([
    getReuniones(),
    getHistorial(5),
  ])

  const proximaReunion = reuniones[0] ?? null
  const pendientes = proximaReunion
    ? await getPendientesByReunion(proximaReunion.id)
    : []

  const pendientesPendientes = pendientes.filter((p) => !p.completado)

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Vista rápida del equipo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Próxima reunión" value={proximaReunion ? formatDate(proximaReunion.fecha) : '—'} />
        <StatCard label="Pendientes activos" value={String(pendientesPendientes.length)} />
        <StatCard label="Cambios en canvas" value={String(historial.length)} sub="últimos registros" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pendientes de la próxima reunión */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">
            Pendientes — {proximaReunion?.titulo ?? 'Sin reunión próxima'}
          </h2>
          {pendientesPendientes.length === 0 ? (
            <p className="text-sm text-gray-400">Sin pendientes activos.</p>
          ) : (
            <ul className="space-y-2">
              {pendientesPendientes.map((p) => (
                <li key={p.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                  <span className="text-gray-700">{p.texto}</span>
                  <span className="ml-auto text-gray-400 shrink-0">{p.responsable}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Últimos movimientos del canvas */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Últimos movimientos en canvas</h2>
          {historial.length === 0 ? (
            <p className="text-sm text-gray-400">Sin movimientos registrados.</p>
          ) : (
            <ul className="space-y-3">
              {historial.map((m) => (
                <li key={m.id} className="text-sm">
                  <div className="flex items-center gap-2">
                    <PiezaBadge nombre={m.piezaNombre} />
                    <span className="text-gray-400">
                      {m.deEtapa} → {m.aEtapa}
                    </span>
                  </div>
                  {m.comentario && (
                    <p className="text-gray-500 mt-0.5 pl-1 text-xs line-clamp-1">{m.comentario}</p>
                  )}
                  <p className="text-gray-400 text-xs mt-0.5">
                    {m.usuario} · {formatDate(m.fecha)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function PiezaBadge({ nombre }: { nombre: string }) {
  return (
    <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-medium px-2 py-0.5 rounded-full">
      {nombre}
    </span>
  )
}

function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
