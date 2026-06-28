import { NextResponse } from 'next/server'
import { togglePendiente } from '@/lib/airtable'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  await togglePendiente(id, body.completado)
  return NextResponse.json({ ok: true })
}
