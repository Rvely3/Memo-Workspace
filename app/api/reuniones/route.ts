import { NextResponse } from 'next/server'
import { createReunion } from '@/lib/airtable'

export async function POST(req: Request) {
  const body = await req.json()
  const reunion = await createReunion({ titulo: body.titulo, fecha: body.fecha })
  return NextResponse.json(reunion)
}
