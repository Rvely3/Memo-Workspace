import { NextResponse } from 'next/server'
import { createPieza } from '@/lib/airtable'

export async function POST(req: Request) {
  const { nombre, etapaActual } = await req.json()
  const pieza = await createPieza(nombre, etapaActual ?? '')
  return NextResponse.json(pieza)
}
