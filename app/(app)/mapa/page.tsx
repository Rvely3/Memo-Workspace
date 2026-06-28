import { getNodosCliente, getConexionesCliente } from '@/lib/airtable'
import MapaClient from './MapaClient'

export const dynamic = 'force-dynamic'

export default async function MapaPage() {
  const [nodos, conexiones] = await Promise.all([getNodosCliente(), getConexionesCliente()])
  return <MapaClient nodosIniciales={nodos} conexionesIniciales={conexiones} />
}
