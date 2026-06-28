import { NextResponse } from 'next/server'
import { updatePieza, registrarMovimiento } from '@/lib/airtable'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()

  await updatePieza(id, { nombre: body.nombre, activa: body.activa })

  // Si se retira, registrar en historial
  if (body.activa === false && body.usuario && body.piezaNombre && body.etapaActual) {
    await registrarMovimiento({
      usuario: body.usuario,
      piezaId: id,
      piezaNombre: body.piezaNombre,
      deEtapa: body.etapaActual,
      aEtapa: body.etapaActual,
      comentario: body.comentario ?? '',
      fecha: new Date().toISOString(),
      tipo: 'retirada',
    })
  }

  return NextResponse.json({ ok: true })
}
