'use client'

import { useState } from 'react'
import type { Reunion, Pendiente } from '@/lib/airtable'

interface Props {
  reuniones: Reunion[]
  reunionActiva: Reunion | null
  pendientesIniciales: Pendiente[]
  nombreUsuario: string
}

export default function ReunionClient({ reuniones, reunionActiva, pendientesIniciales, nombreUsuario }: Props) {
  const [pendientes, setPendientes] = useState<Pendiente[]>(pendientesIniciales)
  const [nuevoPendiente, setNuevoPendiente] = useState('')
  const [responsable, setResponsable] = useState(nombreUsuario)
  const [guardando, setGuardando] = useState(false)
  const [nuevaReunion, setNuevaReunion] = useState({ titulo: '', fecha: '' })
  const [mostrarFormReunion, setMostrarFormReunion] = useState(false)

  async function agregarPendiente() {
    if (!nuevoPendiente.trim() || !reunionActiva) return
    setGuardando(true)
    const res = await fetch('/api/pendientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: nuevoPendiente, responsable, reunionId: reunionActiva.id }),
    })
    const data = await res.json()
    setPendientes((prev) => [...prev, data])
    setNuevoPendiente('')
    setGuardando(false)
  }

  async function togglePendiente(id: string, actual: boolean) {
    setPendientes((prev) => prev.map((p) => (p.id === id ? { ...p, completado: !actual } : p)))
    await fetch(`/api/pendientes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completado: !actual }),
    })
  }

  async function crearReunion() {
    if (!nuevaReunion.titulo || !nuevaReunion.fecha) return
    setGuardando(true)
    await fetch('/api/reuniones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaReunion),
    })
    window.location.reload()
  }

  const pendientesActivos = pendientes.filter((p) => !p.completado)
  const pendientesCompletados = pendientes.filter((p) => p.completado)

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reuniones</h1>
          <p className="text-sm text-gray-500 mt-1">Pendientes y acuerdos por reunión</p>
        </div>
        <button
          onClick={() => setMostrarFormReunion(!mostrarFormReunion)}
          className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Nueva reunión
        </button>
      </div>

      {mostrarFormReunion && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 className="font-medium text-gray-800">Nueva reunión</h3>
          <input
            type="text"
            placeholder="Título (ej. Reunión quincenal Jun 26)"
            value={nuevaReunion.titulo}
            onChange={(e) => setNuevaReunion((p) => ({ ...p, titulo: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <input
            type="date"
            value={nuevaReunion.fecha}
            onChange={(e) => setNuevaReunion((p) => ({ ...p, fecha: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <div className="flex gap-2">
            <button
              onClick={crearReunion}
              disabled={guardando}
              className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              Crear
            </button>
            <button
              onClick={() => setMostrarFormReunion(false)}
              className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Reuniones anteriores selector */}
      {reuniones.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {reuniones.map((r) => (
            <a
              key={r.id}
              href={`?rid=${r.id}`}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                r.id === reunionActiva?.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {r.titulo} — {formatDate(r.fecha)}
            </a>
          ))}
        </div>
      )}

      {/* Reunión activa */}
      {reunionActiva ? (
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-5">
          <div>
            <h2 className="font-semibold text-gray-900">{reunionActiva.titulo}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{formatDate(reunionActiva.fecha)}</p>
          </div>

          {/* Agregar pendiente */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nuevo pendiente..."
              value={nuevoPendiente}
              onChange={(e) => setNuevoPendiente(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && agregarPendiente()}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <input
              type="text"
              placeholder="Responsable"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
              className="w-32 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button
              onClick={agregarPendiente}
              disabled={guardando}
              className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              Agregar
            </button>
          </div>

          {/* Lista activos */}
          {pendientesActivos.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Pendientes</p>
              <ul className="space-y-2">
                {pendientesActivos.map((p) => (
                  <PendienteItem key={p.id} pendiente={p} onToggle={togglePendiente} />
                ))}
              </ul>
            </div>
          )}

          {/* Lista completados */}
          {pendientesCompletados.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Completados</p>
              <ul className="space-y-2 opacity-60">
                {pendientesCompletados.map((p) => (
                  <PendienteItem key={p.id} pendiente={p} onToggle={togglePendiente} />
                ))}
              </ul>
            </div>
          )}

          {pendientes.length === 0 && (
            <p className="text-sm text-gray-400">Sin pendientes. Agrega el primero.</p>
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <p className="text-gray-400 text-sm">No hay reuniones. Crea la primera.</p>
        </div>
      )}
    </div>
  )
}

function PendienteItem({
  pendiente,
  onToggle,
}: {
  pendiente: Pendiente
  onToggle: (id: string, actual: boolean) => void
}) {
  return (
    <li className="flex items-center gap-3">
      <button
        onClick={() => onToggle(pendiente.id, pendiente.completado)}
        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
          pendiente.completado
            ? 'bg-indigo-600 border-indigo-600 text-white'
            : 'border-gray-300 hover:border-indigo-400'
        }`}
      >
        {pendiente.completado && <span className="text-xs">✓</span>}
      </button>
      <span className={`text-sm flex-1 ${pendiente.completado ? 'line-through text-gray-400' : 'text-gray-700'}`}>
        {pendiente.texto}
      </span>
      <span className="text-xs text-gray-400 shrink-0">{pendiente.responsable}</span>
    </li>
  )
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}
