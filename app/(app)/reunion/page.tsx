import { getReuniones, getPendientesByReunion } from '@/lib/airtable'
import { getSession } from '@/lib/session'
import ReunionClient from './ReunionClient'

export const dynamic = 'force-dynamic'

export default async function ReunionPage() {
  const [reuniones, session] = await Promise.all([getReuniones(), getSession()])
  const reunionActiva = reuniones[0] ?? null
  const pendientes = reunionActiva ? await getPendientesByReunion(reunionActiva.id) : []

  return (
    <ReunionClient
      reuniones={reuniones}
      reunionActiva={reunionActiva}
      pendientesIniciales={pendientes}
      nombreUsuario={session?.nombre ?? ''}
    />
  )
}
