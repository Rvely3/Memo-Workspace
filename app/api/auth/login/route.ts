import { NextResponse } from 'next/server'
import { getUserByPin } from '@/lib/airtable'
import { encodeSession, sessionCookieOptions } from '@/lib/session'

export async function POST(req: Request) {
  const { pin } = await req.json()

  if (!pin || typeof pin !== 'string') {
    return NextResponse.json({ error: 'PIN requerido' }, { status: 400 })
  }

  const user = await getUserByPin(pin.trim())

  if (!user) {
    return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 })
  }

  const token = encodeSession({ id: user.id, nombre: user.nombre })
  const res = NextResponse.json({ ok: true, nombre: user.nombre })
  res.cookies.set(sessionCookieOptions(token))
  return res
}
