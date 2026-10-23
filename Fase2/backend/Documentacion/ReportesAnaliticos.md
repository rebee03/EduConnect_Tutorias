# Reportes Analíticos del Administrador — EduConnect

**Integrante 4 (carné 202200331) · Sprint 2 · HU-020 / HU-021 / HU-022**
Rama: `feature/202200331-reportes-analiticos-admin`

Módulo de solo lectura para el panel del administrador. Provee las métricas
del dashboard y los reportes analíticos; las gráficas se renderizan en el
frontend (Recharts / Chart.js) a partir de estos JSON.

---

## 1. Estado

| Entregable | HU | Estado |
| :-- | :-- | :-- |
| Dashboard de métricas | HU-020 / RF-023 | ✅ implementado |
| Reporte 1 — tutores que más estudiantes atienden | HU-022 / RF-025 | ✅ implementado |
| Reporte 2 — materias con mayor demanda | HU-022 / RF-025 | ✅ implementado |
| Rendimiento por tutor (atendidas / canceladas) | HU-022 / RF-025 | ✅ implementado |
| Calificación promedio por tutor | HU-022 / RF-025 | ⛔ fuera de alcance — **Opción B** acordada con Int 6: se recorta de la Fase 1 (no hay columna ni flujo de calificación). Falta acta del PO. |
| Exportación PDF / Excel | HU-021 / RF-024 | ✅ implementado (`exceljs` + `pdfkit`) |

---

## 2. Arquitectura

```
src/
├── services/
│   └── reportes.service.js       Consultas de agregación. Cada fn -> { ok, data }, nunca lanza.
├── controllers/
│   └── reportes.controller.js    Valida ?desde=&hasta= y delega en el servicio.
├── routes/
│   └── reportes.routes.js        Montado en /api/admin/reportes con verifyToken + verifyAdmin.
└── utils/
    └── reportesExport.js         Genera los .xlsx / .pdf del listado de sesiones (stream sobre res).
```

Montaje: `index.js` → `app.use('/api/admin/reportes', reportesRoutes)`.

---

## 3. Endpoints

Todos requieren `Authorization: Bearer <token de administrador>` (login + 2FA).
Sin token → `401`. Con token de otro rol → `403`.

| Método | Ruta | HU | Descripción |
| :-- | :-- | :-- | :-- |
| `GET` | `/api/admin/reportes/dashboard` | HU-020 | Métricas generales |
| `GET` | `/api/admin/reportes/tutores-mas-atienden?desde=&hasta=` | HU-022 | Reporte 1 |
| `GET` | `/api/admin/reportes/materias-demanda?desde=&hasta=` | HU-022 | Reporte 2 |
| `GET` | `/api/admin/reportes/rendimiento-tutores?desde=&hasta=` | HU-022 | Atendidas / canceladas por tutor |
| `GET` | `/api/admin/reportes/export.xlsx?desde=&hasta=` | HU-021 | Descarga del listado de sesiones (Excel) |
| `GET` | `/api/admin/reportes/export.pdf?desde=&hasta=` | HU-021 | Descarga del listado de sesiones (PDF) |

### Parámetros de rango (opcionales)

`desde` y `hasta` en formato `YYYY-MM-DD`. Si se omiten, el reporte cubre todo
el histórico. Formato inválido o `desde > hasta` → `400`.

En los reportes de agregación el rango **no** excluye tutores/materias sin
sesiones en el tramo. En el **export** el rango sí recorta: solo entran las
sesiones cuya `fecha` cae dentro de `[desde, hasta]`.

### Respuestas

```jsonc
// GET /dashboard
{ "total_estudiantes": 3, "total_tutores_aprobados": 2, "sesiones_activas_mes": 1 }
// "sesiones_activas_mes" = sesiones en estado 'pendiente' cuya fecha cae en el mes en curso.

// GET /tutores-mas-atienden
{
  "rango": { "desde": null, "hasta": null },
  "reporte": [
    { "tutor_id": 2, "tutor": "Sofía Hernández", "sesiones_atendidas": 1, "estudiantes_distintos": 1 }
    // ... incluye tutores con 0 (LEFT JOIN); orden: estudiantes_distintos DESC
  ]
}

// GET /materias-demanda   (demanda = todas las sesiones solicitadas, cualquier estado)
{
  "rango": { "desde": null, "hasta": null },
  "reporte": [
    { "materia": "Programación", "total_sesiones": 2, "porcentaje": 66.7 },
    { "materia": "Matemática",   "total_sesiones": 1, "porcentaje": 33.3 }
    // porcentaje suma 100 sobre el total del rango
  ]
}

// GET /rendimiento-tutores
{
  "rango": { "desde": null, "hasta": null },
  "reporte": [
    {
      "tutor_id": 2, "tutor": "Sofía Hernández",
      "atendidas": 1, "canceladas": 1, "canceladas_por_tutor": 1,
      "porcentaje_cancelacion": 50
    }
  ]
}
```

### Export (`/export.xlsx`, `/export.pdf`)

Responden con el binario del archivo y `Content-Disposition: attachment`
(`sesiones_<desde>_a_<hasta>.<ext>` o `sesiones_historico.<ext>`). Columnas:
`# · Fecha · Hora · Materia · Estudiante · Tutor · Estado · Resumen`, ordenadas
por fecha y hora. El PDF pagina y trunca el resumen; el Excel lo deja completo.

Como la ruta exige `Authorization: Bearer`, el frontend debe descargarlo con
`fetch` + `blob()` (no sirve un `<a href>` directo). Si el archivo ya empezó a
transmitirse y falla la generación, el error solo queda en el log del servidor.

---

## 4. Notas de esquema (NO cambiar sin coordinar con Integrante 4)

- `sesiones.tutor_id` → **`tutores.id`** (no `usuarios.id`).
- `sesiones.estudiante_id` → **`usuarios.id`** (no existe tabla `estudiantes`).
- Estados usados: `atendida`, `cancelada_tutor`, `cancelada_estudiante`, `pendiente`.

---

## 5. Dependencias del equipo

| Necesito | De quién | Detalle |
| :-- | :-- | :-- |
| Seed data amplio (~30–50 sesiones) | **Int 6** | ✅ Resuelto: Int 6 autorizó a Int 4 a ampliar el seed. `seed.sql` tiene 8 estudiantes, 6 tutores y 35 sesiones, validado contra Postgres limpio. |
| Decisión "calificación promedio" (RF-025) | **PO + Int 6** | ✅ Opción B (recortar) acordada con Int 6. Falta que el PO lo deje en el acta del Planning. |
| Definición de "sesiones activas del mes" | **PO** | Asunción actual: `estado='pendiente'` con fecha en el mes en curso. |
| Renderizado de gráficas + `reportes.api.ts` | **Int 3** | El backend entrega el JSON; el frontend hace BarChart / PieChart. El export se baja con `fetch`+`blob`. |
| `pdfkit` + `exceljs` en el build de Docker | **Int 1** | Ya están en `package.json`. El `Dockerfile` hace `npm install`, así que el build los toma sin cambios. |

---

## 6. Prueba manual

```bash
docker compose up -d postgres
# backend con node index.js (DB_HOST=3.147.239.181 DB_PORT=5433 ...)
```

1. Login admin `admin@educonnect.edu` / `Admin1234!` → `tempToken`.
2. `POST /api/auth/login/2fa` (multipart: `usuario_id=7`, archivo `auth2-ayd1` = `uploads/auth_files/auth2-ayd1.txt`) → `token`.
3. `GET /api/admin/reportes/dashboard` con `Authorization: Bearer <token>`.
