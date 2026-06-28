import { NextResponse } from 'next/server'
import { createPendiente } from '@/lib/airtable'

export async function POST(req: Request) {
  const body = await req.json()
  const pendiente = await createPendiente({ texto: body.texto, responsable: body.responsable, reunionId: body.reunionId })
  return NextResponse.json(pendiente)
}
