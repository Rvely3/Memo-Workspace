import { NextResponse } from 'next/server'
import { updateConexionCliente, deleteConexionCliente } from '@/lib/airtable'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { profundidad } = await req.json()
  await updateConexionCliente(id, profundidad)
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await deleteConexionCliente(id)
  return NextResponse.json({ ok: true })
}
