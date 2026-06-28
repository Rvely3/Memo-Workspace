import { NextResponse } from 'next/server'
import { getConexionesCliente, createConexionCliente } from '@/lib/airtable'

export async function GET() {
  const conexiones = await getConexionesCliente()
  return NextResponse.json(conexiones)
}

export async function POST(req: Request) {
  const body = await req.json()
  const conexion = await createConexionCliente({ nodoOrigenId: body.nodoOrigenId, nodoDestinoId: body.nodoDestinoId, profundidad: body.profundidad ?? 1 })
  return NextResponse.json(conexion)
}
