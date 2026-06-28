import { getNotas } from '@/lib/airtable'
import { getSession } from '@/lib/session'
import NotasClient from './NotasClient'

export const dynamic = 'force-dynamic'

export default async function NotasPage() {
  const [notas, session] = await Promise.all([getNotas(), getSession()])
  return <NotasClient notasIniciales={notas} nombreUsuario={session?.nombre ?? ''} />
}
