import { NextResponse } from 'next/server'
import { updateNota, deleteNota } from '@/lib/airtable'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  await updateNota(id, { titulo: body.titulo, contenido: body.contenido })
  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await deleteNota(id)
  return NextResponse.json({ ok: true })
}
