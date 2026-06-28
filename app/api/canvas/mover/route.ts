import { NextResponse } from 'next/server'
import { updatePiezaEtapa, registrarMovimiento } from '@/lib/airtable'

export async function POST(req: Request) {
  const body = await req.json()

  await Promise.all([
    updatePiezaEtapa(body.piezaId, body.aEtapa),
    registrarMovimiento({
      usuario: body.usuario,
      piezaId: body.piezaId,
      piezaNombre: body.piezaNombre,
      deEtapa: body.deEtapa,
      aEtapa: body.aEtapa,
      comentario: body.comentario,
      fecha: new Date().toISOString(),
      tipo: body.tipo,
    }),
  ])

  return NextResponse.json({ ok: true })
}
