// Este módulo solo puede usarse en Node.js runtime (Server Components, API routes).
// NO importar desde middleware/proxy.
import { cookies } from 'next/headers'
import { createHmac } from 'node:crypto'

const SECRET = process.env.SESSION_SECRET ?? 'flujo-interno-secret-cambiar'
const COOKIE = 'fi_session'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 días

export type SessionUser = {
  id: string
  nombre: string
}

function sign(payload: string): string {
  return createHmac('sha256', SECRET).update(payload).digest('hex')
}

export function encodeSession(user: SessionUser): string {
  const payload = JSON.stringify(user)
  const b64 = Buffer.from(payload).toString('base64')
  const sig = sign(b64)
  return `${b64}.${sig}`
}

export function decodeSession(token: string): SessionUser | null {
  try {
    const [b64, sig] = token.split('.')
    if (sign(b64) !== sig) return null
    return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'))
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (!token) return null
  return decodeSession(token)
}

export function sessionCookieOptions(token: string) {
  return {
    name: COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: MAX_AGE,
  }
}

export function clearCookieOptions() {
  return {
    name: COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 0,
  }
}
