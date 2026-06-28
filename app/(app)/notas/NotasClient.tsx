'use client'

import { useState } from 'react'
import type { Nota } from '@/lib/airtable'

export default function NotasClient({ notasIniciales, nombreUsuario }: { notasIniciales: Nota[], nombreUsuario: string }) {
  const [notas, setNotas] = useState<Nota[]>(notasIniciales)
  const [notaActiva, setNotaActiva] = useState<Nota | null>(notas[0] ?? null)
  const [editando, setEditando] = useState(false)
  const [form, setForm] = useState({ titulo: '', contenido: '' })
  const [buscador, setBuscador] = useState('')
  const [guardando, setGuardando] = useState(false)

  const notasFiltradas = notas.filter(
    (n) =>
      n.titulo.toLowerCase().includes(buscador.toLowerCase()) ||
      n.contenido.toLowerCase().includes(buscador.toLowerCase())
  )

  function abrirNota(nota: Nota) {
    setNotaActiva(nota)
    setEditando(false)
  }

  function nuevaNota() {
    setNotaActiva(null)
    setForm({ titulo: '', contenido: '' })
    setEditando(true)
  }

  function editarNota(nota: Nota) {
    setForm({ titulo: nota.titulo, contenido: nota.contenido })
    setEditando(true)
  }

  async function guardar() {
    if (!form.titulo.trim()) return
    setGuardando(true)

    if (notaActiva) {
      await fetch(`/api/notas/${notaActiva.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setNotas((prev) =>
        prev.map((n) => (n.id === notaActiva.id ? { ...n, ...form } : n))
      )
      setNotaActiva({ ...notaActiva, ...form })
    } else {
      const res = await fetch('/api/notas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, autor: nombreUsuario }),
      })
      const nueva = await res.json()
      setNotas((prev) => [nueva, ...prev])
      setNotaActiva(nueva)
    }

    setEditando(false)
    setGuardando(false)
  }

  async function eliminarNota(id: string) {
    if (!confirm('¿Eliminar esta nota?')) return
    await fetch(`/api/notas/${id}`, { method: 'DELETE' })
    setNotas((prev) => prev.filter((n) => n.id !== id))
    setNotaActiva(null)
    setEditando(false)
  }

  return (
    <div className="flex h-full">
      {/* Sidebar de notas */}
      <div className="w-64 border-r border-gray-200 bg-white flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-100 space-y-3">
          <button
            onClick={nuevaNota}
            className="w-full bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            + Nueva nota
          </button>
          <input
            type="text"
            placeholder="Buscar..."
            value={buscador}
            onChange={(e) => setBuscador(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        <ul className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {notasFiltradas.map((nota) => (
            <li key={nota.id}>
              <button
                onClick={() => abrirNota(nota)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                  notaActiva?.id === nota.id ? 'bg-indigo-50' : ''
                }`}
              >
                <p className="text-sm font-medium text-gray-800 truncate">{nota.titulo}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{nota.contenido}</p>
                <p className="text-xs text-gray-300 mt-1">{nota.autor} · {formatDate(nota.fecha)}</p>
              </button>
            </li>
          ))}
          {notasFiltradas.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-gray-400">Sin notas.</li>
          )}
        </ul>
      </div>

      {/* Área de edición/lectura */}
      <div className="flex-1 p-8">
        {editando ? (
          <div className="max-w-2xl space-y-4">
            <input
              type="text"
              placeholder="Título de la nota"
              value={form.titulo}
              onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
              className="w-full text-2xl font-bold text-gray-900 border-0 border-b border-gray-200 pb-2 focus:outline-none focus:border-indigo-400"
            />
            <textarea
              placeholder="Escribe aquí..."
              value={form.contenido}
              onChange={(e) => setForm((p) => ({ ...p, contenido: e.target.value }))}
              rows={20}
              className="w-full text-gray-700 text-sm leading-relaxed focus:outline-none resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={guardar}
                disabled={guardando}
                className="bg-indigo-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                Guardar
              </button>
              <button
                onClick={() => setEditando(false)}
                className="text-sm text-gray-500 px-5 py-2 rounded-lg hover:bg-gray-100"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : notaActiva ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{notaActiva.titulo}</h2>
                <p className="text-xs text-gray-400 mt-1">{notaActiva.autor} · {formatDate(notaActiva.fecha)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => editarNota(notaActiva)}
                  className="text-sm text-gray-500 px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  Editar
                </button>
                <button
                  onClick={() => eliminarNota(notaActiva.id)}
                  className="text-sm text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{notaActiva.contenido}</p>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            Selecciona una nota o crea una nueva.
          </div>
        )}
      </div>
    </div>
  )
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}
