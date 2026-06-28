import { getPiezas, getHistorial } from '@/lib/airtable'
import { getSession } from '@/lib/session'
import CanvasClient from './CanvasClient'

export const dynamic = 'force-dynamic'

export default async function CanvasPage() {
  const [piezas, historial, session] = await Promise.all([getPiezas(), getHistorial(30), getSession()])
  return <CanvasClient piezasIniciales={piezas} historialInicial={historial} nombreUsuario={session?.nombre ?? ''} />
}
