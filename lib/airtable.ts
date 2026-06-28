import Airtable from 'airtable'

const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(
  process.env.AIRTABLE_BASE_ID!
)

// ─── Usuarios ─────────────────────────────────────────────────────────────────

export type Usuario = {
  id: string
  nombre: string
  pin: string
}

export async function getUserByPin(pin: string): Promise<Usuario | null> {
  const records = await base('Usuarios').select({
    filterByFormula: `{Pin} = '${pin}'`,
    maxRecords: 1,
  }).all()
  if (records.length === 0) return null
  return {
    id: records[0].id,
    nombre: records[0].get('Nombre') as string,
    pin: records[0].get('Pin') as string,
  }
}

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type Pendiente = {
  id: string
  texto: string
  responsable: string
  completado: boolean
  reunionId: string
}

export type Reunion = {
  id: string
  fecha: string
  titulo: string
  pendientes?: Pendiente[]
}

export type Nota = {
  id: string
  titulo: string
  contenido: string
  autor: string
  fecha: string
}

export type Pieza = {
  id: string
  nombre: string
  etapaActual: string
  activa: boolean
}

export type MovimientoHistorial = {
  id: string
  usuario: string
  piezaId: string
  piezaNombre: string
  deEtapa: string
  aEtapa: string
  comentario: string
  fecha: string
  tipo: 'movida' | 'añadida' | 'retirada'
}

// ─── Reuniones ────────────────────────────────────────────────────────────────

export async function getReuniones(): Promise<Reunion[]> {
  const records = await base('Reuniones').select({
    sort: [{ field: 'Fecha', direction: 'desc' }],
    maxRecords: 20,
  }).all()

  return records.map((r) => ({
    id: r.id,
    fecha: r.get('Fecha') as string,
    titulo: r.get('Titulo') as string,
  }))
}

export async function createReunion(data: { titulo: string; fecha: string }): Promise<Reunion> {
  const record = await base('Reuniones').create({ Titulo: data.titulo, Fecha: data.fecha })
  return { id: record.id, titulo: data.titulo, fecha: data.fecha }
}

// ─── Pendientes ───────────────────────────────────────────────────────────────

export async function getPendientesByReunion(reunionId: string): Promise<Pendiente[]> {
  const records = await base('Pendientes').select({
    filterByFormula: `{ReunionId} = '${reunionId}'`,
  }).all()

  return records.map((r) => ({
    id: r.id,
    texto: r.get('Texto') as string,
    responsable: r.get('Responsable') as string,
    completado: r.get('Completado') as boolean ?? false,
    reunionId,
  }))
}

export async function createPendiente(data: {
  texto: string
  responsable: string
  reunionId: string
}): Promise<Pendiente> {
  const record = await base('Pendientes').create({
    Texto: data.texto,
    Responsable: data.responsable,
    ReunionId: data.reunionId,
    Completado: false,
  })
  return { id: record.id, completado: false, ...data }
}

export async function togglePendiente(id: string, completado: boolean): Promise<void> {
  await base('Pendientes').update(id, { Completado: completado })
}

// ─── Notas ────────────────────────────────────────────────────────────────────

export async function getNotas(): Promise<Nota[]> {
  const records = await base('Notas').select({
    sort: [{ field: 'Fecha', direction: 'desc' }],
    maxRecords: 50,
  }).all()

  return records.map((r) => ({
    id: r.id,
    titulo: r.get('Titulo') as string,
    contenido: r.get('Contenido') as string,
    autor: r.get('Autor') as string,
    fecha: r.get('Fecha') as string,
  }))
}

export async function createNota(data: { titulo: string; contenido: string; autor: string }): Promise<Nota> {
  const fecha = new Date().toISOString().split('T')[0]
  const record = await base('Notas').create({ ...data, Fecha: fecha, Titulo: data.titulo, Contenido: data.contenido, Autor: data.autor })
  return { id: record.id, fecha, ...data }
}

export async function updateNota(id: string, data: { titulo: string; contenido: string }): Promise<void> {
  await base('Notas').update(id, { Titulo: data.titulo, Contenido: data.contenido })
}

export async function deleteNota(id: string): Promise<void> {
  await base('Notas').destroy(id)
}

// ─── Canvas: Piezas ───────────────────────────────────────────────────────────

export async function getPiezas(): Promise<Pieza[]> {
  const records = await base('Piezas').select().all()
  return records.map((r) => ({
    id: r.id,
    nombre: r.get('Nombre') as string,
    etapaActual: r.get('EtapaActual') as string,
    activa: r.get('Activa') as boolean ?? true,
  }))
}

export async function updatePiezaEtapa(id: string, etapa: string): Promise<void> {
  await base('Piezas').update(id, { EtapaActual: etapa })
}

export async function updatePieza(id: string, data: { nombre?: string; activa?: boolean }): Promise<void> {
  const fields: Record<string, string | boolean> = {}
  if (data.nombre !== undefined) fields['Nombre'] = data.nombre
  if (data.activa !== undefined) fields['Activa'] = data.activa
  await base('Piezas').update(id, fields)
}

export async function createPieza(nombre: string, etapaActual: string): Promise<Pieza> {
  const record = await base('Piezas').create({ Nombre: nombre, EtapaActual: etapaActual, Activa: true })
  return { id: record.id, nombre, etapaActual, activa: true }
}

// ─── Canvas: Historial ────────────────────────────────────────────────────────

export async function getHistorial(limit = 50): Promise<MovimientoHistorial[]> {
  const records = await base('Historial').select({
    sort: [{ field: 'Fecha', direction: 'desc' }],
    maxRecords: limit,
  }).all()

  return records.map((r) => ({
    id: r.id,
    usuario: r.get('Usuario') as string,
    piezaId: r.get('PiezaId') as string,
    piezaNombre: r.get('PiezaNombre') as string,
    deEtapa: r.get('DeEtapa') as string,
    aEtapa: r.get('AEtapa') as string,
    comentario: r.get('Comentario') as string,
    fecha: r.get('Fecha') as string,
    tipo: r.get('Tipo') as MovimientoHistorial['tipo'],
  }))
}

// ─── Canvas: Comentarios por etapa ───────────────────────────────────────────

export type ComentarioEtapa = {
  id: string
  etapaId: string
  texto: string
  autor: string
  fecha: string
}

export async function getComentariosByEtapa(etapaId: string): Promise<ComentarioEtapa[]> {
  const records = await base('ComentariosEtapa').select({
    filterByFormula: `{EtapaId} = '${etapaId}'`,
    sort: [{ field: 'Fecha', direction: 'desc' }],
  }).all()
  return records.map((r) => ({
    id: r.id,
    etapaId: r.get('EtapaId') as string,
    texto: r.get('Texto') as string,
    autor: r.get('Autor') as string,
    fecha: r.get('Fecha') as string,
  }))
}

export async function createComentarioEtapa(data: { etapaId: string; texto: string; autor: string }): Promise<ComentarioEtapa> {
  const fecha = new Date().toISOString()
  const record = await base('ComentariosEtapa').create({
    EtapaId: data.etapaId,
    Texto: data.texto,
    Autor: data.autor,
    Fecha: fecha,
  })
  return { id: record.id, fecha, ...data }
}

export async function registrarMovimiento(data: Omit<MovimientoHistorial, 'id'>): Promise<void> {
  await base('Historial').create({
    Usuario: data.usuario,
    PiezaId: data.piezaId,
    PiezaNombre: data.piezaNombre,
    DeEtapa: data.deEtapa,
    AEtapa: data.aEtapa,
    Comentario: data.comentario,
    Fecha: new Date().toISOString(),
    Tipo: data.tipo,
  })
}

// ─── Mapa de Cliente ──────────────────────────────────────────────────────────

export type NodoCliente = {
  id: string
  nombre: string
  x: number
  y: number
  color: string
  esCentro: boolean
}

export type ConexionCliente = {
  id: string
  nodoOrigenId: string
  nodoDestinoId: string
  profundidad: number
}

export async function getNodosCliente(): Promise<NodoCliente[]> {
  const records = await base('NodosCliente').select().all()
  return records.map((r) => ({
    id: r.id,
    nombre: r.get('Nombre') as string,
    x: (r.get('X') as number) ?? 0,
    y: (r.get('Y') as number) ?? 0,
    color: (r.get('Color') as string) ?? '#6366F1',
    esCentro: (r.get('EsCentro') as boolean) ?? false,
  }))
}

export async function createNodoCliente(data: { nombre: string; x: number; y: number; color: string }): Promise<NodoCliente> {
  const record = await base('NodosCliente').create({
    Nombre: data.nombre, X: data.x, Y: data.y, Color: data.color, EsCentro: false,
  })
  return { id: record.id, esCentro: false, ...data }
}

export async function updateNodoCliente(id: string, data: { x?: number; y?: number; nombre?: string; color?: string }): Promise<void> {
  const fields: Record<string, string | number> = {}
  if (data.x !== undefined) fields['X'] = data.x
  if (data.y !== undefined) fields['Y'] = data.y
  if (data.nombre !== undefined) fields['Nombre'] = data.nombre
  if (data.color !== undefined) fields['Color'] = data.color
  await base('NodosCliente').update(id, fields)
}

export async function deleteNodoCliente(id: string): Promise<void> {
  await base('NodosCliente').destroy(id)
}

export async function getConexionesCliente(): Promise<ConexionCliente[]> {
  const records = await base('ConexionesCliente').select().all()
  return records.map((r) => ({
    id: r.id,
    nodoOrigenId: r.get('NodoOrigenId') as string,
    nodoDestinoId: r.get('NodoDestinoId') as string,
    profundidad: (r.get('Profundidad') as number) ?? 1,
  }))
}

export async function createConexionCliente(data: { nodoOrigenId: string; nodoDestinoId: string; profundidad: number }): Promise<ConexionCliente> {
  const record = await base('ConexionesCliente').create({
    NodoOrigenId: data.nodoOrigenId, NodoDestinoId: data.nodoDestinoId, Profundidad: data.profundidad,
  })
  return { id: record.id, ...data }
}

export async function updateConexionCliente(id: string, profundidad: number): Promise<void> {
  await base('ConexionesCliente').update(id, { Profundidad: profundidad })
}

export async function deleteConexionCliente(id: string): Promise<void> {
  await base('ConexionesCliente').destroy(id)
}
