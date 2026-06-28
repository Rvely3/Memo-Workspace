import { NextResponse } from 'next/server'
import { getNodosCliente, createNodoCliente } from '@/lib/airtable'

export async function GET() {
  const nodos = await getNodosCliente()
  return NextResponse.json(nodos)
}

export async function POST(req: Request) {
  const body = await req.json()
  const nodo = await createNodoCliente({ nombre: body.nombre, x: body.x ?? 0, y: body.y ?? 0, color: body.color ?? '#94A3B8' })
  return NextResponse.json(nodo)
}
