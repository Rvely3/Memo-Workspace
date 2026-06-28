import { NextResponse } from 'next/server'
import { createNota } from '@/lib/airtable'

export async function POST(req: Request) {
  const body = await req.json()
  const nota = await createNota({ titulo: body.titulo, contenido: body.contenido, autor: body.autor })
  return NextResponse.json(nota)
}
