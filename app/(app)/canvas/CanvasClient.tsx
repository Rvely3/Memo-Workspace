'use client'

import { useState, useRef } from 'react'
import type { Pieza, MovimientoHistorial, ComentarioEtapa } from '@/lib/airtable'
import { useIsMobile } from '@/hooks/useIsMobile'

// ─── Temas ────────────────────────────────────────────────────────────────────

type ThemeKey = 'dark' | 'light' | 'forest'

const THEMES = {
  dark: {
    label: 'Oscuro',
    root: { background: '#0F172A', color: 'rgba(255,255,255,0.85)' },
    panel: { background: '#1E293B', borderColor: 'rgba(255,255,255,0.07)' },
    card: { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' },
    cardHover: 'rgba(255,255,255,0.08)',
    muted: 'rgba(255,255,255,0.38)',
    faint: 'rgba(255,255,255,0.15)',
    inputBg: 'rgba(255,255,255,0.05)',
    inputBorder: 'rgba(255,255,255,0.12)',
    modalBg: '#1E293B',
    modalBorder: 'rgba(255,255,255,0.08)',
    pill: 'rgba(255,255,255,0.06)',
    pillText: 'rgba(255,255,255,0.55)',
  },
  light: {
    label: 'Claro',
    root: { background: '#F1F5F9', color: '#0F172A' },
    panel: { background: '#FFFFFF', borderColor: '#E2E8F0' },
    card: { background: '#FFFFFF', borderColor: '#E2E8F0' },
    cardHover: '#F8FAFC',
    muted: '#64748B',
    faint: '#CBD5E1',
    inputBg: '#F8FAFC',
    inputBorder: '#E2E8F0',
    modalBg: '#FFFFFF',
    modalBorder: '#E2E8F0',
    pill: '#F1F5F9',
    pillText: '#475569',
  },
  forest: {
    label: 'Bosque',
    root: { background: '#EAF4D8', color: '#1A3A0A' },
    panel: { background: '#F3FAE8', borderColor: '#AACF7A' },
    card: { background: '#F8FCF0', borderColor: '#C2DFA0' },
    cardHover: '#E2F2C8',
    muted: '#4A7C1E',
    faint: '#8AB55A',
    inputBg: '#F0F8E2',
    inputBorder: '#AACF7A',
    modalBg: '#F3FAE8',
    modalBorder: '#AACF7A',
    pill: '#DFF0C0',
    pillText: '#3A6A14',
  },
}

// ─── Etapas ───────────────────────────────────────────────────────────────────

const ETAPAS = [
  { id: 'estado-inicial', label: 'Estado Inicial', accent: '#94A3B8',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/><circle cx="10" cy="10" r="2.5" fill="currentColor"/></svg> },
  { id: 'activacion', label: 'Activación', accent: '#818CF8',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><path d="M11 2L4 11h6l-1 7 7-9h-6l1-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg> },
  { id: 'exploracion', label: 'Exploración', accent: '#A78BFA',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="1.5"/><path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { id: 'conviccion', label: 'Convicción', accent: '#FBBF24',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><path d="M10 2v2M10 16v2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M2 10h2M16 10h2M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5"/></svg> },
  { id: 'decision', label: 'Decisión', accent: '#34D399',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { id: 'confirmacion', label: 'Confirmación', accent: '#10B981',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M6.5 10l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { id: 'transformacion', label: 'Transformación', accent: '#FB923C',
    icon: <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4"><path d="M10 16V4M10 4l-3 3M10 4l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 12c0 2.76 2.24 5 5 5s5-2.24 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
]

type PendingMove = { piezaId: string; piezaNombre: string; fromEtapa: string; toEtapa: string }

interface Props {
  piezasIniciales: Pieza[]
  historialInicial: MovimientoHistorial[]
  nombreUsuario: string
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function CanvasClient({ piezasIniciales, historialInicial, nombreUsuario }: Props) {
  const [theme, setTheme] = useState<ThemeKey>('dark')
  const t = THEMES[theme]
  const isMobile = useIsMobile()

  const [piezas, setPiezas] = useState<Pieza[]>(piezasIniciales)
  const [historial, setHistorial] = useState<MovimientoHistorial[]>(historialInicial)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [draggingPiezaId, setDraggingPiezaId] = useState<string | null>(null)
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null)
  const [comentario, setComentario] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [mostrarHistorial, setMostrarHistorial] = useState(false)
  const [mostrarPanel, setMostrarPanel] = useState(true)
  const [nuevaPieza, setNuevaPieza] = useState('')
  const [agregandoPieza, setAgregandoPieza] = useState(false)
  const [comentariosAbiertas, setComentariosAbiertas] = useState<Record<string, boolean>>({})
  const [comentariosPorEtapa, setComentariosPorEtapa] = useState<Record<string, ComentarioEtapa[]>>({})
  const [nuevoComentario, setNuevoComentario] = useState<Record<string, string>>({})
  const [cargandoComentarios, setCargandoComentarios] = useState<Record<string, boolean>>({})
  const dragData = useRef<{ piezaId: string; fromEtapa: string; piezaNombre: string } | null>(null)

  // Toast
  const [toast, setToast] = useState<string | null>(null)
  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  // Retirar pieza
  const [pendingRetirar, setPendingRetirar] = useState<{ piezaId: string; piezaNombre: string; etapaActual: string } | null>(null)
  const [comentarioRetiro, setComentarioRetiro] = useState('')
  const [retirando, setRetirando] = useState(false)

  // Renombrar pieza
  const [renombrando, setRenombrando] = useState<{ piezaId: string; nombre: string } | null>(null)

  // ── Drag ──
  function onDragStart(pieza: Pieza) {
    dragData.current = { piezaId: pieza.id, fromEtapa: pieza.etapaActual, piezaNombre: pieza.nombre }
    setDraggingPiezaId(pieza.id)
  }
  function onDragEnd() { setDraggingPiezaId(null); setDragOverId(null); dragData.current = null }
  function onDrop(toEtapaId: string) {
    const data = dragData.current
    setDragOverId(null)
    if (!data || data.fromEtapa === toEtapaId) return
    setPendingMove({ piezaId: data.piezaId, piezaNombre: data.piezaNombre, fromEtapa: data.fromEtapa, toEtapa: toEtapaId })
    setComentario('')
  }

  // ── Confirmar movimiento ──
  async function confirmar() {
    if (!pendingMove || !comentario.trim()) return
    setGuardando(true)
    const esPrimera = pendingMove.fromEtapa === ''
    const tipo = esPrimera ? 'añadida' : 'movida'
    const payload = { usuario: nombreUsuario, piezaId: pendingMove.piezaId, piezaNombre: pendingMove.piezaNombre, deEtapa: pendingMove.fromEtapa, aEtapa: pendingMove.toEtapa, comentario, tipo }
    const res = await fetch('/api/canvas/mover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (res.ok) {
      setPiezas((prev) => prev.map((p) => p.id === pendingMove.piezaId ? { ...p, etapaActual: pendingMove.toEtapa } : p))
      setHistorial((prev) => [{ id: Date.now().toString(), ...payload, fecha: new Date().toISOString(), tipo: tipo as 'añadida' | 'movida' }, ...prev])
      setPendingMove(null); setComentario('')
      const etapaLabel = ETAPAS.find(e => e.id === pendingMove.toEtapa)?.label
      showToast(esPrimera ? `"${payload.piezaNombre}" colocada en ${etapaLabel}` : `"${payload.piezaNombre}" movida a ${etapaLabel}`)
    }
    setGuardando(false)
  }

  // ── Retirar pieza ──
  async function confirmarRetiro() {
    if (!pendingRetirar || !comentarioRetiro.trim()) return
    setRetirando(true)
    const res = await fetch(`/api/canvas/piezas/${pendingRetirar.piezaId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activa: false, usuario: nombreUsuario, piezaNombre: pendingRetirar.piezaNombre, etapaActual: pendingRetirar.etapaActual, comentario: comentarioRetiro }),
    })
    if (res.ok) {
      setPiezas((prev) => prev.map((p) => p.id === pendingRetirar.piezaId ? { ...p, activa: false } : p))
      setHistorial((prev) => [{
        id: Date.now().toString(), usuario: nombreUsuario, piezaId: pendingRetirar.piezaId,
        piezaNombre: pendingRetirar.piezaNombre, deEtapa: pendingRetirar.etapaActual,
        aEtapa: pendingRetirar.etapaActual, comentario: comentarioRetiro,
        fecha: new Date().toISOString(), tipo: 'retirada' as const,
      }, ...prev])
      showToast(`"${pendingRetirar.piezaNombre}" retirada del flujo`)
      setPendingRetirar(null); setComentarioRetiro('')
    }
    setRetirando(false)
  }

  // ── Renombrar pieza ──
  async function guardarRenombre() {
    if (!renombrando?.nombre.trim()) return
    await fetch(`/api/canvas/piezas/${renombrando.piezaId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: renombrando.nombre }),
    })
    setPiezas((prev) => prev.map((p) => p.id === renombrando.piezaId ? { ...p, nombre: renombrando.nombre } : p))
    setRenombrando(null)
  }

  // ── Nueva pieza ──
  async function agregarPieza() {
    if (!nuevaPieza.trim()) return
    setAgregandoPieza(true)
    const res = await fetch('/api/canvas/piezas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: nuevaPieza.trim(), etapaActual: 'estado-inicial' }) })
    if (res.ok) {
      const pieza = await res.json()
      setPiezas((prev) => [...prev, pieza])
      setNuevaPieza('')
    }
    setAgregandoPieza(false)
  }

  // ── Comentarios por etapa ──
  async function toggleComentarios(etapaId: string) {
    const abierto = !comentariosAbiertas[etapaId]
    setComentariosAbiertas((prev) => ({ ...prev, [etapaId]: abierto }))
    if (abierto && !comentariosPorEtapa[etapaId]) {
      setCargandoComentarios((prev) => ({ ...prev, [etapaId]: true }))
      const res = await fetch(`/api/canvas/comentarios?etapaId=${etapaId}`)
      const data = await res.json()
      setComentariosPorEtapa((prev) => ({ ...prev, [etapaId]: data }))
      setCargandoComentarios((prev) => ({ ...prev, [etapaId]: false }))
    }
  }

  async function enviarComentario(etapaId: string) {
    const texto = nuevoComentario[etapaId]?.trim()
    if (!texto) return
    const res = await fetch('/api/canvas/comentarios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ etapaId, texto, autor: nombreUsuario }) })
    if (res.ok) {
      const nuevo = await res.json()
      setComentariosPorEtapa((prev) => ({ ...prev, [etapaId]: [nuevo, ...(prev[etapaId] ?? [])] }))
      setNuevoComentario((prev) => ({ ...prev, [etapaId]: '' }))
    }
  }

  const isDragging = draggingPiezaId !== null

  return (
    <div className="flex h-full" style={t.root}>

      {/* ── Panel de piezas (solo desktop) ── */}
      <div
        className="shrink-0 flex flex-col border-r overflow-hidden transition-all duration-200"
        style={{ width: isMobile ? 0 : mostrarPanel ? 220 : 0, borderColor: t.panel.borderColor, background: t.panel.background }}
      >
        <div className="w-[220px] flex flex-col h-full">
          <div className="px-4 py-4 border-b" style={{ borderColor: t.panel.borderColor }}>
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: t.muted }}>Piezas</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Nueva pieza..."
                value={nuevaPieza}
                onChange={(e) => setNuevaPieza(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && agregarPieza()}
                className="flex-1 text-xs rounded-lg px-2.5 py-1.5 outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.root.color }}
              />
              <button
                onClick={agregarPieza}
                disabled={agregandoPieza || !nuevaPieza.trim()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm disabled:opacity-30 transition-opacity shrink-0"
                style={{ background: '#6366F1' }}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
            {piezas.filter((p) => p.activa).map((pieza) => {
              const etapa = ETAPAS.find((e) => e.id === pieza.etapaActual)
              return (
                <div
                  key={pieza.id}
                  draggable={!isMobile}
                  onDragStart={(e) => { if (isMobile) return; e.dataTransfer.effectAllowed = 'move'; onDragStart(pieza) }}
                  onDragEnd={onDragEnd}
                  className="group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-grab active:cursor-grabbing select-none transition-all"
                  style={{
                    background: draggingPiezaId === pieza.id ? t.cardHover : t.card.background,
                    border: `1px solid ${pieza.etapaActual ? t.card.borderColor : t.faint}`,
                    opacity: draggingPiezaId === pieza.id ? 0.4 : 1,
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: etapa?.accent ?? t.faint }} />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs leading-tight line-clamp-2 block" title={pieza.nombre} style={{ color: t.root.color }}>{pieza.nombre}</span>
                    {!pieza.etapaActual && (
                      <span className="text-xs" style={{ color: t.faint }}>Sin colocar</span>
                    )}
                  </div>
                  <DragHandle color={t.faint} />
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Pipeline ── */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Toolbar */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          {/* Selector de tema (siempre visible) */}
          <div className="flex items-center rounded-lg border overflow-hidden" style={{ borderColor: t.panel.borderColor, background: t.pill }}>
            {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
              <button key={key} onClick={() => setTheme(key)}
                className="px-3 py-1.5 text-xs transition-all"
                style={{ background: theme === key ? '#6366F1' : 'transparent', color: theme === key ? '#fff' : t.pillText }}>
                {THEMES[key].label}
              </button>
            ))}
          </div>

          {/* Controles solo en desktop */}
          {!isMobile && (
            <>
              <button
                onClick={() => setMostrarPanel(!mostrarPanel)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all"
                style={{ background: t.pill, borderColor: t.panel.borderColor, color: t.pillText }}
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3"><rect x="2" y="3" width="4" height="10" rx="1" stroke="currentColor" strokeWidth="1.3"/><path d="M9 5h5M9 8h5M9 11h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                Piezas
              </button>
              <button
                onClick={() => setMostrarHistorial(!mostrarHistorial)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all"
                style={{ background: mostrarHistorial ? '#6366F1' : t.pill, borderColor: mostrarHistorial ? '#6366F1' : t.panel.borderColor, color: mostrarHistorial ? '#fff' : t.pillText }}
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3"/><path d="M8 4v4l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                Historial
              </button>
            </>
          )}

          {isMobile && (
            <span className="text-xs px-2.5 py-1 rounded-lg border" style={{ background: t.pill, borderColor: t.panel.borderColor, color: t.pillText }}>
              Solo lectura
            </span>
          )}
        </div>

        {/* Columnas */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden pt-14 pb-4 px-4">
          <div className="flex h-full items-stretch gap-0 min-w-max">
            {ETAPAS.map((etapa, i) => {
              const etapaPiezas = piezas.filter((p) => p.activa && p.etapaActual === etapa.id)
              const isOver = dragOverId === etapa.id
              const comentariosAbiertos = comentariosAbiertas[etapa.id]
              const comentarios = comentariosPorEtapa[etapa.id] ?? []

              return (
                <div key={etapa.id} className="flex items-stretch">
                  {/* Columna */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOverId(etapa.id) }}
                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverId(null) }}
                    onDrop={(e) => { e.preventDefault(); onDrop(etapa.id) }}
                    className="w-48 flex flex-col rounded-xl border transition-all duration-150 overflow-hidden"
                    style={{
                      background: isOver ? t.cardHover : t.card.background,
                      borderColor: isOver ? etapa.accent : t.card.borderColor,
                      borderTopWidth: 2,
                      borderTopColor: etapa.accent,
                      boxShadow: isOver ? `0 0 16px ${etapa.accent}22` : undefined,
                    }}
                  >
                    {/* Header etapa */}
                    <div className="px-3 pt-3.5 pb-3 border-b" style={{ borderColor: t.card.borderColor }}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span style={{ color: etapa.accent }}>{etapa.icon}</span>
                        <span className="text-xs font-bold tracking-widest" style={{ color: t.faint }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="ml-auto text-xs font-semibold px-1.5 py-0.5 rounded-md" style={{ background: t.pill, color: t.pillText }}>
                          {etapaPiezas.length}
                        </span>
                      </div>
                      <p className="text-sm font-semibold leading-tight" style={{ color: t.root.color }}>
                        {etapa.label}
                      </p>
                    </div>

                    {/* Piezas */}
                    <div className="flex-1 px-2.5 py-2.5 flex flex-col gap-1.5 overflow-y-auto min-h-[80px]">
                      {etapaPiezas.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center rounded-lg border border-dashed min-h-[60px]"
                          style={{ borderColor: isOver ? etapa.accent + '60' : t.faint }}>
                          <p className="text-xs" style={{ color: isOver ? etapa.accent : t.faint }}>
                            {isOver ? 'Soltar aquí' : '—'}
                          </p>
                        </div>
                      ) : (
                        etapaPiezas.map((pieza) => (
                          <div
                            key={pieza.id}
                            draggable={!isMobile}
                            onDragStart={(e) => { if (isMobile) return; e.dataTransfer.effectAllowed = 'move'; onDragStart(pieza) }}
                            onDragEnd={onDragEnd}
                            className="group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-grab active:cursor-grabbing select-none transition-all border"
                            style={{
                              background: draggingPiezaId === pieza.id ? t.cardHover : t.card.background,
                              borderColor: t.card.borderColor,
                              opacity: draggingPiezaId === pieza.id ? 0.3 : 1,
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full shrink-0 opacity-70" style={{ background: etapa.accent }} />
                            {renombrando?.piezaId === pieza.id ? (
                              <input
                                autoFocus
                                value={renombrando.nombre}
                                onChange={(e) => setRenombrando({ piezaId: pieza.id, nombre: e.target.value })}
                                onKeyDown={(e) => { if (e.key === 'Enter') guardarRenombre(); if (e.key === 'Escape') setRenombrando(null) }}
                                onBlur={guardarRenombre}
                                className="flex-1 text-xs rounded px-1 py-0.5 outline-none min-w-0"
                                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.root.color }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span className="text-xs flex-1 font-medium leading-tight line-clamp-2" title={pieza.nombre} style={{ color: t.root.color }}>{pieza.nombre}</span>
                            )}
                            {/* Acciones hover — solo desktop */}
                            {!isMobile && renombrando?.piezaId !== pieza.id && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                <button
                                  title="Renombrar"
                                  onClick={(e) => { e.stopPropagation(); setRenombrando({ piezaId: pieza.id, nombre: pieza.nombre }) }}
                                  className="w-5 h-5 rounded flex items-center justify-center transition-colors"
                                  style={{ color: t.muted }}
                                  onMouseEnter={e => (e.currentTarget.style.color = t.root.color)}
                                  onMouseLeave={e => (e.currentTarget.style.color = t.muted)}
                                >
                                  <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3"><path d="M7.5 1.5l3 3L3 12H0V9L7.5 1.5z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round"/></svg>
                                </button>
                                <button
                                  title="Retirar pieza"
                                  onClick={(e) => { e.stopPropagation(); setPendingRetirar({ piezaId: pieza.id, piezaNombre: pieza.nombre, etapaActual: pieza.etapaActual }); setComentarioRetiro('') }}
                                  className="w-5 h-5 rounded flex items-center justify-center transition-colors"
                                  style={{ color: t.muted }}
                                  onMouseEnter={e => (e.currentTarget.style.color = '#F87171')}
                                  onMouseLeave={e => (e.currentTarget.style.color = t.muted)}
                                >
                                  <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3"><path d="M1 3h10M4 3V2a.5.5 0 01.5-.5h3a.5.5 0 01.5.5v1M9.5 3l-.7 7H3.2L2.5 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/></svg>
                                </button>
                              </div>
                            )}
                            {!isMobile && renombrando?.piezaId !== pieza.id && <DragHandle color={t.faint} />}
                          </div>
                        ))
                      )}
                      {etapaPiezas.length > 0 && isOver && (
                        <div className="rounded-lg border border-dashed h-8 flex items-center justify-center"
                          style={{ borderColor: etapa.accent + '50' }}>
                          <p className="text-xs" style={{ color: etapa.accent }}>Soltar</p>
                        </div>
                      )}
                    </div>

                    {/* Comentarios */}
                    <div className="border-t" style={{ borderColor: t.card.borderColor }}>
                      <button
                        onClick={() => toggleComentarios(etapa.id)}
                        className="w-full flex items-center gap-1.5 px-3 py-2 text-xs transition-all"
                        style={{ color: comentariosAbiertos ? etapa.accent : t.muted }}
                      >
                        <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3 shrink-0">
                          <path d="M2 2h10v8H8l-3 2V10H2V2z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                        </svg>
                        <span>Notas de etapa</span>
                        {comentarios.length > 0 && (
                          <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full" style={{ background: t.pill, color: t.pillText }}>
                            {comentarios.length}
                          </span>
                        )}
                        <svg viewBox="0 0 10 10" fill="none" className={`w-2.5 h-2.5 ml-auto transition-transform ${comentariosAbiertos ? 'rotate-180' : ''}`}>
                          <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                        </svg>
                      </button>

                      {comentariosAbiertos && (
                        <div className="px-2.5 pb-2.5 space-y-2">
                          {cargandoComentarios[etapa.id] && (
                            <p className="text-xs text-center py-2" style={{ color: t.faint }}>Cargando...</p>
                          )}
                          {comentarios.map((c) => (
                            <div key={c.id} className="rounded-lg p-2.5 border" style={{ background: t.inputBg, borderColor: t.inputBorder }}>
                              <p className="text-xs leading-relaxed" style={{ color: t.root.color }}>{c.texto}</p>
                              <p className="text-xs mt-1.5" style={{ color: t.faint }}>
                                {c.autor} · {formatDate(c.fecha)}
                              </p>
                            </div>
                          ))}
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="Añadir nota..."
                              value={nuevoComentario[etapa.id] ?? ''}
                              onChange={(e) => setNuevoComentario((p) => ({ ...p, [etapa.id]: e.target.value }))}
                              onKeyDown={(e) => e.key === 'Enter' && enviarComentario(etapa.id)}
                              className="flex-1 text-xs rounded-lg px-2 py-1.5 outline-none"
                              style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.root.color }}
                            />
                            <button
                              onClick={() => enviarComentario(etapa.id)}
                              className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs shrink-0"
                              style={{ background: etapa.accent }}
                            >
                              ↑
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Flecha */}
                  {i < ETAPAS.length - 1 && (
                    <div className="flex items-center justify-center w-4 shrink-0">
                      <svg viewBox="0 0 16 8" fill="none" className="w-4 h-2" style={{ color: t.faint }}>
                        <path d="M0 4h12M9 1l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Panel historial ── */}
      <div
        className="shrink-0 flex flex-col border-l overflow-hidden transition-all duration-200"
        style={{ width: mostrarHistorial ? 260 : 0, borderColor: t.panel.borderColor, background: t.panel.background }}
      >
        <div className="w-[260px] flex flex-col h-full">
          <div className="px-4 py-3.5 border-b flex items-center justify-between" style={{ borderColor: t.panel.borderColor }}>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: t.muted }}>Historial</p>
            <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: t.pill, color: t.pillText }}>{historial.length}</span>
          </div>
          <ul className="flex-1 overflow-y-auto divide-y" style={{ '--tw-divide-opacity': 1 } as React.CSSProperties}>
            {historial.length === 0 && (
              <li className="px-4 py-8 text-center text-sm" style={{ color: t.faint }}>Sin movimientos aún.</li>
            )}
            {historial.map((m) => {
              const from = ETAPAS.find((e) => e.id === m.deEtapa)
              const to = ETAPAS.find((e) => e.id === m.aEtapa)
              return (
                <li key={m.id} className="px-4 py-3 space-y-1.5" style={{ borderColor: t.card.borderColor }}>
                  <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: t.pill, color: t.root.color }}>{m.piezaNombre}</span>
                  <div className="flex items-center gap-1.5 text-xs">
                    {m.tipo === 'añadida' || !m.deEtapa ? (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: t.pill, color: t.pillText }}>Panel</span>
                    ) : (
                      from && <span style={{ color: from.accent }}>{from.icon}</span>
                    )}
                    <span style={{ color: t.faint }}>→</span>
                    {to && <span style={{ color: to.accent }}>{to.icon}</span>}
                    <span className="text-xs" style={{ color: t.muted }}>{m.tipo === 'retirada' ? 'Retirada' : to?.label}</span>
                  </div>
                  {m.comentario && (
                    <p className="text-xs italic line-clamp-2" style={{ color: t.muted }}>"{m.comentario}"</p>
                  )}
                  <p className="text-xs" style={{ color: t.faint }}>{m.usuario} · {formatDate(m.fecha)}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* ── Modal confirmación ── */}
      {pendingMove && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border" style={{ background: t.modalBg, borderColor: t.modalBorder }}>
            <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: t.modalBorder }}>
              <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: t.muted }}>Confirmar movimiento</p>
              <h3 className="text-lg font-bold" style={{ color: t.root.color }}>{pendingMove.piezaNombre}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 rounded-xl p-4 border" style={{ background: t.card.background, borderColor: t.card.borderColor }}>
                {(() => {
                  const from = ETAPAS.find((e) => e.id === pendingMove.fromEtapa)
                  const to = ETAPAS.find((e) => e.id === pendingMove.toEtapa)
                  return (
                    <>
                      <div className="text-center flex-1">
                        <div className="flex justify-center mb-1" style={{ color: from?.accent }}>{from?.icon}</div>
                        <p className="text-xs" style={{ color: t.muted }}>{from?.label}</p>
                      </div>
                      <svg viewBox="0 0 24 8" fill="none" className="w-8 shrink-0" style={{ color: t.faint }}>
                        <path d="M0 4h20M17 1l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <div className="text-center flex-1">
                        <div className="flex justify-center mb-1" style={{ color: to?.accent }}>{to?.icon}</div>
                        <p className="text-xs font-semibold" style={{ color: to?.accent }}>{to?.label}</p>
                      </div>
                    </>
                  )
                })()}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: t.muted }}>Motivo del movimiento</label>
                <textarea
                  autoFocus
                  placeholder="¿Qué evidencia tienes? ¿Qué se probó?"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  rows={3}
                  className="w-full text-sm rounded-xl px-3 py-2.5 outline-none resize-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.root.color }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={confirmar}
                  disabled={guardando || !comentario.trim()}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-opacity disabled:opacity-30"
                  style={{ background: '#6366F1' }}
                >
                  {guardando ? 'Guardando...' : 'Confirmar'}
                </button>
                <button
                  onClick={() => { setPendingMove(null); setComentario('') }}
                  className="px-5 py-2.5 text-sm rounded-xl transition-all"
                  style={{ color: t.muted, background: t.pill }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal retiro ── */}
      {pendingRetirar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border" style={{ background: t.modalBg, borderColor: t.modalBorder }}>
            <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: t.modalBorder }}>
              <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: '#F87171' }}>Retirar pieza</p>
              <h3 className="text-lg font-bold" style={{ color: t.root.color }}>{pendingRetirar.piezaNombre}</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm" style={{ color: t.muted }}>
                Esta pieza quedará inactiva en el flujo. El motivo se guardará en el historial para análisis futuro.
              </p>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: t.muted }}>Motivo del retiro</label>
                <textarea
                  autoFocus
                  placeholder="¿Por qué se retira? ¿Qué evidencia hay?"
                  value={comentarioRetiro}
                  onChange={(e) => setComentarioRetiro(e.target.value)}
                  rows={3}
                  className="w-full text-sm rounded-xl px-3 py-2.5 outline-none resize-none focus:ring-1 focus:ring-red-400 transition-all"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.root.color }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={confirmarRetiro}
                  disabled={retirando || !comentarioRetiro.trim()}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-opacity disabled:opacity-30"
                  style={{ background: '#EF4444' }}
                >
                  {retirando ? 'Retirando...' : 'Retirar pieza'}
                </button>
                <button
                  onClick={() => { setPendingRetirar(null); setComentarioRetiro('') }}
                  className="px-5 py-2.5 text-sm rounded-xl transition-all"
                  style={{ color: t.muted, background: t.pill }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-2xl text-sm font-medium text-white flex items-center gap-2 pointer-events-none"
          style={{ background: '#6366F1' }}>
          <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4 shrink-0"><path d="M2 7l3.5 3.5L12 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          {toast}
        </div>
      )}
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function DragHandle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 8 14" fill="none" className="w-2 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
      <circle cx="2" cy="2" r="1" fill={color}/><circle cx="6" cy="2" r="1" fill={color}/>
      <circle cx="2" cy="7" r="1" fill={color}/><circle cx="6" cy="7" r="1" fill={color}/>
      <circle cx="2" cy="12" r="1" fill={color}/><circle cx="6" cy="12" r="1" fill={color}/>
    </svg>
  )
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}
