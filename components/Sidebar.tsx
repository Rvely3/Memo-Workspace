'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

const navItems = [
  {
    href: '/', label: 'Dashboard',
    icon: <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/></svg>,
  },
  {
    href: '/reunion', label: 'Reunión',
    icon: <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M5 2v2M11 2v2M2 7h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>,
  },
  {
    href: '/notas', label: 'Notas',
    icon: <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><path d="M3 2h7l3 3v9H3V2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M10 2v3h3M5 7h6M5 10h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>,
  },
  {
    href: '/canvas', label: 'Canvas del Cliente',
    icon: <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><rect x="1" y="4" width="4" height="8" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="6" y="2" width="4" height="12" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="11" y="5" width="4" height="7" rx="1" stroke="currentColor" strokeWidth="1.3"/></svg>,
  },
  {
    href: '/mapa', label: 'Mapa Cliente',
    icon: <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/><circle cx="3" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="13" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="3" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="13" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4.2 4.8L6.3 6.5M9.7 6.5L11.8 4.8M4.2 11.2L6.3 9.5M9.7 9.5L11.8 11.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  },
]

export default function Sidebar({ nombre }: { nombre: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const content = (
    <aside className="w-56 bg-gray-900 text-white flex flex-col h-full">
      <div className="px-5 py-5 border-b border-gray-800 flex items-center justify-between">
        <span className="font-semibold text-xs tracking-widest uppercase text-gray-400">Flujo Interno</span>
        {/* Cerrar en mobile */}
        <button className="md:hidden text-gray-500 hover:text-white transition-colors" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className={active ? 'text-white' : 'text-gray-500'}>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">
          {nombre?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium truncate">{nombre}</p>
        </div>
        <button onClick={logout} title="Cerrar sesión"
          className="text-gray-500 hover:text-gray-300 transition-colors shrink-0">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4"><path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M11 11l3-3-3-3M14 8H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop: sidebar fija */}
      <div className="hidden md:flex h-full shrink-0">
        {content}
      </div>

      {/* Mobile: botón hamburguesa */}
      <button
        className="md:hidden fixed top-3 left-3 z-50 w-9 h-9 rounded-xl bg-gray-900 border border-gray-700 flex items-center justify-center text-gray-400 shadow-lg"
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
      >
        <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
          <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>

      {/* Mobile: overlay + drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative h-full">
            {content}
          </div>
        </div>
      )}
    </>
  )
}
