# Setup — Flujo Interno

## 1. Variables de entorno

En `.env.local`, genera un `SESSION_SECRET` aleatorio y seguro. Puedes usar:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 2. Airtable (base de datos)

Crea una base nueva en Airtable con estas 4 tablas exactas:

### Tabla: `Usuarios`
| Campo  | Tipo        | Notas                     |
|--------|-------------|---------------------------|
| Nombre | Single line | Nombre del usuario        |
| Pin    | Single line | PIN de 6 dígitos          |

Agrega un registro por persona (máx 3). El PIN puede ser cualquier número de 6 dígitos.

---

### Tabla: `Reuniones`
| Campo       | Tipo         |
|-------------|--------------|
| Titulo      | Single line  |
| Fecha       | Date         |

### Tabla: `Pendientes`
| Campo       | Tipo         |
|-------------|--------------|
| Texto       | Single line  |
| Responsable | Single line  |
| ReunionId   | Single line  |
| Completado  | Checkbox     |

### Tabla: `Notas`
| Campo      | Tipo          |
|------------|---------------|
| Titulo     | Single line   |
| Contenido  | Long text     |
| Autor      | Single line   |
| Fecha      | Date          |

### Tabla: `Piezas`
| Campo        | Tipo         |
|--------------|--------------|
| Nombre       | Single line  |
| EtapaActual  | Single line  |
| Activa       | Checkbox     |

### Tabla: `Historial`
| Campo       | Tipo          |
|-------------|---------------|
| Usuario     | Single line   |
| PiezaId     | Single line   |
| PiezaNombre | Single line   |
| DeEtapa     | Single line   |
| AEtapa      | Single line   |
| Comentario  | Long text     |
| Fecha       | Date          |
| Tipo        | Single line   |

### Poblar tabla `Piezas` con los registros iniciales:

Agrega estos 7 registros manualmente (o vía import):

| Nombre        | EtapaActual   | Activa |
|---------------|---------------|--------|
| Curiosidad    | estado-inicial | ✓     |
| Urgencia      | estado-inicial | ✓     |
| Escasez       | estado-inicial | ✓     |
| Comparación   | estado-inicial | ✓     |
| Prueba social | estado-inicial | ✓     |
| Autoridad     | estado-inicial | ✓     |
| Familiaridad  | estado-inicial | ✓     |

### Obtener credenciales de Airtable:

- **Token**: https://airtable.com/create/tokens → "Create token" con scope `data.records:read`, `data.records:write` y acceso a tu base
- **Base ID**: abre tu base → Help → API docs → el ID empieza con `app...`

Pega ambos en `.env.local`.

## 3. Correr el proyecto

```bash
cd flujo-interno
npm run dev
```

Abre http://localhost:3000 — Clerk te pedirá iniciar sesión.

## IDs de etapas del canvas

Usa estos valores exactos en el campo `EtapaActual` de Airtable:

| Etapa            | ID             |
|------------------|----------------|
| Estado Inicial   | estado-inicial |
| Activación       | activacion     |
| Exploración      | exploracion    |
| Convicción       | conviccion     |
| Decisión         | decision       |
| Confirmación     | confirmacion   |
| Transformación   | transformacion |

## Deploy (opcional — Vercel)

```bash
npx vercel
```

Agrega las variables de `.env.local` en el dashboard de Vercel bajo "Environment Variables".
