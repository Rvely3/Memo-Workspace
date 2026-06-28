'use client'

import { useState, useRef, useEffect } from 'react'
import type { NodoCliente, ConexionCliente } from '@/lib/airtable'
import { useIsMobile } from '@/hooks/useIsMobile'

// ─── Temas ────────────────────────────────────────────────────────────────────

type ThemeKey = 'dark' | 'light' | 'forest'

const THEMES = {
  dark: {
    label: 'Oscuro',
    bg: '#0F172A',
    panel: '#1E293B',
    border: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.85)',
    muted: 'rgba(255,255,255,0.40)',
    faint: 'rgba(255,255,255,0.12)',
    inputBg: 'rgba(255,255,255,0.05)',
    inputBorder: 'rgba(255,255,255,0.12)',
    grid: 'rgba(255,255,255,0.03)',
    nodeFill: '#1E293B',
    edgeColor: '148,163,184',
    pillBg: 'rgba(255,255,255,0.06)',
    pillText: 'rgba(255,255,255,0.55)',
  },
  light: {
    label: 'Claro',
    bg: '#F1F5F9',
    panel: '#FFFFFF',
    border: '#E2E8F0',
    color: '#0F172A',
    muted: '#64748B',
    faint: '#CBD5E1',
    inputBg: '#F8FAFC',
    inputBorder: '#E2E8F0',
    grid: 'rgba(0,0,0,0.04)',
    nodeFill: '#FFFFFF',
    edgeColor: '100,116,139',
    pillBg: '#F1F5F9',
    pillText: '#475569',
  },
  forest: {
    label: 'Bosque',
    bg: '#EAF4D8',
    panel: '#F3FAE8',
    border: '#AACF7A',
    color: '#1A3A0A',
    muted: '#4A7C1E',
    faint: '#8AB55A',
    inputBg: '#F0F8E2',
    inputBorder: '#AACF7A',
    grid: 'rgba(74,124,30,0.08)',
    nodeFill: '#F3FAE8',
    edgeColor: '74,124,30',
    pillBg: '#DFF0C0',
    pillText: '#3A6A14',
  },
}

// ─── Colores disponibles para nodos ──────────────────────────────────────────

const COLORES = ['#94A3B8', '#818CF8', '#A78BFA', '#F472B6', '#FB923C', '#FBBF24', '#34D399', '#22D3EE', '#F87171', '#4ADE80']

// ─── Tipos internos ───────────────────────────────────────────────────────────

type Vec2 = { x: number; y: number }

interface Props {
  nodosIniciales: NodoCliente[]
  conexionesIniciales: ConexionCliente[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function midpoint(a: Vec2, b: Vec2): Vec2 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

const R_CENTRO = 44
const R_NODO = 32

// ─── Componente ───────────────────────────────────────────────────────────────

export default function MapaClient({ nodosIniciales, conexionesIniciales }: Props) {
  const [theme, setTheme] = useState<ThemeKey>('dark')
  const t = THEMES[theme]
  const isMobile = useIsMobile()

  const svgRef = useRef<SVGSVGElement>(null)
  const [nodos, setNodos] = useState<NodoCliente[]>(() =>
    nodosIniciales.map((n) => n.esCentro ? { ...n, x: 0, y: 0 } : n)
  )
  const [conexiones, setConexiones] = useState<ConexionCliente[]>(conexionesIniciales)

  const [viewBox, setViewBox] = useState({ x: -600, y: -400, w: 1200, h: 800 })
  const panRef = useRef<{ startX: number; startY: number; vbStart: typeof viewBox } | null>(null)
  const dragRef = useRef<{ nodoId: string; startSvg: Vec2; startPos: Vec2 } | null>(null)

  const [modoConexion, setModoConexion] = useState(false)
  const [conexionOrigen, setConexionOrigen] = useState<string | null>(null)
  const [lineaTmp, setLineaTmp] = useState<{ from: Vec2; to: Vec2 } | null>(null)

  const [modalNodo, setModalNodo] = useState<{ x: number; y: number } | null>(null)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoColor, setNuevoColor] = useState(COLORES[0])

  const [modalConexion, setModalConexion] = useState<{ conexionId: string; profundidad: number } | null>(null)
  const [menuNodo, setMenuNodo] = useState<{ nodoId: string; x: number; y: number } | null>(null)
  const [renombrando, setRenombrando] = useState<{ nodoId: string; nombre: string } | null>(null)
  const [modalResumen, setModalResumen] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function screenToSvg(ex: number, ey: number): Vec2 {
    const svg = svgRef.current!
    const rect = svg.getBoundingClientRect()
    return {
      x: viewBox.x + ((ex - rect.left) / rect.width) * viewBox.w,
      y: viewBox.y + ((ey - rect.top) / rect.height) * viewBox.h,
    }
  }

  function onSvgMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return
    if ((e.target as SVGElement).closest('.nodo')) return
    if ((e.target as SVGElement).closest('.edge-hit')) return
    if (modoConexion) return
    panRef.current = { startX: e.clientX, startY: e.clientY, vbStart: { ...viewBox } }
  }

  // Touch pan para mobile
  const touchRef = useRef<{ startX: number; startY: number; vbStart: typeof viewBox } | null>(null)
  function onTouchStart(e: React.TouchEvent) {
    if (e.touches.length !== 1) return
    touchRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY, vbStart: { ...viewBox } }
  }
  function onTouchMove(e: React.TouchEvent) {
    if (!touchRef.current || e.touches.length !== 1) return
    const dx = ((e.touches[0].clientX - touchRef.current.startX) / svgRef.current!.getBoundingClientRect().width) * viewBox.w
    const dy = ((e.touches[0].clientY - touchRef.current.startY) / svgRef.current!.getBoundingClientRect().height) * viewBox.h
    setViewBox({ ...touchRef.current.vbStart, x: touchRef.current.vbStart.x - dx, y: touchRef.current.vbStart.y - dy })
  }
  function onTouchEnd() { touchRef.current = null }

  function onSvgMouseMove(e: React.MouseEvent) {
    if (panRef.current) {
      const dx = ((e.clientX - panRef.current.startX) / svgRef.current!.getBoundingClientRect().width) * viewBox.w
      const dy = ((e.clientY - panRef.current.startY) / svgRef.current!.getBoundingClientRect().height) * viewBox.h
      setViewBox({ ...panRef.current.vbStart, x: panRef.current.vbStart.x - dx, y: panRef.current.vbStart.y - dy })
      return
    }
    if (dragRef.current) {
      const svgPos = screenToSvg(e.clientX, e.clientY)
      const dx = svgPos.x - dragRef.current.startSvg.x
      const dy = svgPos.y - dragRef.current.startSvg.y
      setNodos((prev) => prev.map((n) => n.id === dragRef.current!.nodoId ? { ...n, x: dragRef.current!.startPos.x + dx, y: dragRef.current!.startPos.y + dy } : n))
      return
    }
    if (modoConexion && conexionOrigen) {
      const svgPos = screenToSvg(e.clientX, e.clientY)
      const origen = nodos.find((n) => n.id === conexionOrigen)
      if (origen) setLineaTmp({ from: { x: origen.x, y: origen.y }, to: svgPos })
    }
  }

  function onSvgMouseUp() {
    panRef.current = null
    if (dragRef.current) {
      const nodo = nodos.find((n) => n.id === dragRef.current!.nodoId)
      if (nodo && !nodo.esCentro) {
        const { id, x, y } = nodo
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(() => {
          fetch(`/api/mapa/nodos/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ x, y }) })
        }, 600)
      }
      dragRef.current = null
    }
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 1.1 : 0.9
    const svgPos = screenToSvg(e.clientX, e.clientY)
    setViewBox({
      w: viewBox.w * factor, h: viewBox.h * factor,
      x: svgPos.x - (svgPos.x - viewBox.x) * factor,
      y: svgPos.y - (svgPos.y - viewBox.y) * factor,
    })
  }

  function onSvgDblClick(e: React.MouseEvent) {
    if ((e.target as SVGElement).closest('.nodo')) return
    if ((e.target as SVGElement).closest('.edge-hit')) return
    const svgPos = screenToSvg(e.clientX, e.clientY)
    setModalNodo(svgPos)
    setNuevoNombre('')
    setNuevoColor(COLORES[Math.floor(Math.random() * COLORES.length)])
  }

  async function crearNodo() {
    if (!nuevoNombre.trim() || !modalNodo) return
    const res = await fetch('/api/mapa/nodos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: nuevoNombre.trim(), x: modalNodo.x, y: modalNodo.y, color: nuevoColor }),
    })
    const nodo = await res.json()
    setNodos((prev) => [...prev, nodo])
    setModalNodo(null)
    setNuevoNombre('')
  }

  function onNodoClick(e: React.MouseEvent, nodoId: string) {
    e.stopPropagation()
    if (!modoConexion) return
    if (!conexionOrigen) {
      setConexionOrigen(nodoId)
    } else if (conexionOrigen !== nodoId) {
      const existe = conexiones.some(
        (c) => (c.nodoOrigenId === conexionOrigen && c.nodoDestinoId === nodoId) ||
               (c.nodoOrigenId === nodoId && c.nodoDestinoId === conexionOrigen)
      )
      if (!existe) crearConexion(conexionOrigen, nodoId)
      setConexionOrigen(null)
      setLineaTmp(null)
    }
  }

  async function crearConexion(origenId: string, destinoId: string) {
    const res = await fetch('/api/mapa/conexiones', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodoOrigenId: origenId, nodoDestinoId: destinoId, profundidad: 1 }),
    })
    const nueva = await res.json()
    setConexiones((prev) => [...prev, nueva])
  }

  function onNodoContextMenu(e: React.MouseEvent, nodoId: string) {
    e.preventDefault(); e.stopPropagation()
    setMenuNodo({ nodoId, x: e.clientX, y: e.clientY })
  }

  async function eliminarNodo(nodoId: string) {
    const conxAsoc = conexiones.filter((c) => c.nodoOrigenId === nodoId || c.nodoDestinoId === nodoId)
    await Promise.all(conxAsoc.map((c) => fetch(`/api/mapa/conexiones/${c.id}`, { method: 'DELETE' })))
    await fetch(`/api/mapa/nodos/${nodoId}`, { method: 'DELETE' })
    setNodos((prev) => prev.filter((n) => n.id !== nodoId))
    setConexiones((prev) => prev.filter((c) => c.nodoOrigenId !== nodoId && c.nodoDestinoId !== nodoId))
    setMenuNodo(null)
  }

  async function guardarRenombre() {
    if (!renombrando?.nombre.trim()) return
    await fetch(`/api/mapa/nodos/${renombrando.nodoId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: renombrando.nombre }),
    })
    setNodos((prev) => prev.map((n) => n.id === renombrando.nodoId ? { ...n, nombre: renombrando.nombre } : n))
    setRenombrando(null); setMenuNodo(null)
  }

  function onEdgeClick(e: React.MouseEvent, conexionId: string, profundidad: number) {
    e.stopPropagation()
    setModalConexion({ conexionId, profundidad })
  }

  async function guardarProfundidad() {
    if (!modalConexion) return
    await fetch(`/api/mapa/conexiones/${modalConexion.conexionId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profundidad: modalConexion.profundidad }),
    })
    setConexiones((prev) => prev.map((c) => c.id === modalConexion.conexionId ? { ...c, profundidad: modalConexion.profundidad } : c))
    setModalConexion(null)
  }

  async function eliminarConexion(conexionId: string) {
    await fetch(`/api/mapa/conexiones/${conexionId}`, { method: 'DELETE' })
    setConexiones((prev) => prev.filter((c) => c.id !== conexionId))
    setModalConexion(null)
  }

  function generarResumen(): string {
    const profLabel = (p: number) => ['muy débil', 'débil', 'moderada', 'fuerte', 'muy fuerte'][p - 1] ?? `${p}`
    const lines: string[] = []
    lines.push('=== MAPA DE CLIENTE ===\n')

    const nodosActivos = nodos.filter((n) => !n.esCentro)
    lines.push(`NODOS (${nodosActivos.length} características):`)
    nodosActivos.forEach((n) => {
      const conxPropias = conexiones.filter((c) => c.nodoOrigenId === n.id || c.nodoDestinoId === n.id)
      lines.push(`  • ${n.nombre} — ${conxPropias.length} conexión(es)`)
    })

    lines.push('\nCONEXIONES:')
    if (conexiones.length === 0) {
      lines.push('  Sin conexiones registradas.')
    } else {
      conexiones.forEach((c) => {
        const origen = nodos.find((n) => n.id === c.nodoOrigenId)
        const destino = nodos.find((n) => n.id === c.nodoDestinoId)
        if (!origen || !destino) return
        lines.push(`  • ${origen.nombre} ↔ ${destino.nombre} — profundidad ${c.profundidad}/5 (${profLabel(c.profundidad)})`)
      })
    }

    const masConectado = nodosActivos.reduce((best, n) => {
      const cnt = conexiones.filter((c) => c.nodoOrigenId === n.id || c.nodoDestinoId === n.id).length
      return cnt > best.cnt ? { n, cnt } : best
    }, { n: null as NodoCliente | null, cnt: 0 })

    const masProfundo = [...conexiones].sort((a, b) => b.profundidad - a.profundidad)[0]

    lines.push('\nINSIGHTS:')
    if (masConectado.n) lines.push(`  • Nodo más conectado: ${masConectado.n.nombre} (${masConectado.cnt} conexiones)`)
    if (masProfundo) {
      const o = nodos.find((n) => n.id === masProfundo.nodoOrigenId)
      const d = nodos.find((n) => n.id === masProfundo.nodoDestinoId)
      if (o && d) lines.push(`  • Conexión más fuerte: ${o.nombre} ↔ ${d.nombre} (profundidad ${masProfundo.profundidad}/5)`)
    }
    const sinConexion = nodosActivos.filter((n) => !conexiones.some((c) => c.nodoOrigenId === n.id || c.nodoDestinoId === n.id))
    if (sinConexion.length > 0) lines.push(`  • Características aisladas: ${sinConexion.map((n) => n.nombre).join(', ')}`)

    return lines.join('\n')
  }

  async function copiarResumen() {
    await navigator.clipboard.writeText(generarResumen())
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  useEffect(() => {
    function handler() { setMenuNodo(null) }
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [])

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      setModoConexion(false); setConexionOrigen(null); setLineaTmp(null)
      setMenuNodo(null); setModalNodo(null); setModalConexion(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div className="flex flex-col h-full" style={{ background: t.bg, color: t.color }}>

      {/* ── Toolbar ── */}
      <div className="shrink-0 flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: t.border }}>
        <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: t.muted }}>Mapa Cliente</span>
        <div className="flex-1" />

        {/* Selector de tema */}
        <div className="flex items-center rounded-lg border overflow-hidden" style={{ borderColor: t.border, background: t.pillBg }}>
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
          <button
            onClick={() => { setModoConexion(!modoConexion); setConexionOrigen(null); setLineaTmp(null) }}
            className="flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-lg border transition-all"
            style={{
              background: modoConexion ? '#6366F1' : t.pillBg,
              borderColor: modoConexion ? '#6366F1' : t.border,
              color: modoConexion ? '#fff' : t.pillText,
            }}
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <circle cx="3" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="13" cy="3" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="13" cy="13" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M5 8h3M8 8l3-3.5M8 8l3 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            {modoConexion ? (conexionOrigen ? 'Selecciona destino…' : 'Selecciona origen…') : 'Conectar nodos'}
          </button>
        )}

        <button
          onClick={() => setModalResumen(true)}
          className="flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-lg border transition-all"
          style={{ background: t.pillBg, borderColor: t.border, color: t.pillText }}
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
            <path d="M3 4h10M3 7h7M3 10h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          Resumen
        </button>

        {isMobile ? (
          <span className="text-xs" style={{ color: t.faint }}>Solo lectura</span>
        ) : (
          <span className="text-xs hidden lg:block" style={{ color: t.faint }}>
            Doble click para añadir · Rueda para zoom · Arrastra para mover
          </span>
        )}
      </div>

      {/* ── SVG Canvas ── */}
      <div className="flex-1 relative overflow-hidden">
        <svg
          ref={svgRef}
          className="w-full h-full select-none"
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          onMouseDown={onSvgMouseDown}
          onMouseMove={onSvgMouseMove}
          onMouseUp={onSvgMouseUp}
          onMouseLeave={onSvgMouseUp}
          onDoubleClick={isMobile ? undefined : onSvgDblClick}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{ cursor: isMobile ? 'default' : panRef.current ? 'grabbing' : modoConexion ? 'crosshair' : 'grab', background: t.bg, touchAction: 'none' }}
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="6" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Grid */}
          <pattern id="grid" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={t.grid} strokeWidth="1"/>
          </pattern>
          <rect x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} fill="url(#grid)" />

          {/* ── Conexiones ── */}
          {conexiones.map((c) => {
            const origen = nodos.find((n) => n.id === c.nodoOrigenId)
            const destino = nodos.find((n) => n.id === c.nodoDestinoId)
            if (!origen || !destino) return null
            const mid = midpoint(origen, destino)
            const grosor = 0.8 + (c.profundidad - 1) * 0.7
            const opacidad = 0.2 + (c.profundidad - 1) * 0.15
            return (
              <g key={c.id}>
                <line x1={origen.x} y1={origen.y} x2={destino.x} y2={destino.y}
                  stroke={`rgba(${t.edgeColor},${opacidad})`} strokeWidth={grosor} strokeLinecap="round"/>
                <line x1={origen.x} y1={origen.y} x2={destino.x} y2={destino.y}
                  stroke="transparent" strokeWidth={16} className="edge-hit"
                  style={{ cursor: 'pointer' }} onClick={(e) => onEdgeClick(e, c.id, c.profundidad)}/>
                <circle cx={mid.x} cy={mid.y} r={9} fill={t.panel} stroke={t.border} strokeWidth={1}/>
                <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central"
                  fontSize={9} fill={t.muted} style={{ pointerEvents: 'none', fontFamily: 'monospace' }}>
                  {c.profundidad}
                </text>
              </g>
            )
          })}

          {/* Línea temporal */}
          {lineaTmp && (
            <line x1={lineaTmp.from.x} y1={lineaTmp.from.y} x2={lineaTmp.to.x} y2={lineaTmp.to.y}
              stroke="#6366F1" strokeWidth={1.5} strokeDasharray="6 3" opacity={0.6}/>
          )}

          {/* ── Nodos ── */}
          {nodos.map((nodo) => {
            const r = nodo.esCentro ? R_CENTRO : R_NODO
            const isOrigen = conexionOrigen === nodo.id
            return (
              <g key={nodo.id} className="nodo" transform={`translate(${nodo.x},${nodo.y})`}
                style={{ cursor: modoConexion ? 'pointer' : nodo.esCentro ? 'default' : 'grab' }}
                onClick={(e) => !isMobile && onNodoClick(e, nodo.id)}
                onContextMenu={(e) => !isMobile && !nodo.esCentro && onNodoContextMenu(e, nodo.id)}
                onMouseDown={(e) => {
                  if (isMobile || e.button !== 0 || modoConexion || nodo.esCentro) return
                  e.stopPropagation()
                  const svgPos = screenToSvg(e.clientX, e.clientY)
                  dragRef.current = { nodoId: nodo.id, startSvg: svgPos, startPos: { x: nodo.x, y: nodo.y } }
                }}
              >
                {isOrigen && <circle r={r + 8} fill="none" stroke="#6366F1" strokeWidth={2} opacity={0.5} strokeDasharray="4 3"/>}
                {nodo.esCentro && <circle r={r + 16} fill={nodo.color} opacity={0.08} filter="url(#glow)"/>}
                <circle r={r} fill={nodo.esCentro ? nodo.color + '22' : t.nodeFill} stroke={nodo.color} strokeWidth={nodo.esCentro ? 2 : 1.5}/>
                {nodo.esCentro ? (
                  <text textAnchor="middle" dominantBaseline="central" fontSize={13}
                    fill={nodo.color} fontWeight="700" style={{ pointerEvents: 'none', letterSpacing: '0.04em' }}>
                    {nodo.nombre}
                  </text>
                ) : (
                  <text textAnchor="middle" y={r + 14} fontSize={11}
                    fill={t.muted} style={{ pointerEvents: 'none' }}>
                    {nodo.nombre}
                  </text>
                )}
                {!nodo.esCentro && <circle r={5} fill={nodo.color} opacity={0.85}/>}
              </g>
            )
          })}
        </svg>

        {/* ── Menú contextual ── */}
        {menuNodo && (
          <div className="fixed z-50 rounded-xl border shadow-2xl overflow-hidden min-w-[160px]"
            style={{ top: menuNodo.y, left: menuNodo.x, background: t.panel, borderColor: t.border }}
            onClick={(e) => e.stopPropagation()}>
            {renombrando?.nodoId === menuNodo.nodoId ? (
              <div className="p-3 space-y-2">
                <input autoFocus value={renombrando.nombre}
                  onChange={(e) => setRenombrando({ ...renombrando, nombre: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && guardarRenombre()}
                  className="w-full text-sm rounded-lg px-2.5 py-1.5 outline-none"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.color }}/>
                <button onClick={guardarRenombre} className="w-full text-xs py-1.5 rounded-lg text-white" style={{ background: '#6366F1' }}>
                  Guardar
                </button>
              </div>
            ) : (
              <>
                <button className="w-full text-left text-sm px-4 py-2.5 transition-colors flex items-center gap-2"
                  style={{ color: t.color }}
                  onClick={() => {
                    const n = nodos.find((x) => x.id === menuNodo.nodoId)
                    setRenombrando({ nodoId: menuNodo.nodoId, nombre: n?.nombre ?? '' })
                  }}>
                  <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5"><path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>
                  Renombrar
                </button>
                <div className="px-3 py-2 border-t" style={{ borderColor: t.border }}>
                  <p className="text-xs mb-1.5" style={{ color: t.faint }}>Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLORES.map((c) => (
                      <button key={c} className="w-5 h-5 rounded-full border-2 transition-all"
                        style={{ background: c, borderColor: nodos.find((n) => n.id === menuNodo.nodoId)?.color === c ? t.color : 'transparent' }}
                        onClick={async () => {
                          await fetch(`/api/mapa/nodos/${menuNodo.nodoId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ color: c }) })
                          setNodos((prev) => prev.map((n) => n.id === menuNodo.nodoId ? { ...n, color: c } : n))
                          setMenuNodo(null)
                        }}/>
                    ))}
                  </div>
                </div>
                <button className="w-full text-left text-sm px-4 py-2.5 transition-colors flex items-center gap-2 border-t"
                  style={{ color: '#F87171', borderColor: t.border }}
                  onClick={() => eliminarNodo(menuNodo.nodoId)}>
                  <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5"><path d="M2 3.5h10M5 3.5V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5v1M11 3.5l-.8 8H3.8L3 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  Eliminar nodo
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Modal nuevo nodo ── */}
      {modalNodo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl border shadow-2xl w-full max-w-sm overflow-hidden"
            style={{ background: t.panel, borderColor: t.border }}>
            <div className="px-5 pt-5 pb-4 border-b" style={{ borderColor: t.border }}>
              <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: t.faint }}>Nuevo nodo</p>
              <p className="text-base font-bold" style={{ color: t.color }}>Añadir característica</p>
            </div>
            <div className="p-5 space-y-4">
              <input autoFocus placeholder="Nombre del nodo…" value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && crearNodo()}
                className="w-full text-sm rounded-xl px-3.5 py-2.5 outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.color }}/>
              <div>
                <p className="text-xs mb-2" style={{ color: t.faint }}>Color</p>
                <div className="flex flex-wrap gap-2">
                  {COLORES.map((c) => (
                    <button key={c} className="w-7 h-7 rounded-full border-2 transition-all"
                      style={{ background: c, borderColor: nuevoColor === c ? t.color : 'transparent' }}
                      onClick={() => setNuevoColor(c)}/>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={crearNodo} disabled={!nuevoNombre.trim()}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-30 transition-opacity"
                  style={{ background: '#6366F1' }}>Crear</button>
                <button onClick={() => setModalNodo(null)}
                  className="px-5 py-2.5 rounded-xl text-sm transition-all"
                  style={{ color: t.muted, background: t.pillBg }}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal resumen de texto ── */}
      {modalResumen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl border shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]"
            style={{ background: t.panel, borderColor: t.border }}>
            <div className="px-5 pt-5 pb-4 border-b flex items-center justify-between shrink-0" style={{ borderColor: t.border }}>
              <div>
                <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: t.faint }}>Exportar</p>
                <p className="text-base font-bold" style={{ color: t.color }}>Resumen para IA</p>
              </div>
              <button onClick={() => setModalResumen(false)} className="text-lg" style={{ color: t.faint }}>✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono rounded-xl p-4"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.muted }}>
                {generarResumen()}
              </pre>
            </div>
            <div className="px-5 py-4 border-t shrink-0 flex gap-2" style={{ borderColor: t.border }}>
              <button onClick={copiarResumen}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                style={{ background: copiado ? '#10B981' : '#6366F1' }}>
                {copiado ? (
                  <><svg viewBox="0 0 14 14" fill="none" className="w-4 h-4"><path d="M2 7l3.5 3.5L12 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>Copiado</>
                ) : (
                  <><svg viewBox="0 0 14 14" fill="none" className="w-4 h-4"><rect x="1" y="3" width="9" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4 3V2a1 1 0 011-1h7a1 1 0 011 1v9a1 1 0 01-1 1h-1" stroke="currentColor" strokeWidth="1.2"/></svg>Copiar al portapapeles</>
                )}
              </button>
              <button onClick={() => setModalResumen(false)}
                className="px-5 py-2.5 rounded-xl text-sm"
                style={{ color: t.muted, background: t.pillBg }}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal editar conexión ── */}
      {modalConexion && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl border shadow-2xl w-full max-w-xs overflow-hidden"
            style={{ background: t.panel, borderColor: t.border }}>
            <div className="px-5 pt-5 pb-4 border-b" style={{ borderColor: t.border }}>
              <p className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: t.faint }}>Conexión</p>
              <p className="text-base font-bold" style={{ color: t.color }}>Nivel de profundidad</p>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs" style={{ color: t.muted }}>
                Define qué tan relevante o fuerte es esta conexión (1 = débil, 5 = muy fuerte).
              </p>
              <div className="flex gap-2 justify-center">
                {[1,2,3,4,5].map((n) => (
                  <button key={n} onClick={() => setModalConexion({ ...modalConexion, profundidad: n })}
                    className="w-11 h-11 rounded-xl text-sm font-bold border transition-all"
                    style={{
                      background: modalConexion.profundidad === n ? '#6366F1' : t.pillBg,
                      borderColor: modalConexion.profundidad === n ? '#6366F1' : t.border,
                      color: modalConexion.profundidad === n ? '#fff' : t.muted,
                    }}>{n}</button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-1">
                <div className="flex-1 rounded-full" style={{
                  height: 0.8 + (modalConexion.profundidad - 1) * 0.7,
                  background: `rgba(${t.edgeColor},${0.3 + (modalConexion.profundidad - 1) * 0.15})`
                }}/>
              </div>
              <div className="flex gap-2">
                <button onClick={guardarProfundidad}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white"
                  style={{ background: '#6366F1' }}>Guardar</button>
                <button onClick={() => eliminarConexion(modalConexion.conexionId)}
                  className="px-4 py-2.5 rounded-xl text-sm transition-all"
                  style={{ color: '#F87171', background: 'rgba(248,113,113,0.08)' }}>Eliminar</button>
                <button onClick={() => setModalConexion(null)}
                  className="px-4 py-2.5 rounded-xl text-sm transition-all"
                  style={{ color: t.muted, background: t.pillBg }}>✕</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
