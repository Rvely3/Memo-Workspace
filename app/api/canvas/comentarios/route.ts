import { NextResponse } from 'next/server'
import { getComentariosByEtapa, createComentarioEtapa } from '@/lib/airtable'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const etapaId = searchParams.get('etapaId')
  if (!etapaId) return NextResponse.json({ error: 'etapaId requerido' }, { status: 400 })
  const comentarios = await getComentariosByEtapa(etapaId)
  return NextResponse.json(comentarios)
}

export async function POST(req: Request) {
  const body = await req.json()
  const comentario = await createComentarioEtapa({ etapaId: body.etapaId, texto: body.texto, autor: body.autor })
  return NextResponse.json(comentario)
}
