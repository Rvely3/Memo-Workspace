import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar nombre={session.nombre} />
      {/* En mobile el sidebar es overlay, el main ocupa toda la pantalla */}
      <main className="flex-1 overflow-hidden flex flex-col pt-0 md:pt-0">
        {/* Espacio para el botón hamburguesa en mobile */}
        <div className="md:hidden h-14 shrink-0" />
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {children}
        </div>
      </main>
    </div>
  )
}
