import { NextResponse } from 'next/server'
import { updateNodoCliente, deleteNodoCliente } from '@/lib/airtable'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  await updateNodoCliente(id, body)
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await deleteNodoCliente(id)
  return NextResponse.json({ ok: true })
}
