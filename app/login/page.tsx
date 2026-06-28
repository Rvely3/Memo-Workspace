'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [pin, setPin] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const router = useRouter()

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  function handleChange(i: number, val: string) {
    if (!/^\d*$/.test(val)) return
    const next = [...pin]
    next[i] = val.slice(-1)
    setPin(next)
    setError('')
    if (val && i < 5) inputs.current[i + 1]?.focus()
    if (next.every((d) => d !== '') && i === 5) {
      submit(next.join(''))
    }
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !pin[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  async function submit(fullPin: string) {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: fullPin }),
      })
      if (res.ok) {
        router.push('/')
        router.refresh()
      } else {
        setError('PIN incorrecto. Intenta de nuevo.')
        setPin(['', '', '', '', '', ''])
        inputs.current[0]?.focus()
      }
    } catch {
      setError('Error de conexión.')
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 flex flex-col items-center gap-8 w-full max-w-sm">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-gray-500 mb-2">Flujo Interno</p>
          <h1 className="text-white text-2xl font-bold">Ingresa tu PIN</h1>
        </div>

        <div className="flex gap-3">
          {pin.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el }}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              disabled={loading}
              className="w-11 h-14 text-center text-xl font-bold bg-gray-800 text-white border-2 border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-40"
            />
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-sm text-center">{error}</p>
        )}

        {loading && (
          <p className="text-gray-400 text-sm">Verificando...</p>
        )}
      </div>
    </main>
  )
}
