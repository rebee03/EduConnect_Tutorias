# Servicio de correo transaccional — EduConnect

**Integrante 4 (carné 202200331) · Sprint 1**
Rol: Integration & Reports Developer — Notificaciones Email.

Cubre los 3 puntos del plan de trabajo para el Sprint 1:

1. Integración del servicio de correo (Nodemailer / SMTP).
2. Envío automático de correo al **aprobar / rechazar** una cuenta.
3. Envío de correo al **dar de baja** un usuario.

---

## 1. Arquitectura

```
src/
├── config/
│   └── mailer.js                     Transporte SMTP (Nodemailer)
├── services/
│   ├── email.service.js              enviarCorreo() y verificarConexion() — tolerante a fallos
│   └── notificacionesCuenta.service.js  Correos de aprobación / rechazo / baja (HU-024)
├── utils/templates/
│   ├── base.template.js              Plantilla HTML base reutilizable
│   └── cuenta.templates.js           Cuerpos de los 3 correos de cuenta
├── middlewares/
│   └── role.middleware.js            verifyAdmin
├── controllers/
│   └── admin.controller.js           Cambia el estado de la cuenta y dispara el correo
└── routes/
    ├── admin.routes.js               /api/admin/*
    └── dev.routes.js                 /api/dev/email/* (solo si NODE_ENV != production)
```

**Regla de diseño (rúbrica):** el envío de correo **nunca interrumpe el flujo de negocio**.
`enviarCorreo()` captura toda excepción y devuelve `{ ok: false, error }` en lugar de lanzar.
El cambio de estado de la cuenta se hace ANTES del envío y se conserva aunque el correo falle;
la respuesta incluye `correo_enviado: true|false`.

---

## 2. Configuración (variables de entorno)

| Variable | Desarrollo (Mailhog) | Producción |
| :-- | :-- | :-- |
| `SMTP_HOST` | `mailhog` | host del proveedor |
| `SMTP_PORT` | `1025` | `587` / `465` |
| `SMTP_SECURE` | `false` | `true` si usa TLS directo (465) |
| `SMTP_USER` | *(vacío)* | usuario / API key |
| `SMTP_PASS` | *(vacío)* | contraseña / secret |
| `MAIL_FROM` | `EduConnect <no-reply@educonnect.edu>` | remitente verificado |

En `docker-compose.yml` el servicio `backend` ya trae los valores de Mailhog.
Para SMTP real, sobreescribir con un archivo `.env` (ver `.env.example`).

### Mailhog

`docker-compose.yml` incluye el servicio `mailhog`:

- SMTP: `localhost:1025`
- Interfaz web (bandeja de entrada): <http://localhost:8025>

---

## 3. Prueba end-to-end

```bash
docker compose up -d
```

1. **Salud del transporte SMTP**

   ```
   GET http://localhost:4000/api/dev/email/health
   → 200 { "ok": true }
   ```

2. **Envío de prueba**

   ```
   POST http://localhost:4000/api/dev/email/test
   Content-Type: application/json

   { "para": "prueba@educonnect.edu" }
   ```

   Revisar el correo en <http://localhost:8025>.

---

## 4. Endpoints de gestión de cuentas (Admin)

Todos requieren `Authorization: Bearer <token de administrador>` (login + 2FA).
Alcance de Sprint 1: cambio de estado + correo. La UI del Módulo Administrador
es de otra tarjeta del backlog.

| Método | Ruta | Estado requerido → resultante | Correo |
| :-- | :-- | :-- | :-- |
| `GET` | `/api/admin/usuarios?estado=pendiente` | — (listado) | — |
| `PATCH` | `/api/admin/usuarios/:id/aprobar` | `pendiente` → `aprobado` | Bienvenida |
| `PATCH` | `/api/admin/usuarios/:id/rechazar` | `pendiente` → `rechazado` | Rechazo con motivo |
| `PATCH` | `/api/admin/usuarios/:id/baja` | `aprobado` → `inactivo` | Desactivación |

### Cuerpos

```jsonc
// PATCH /api/admin/usuarios/:id/rechazar
{ "motivo": "Los datos del carné no coinciden con la identificación." }

// PATCH /api/admin/usuarios/:id/baja
{ "motivo": "Incumplimiento del reglamento." }   // opcional
```

### Respuesta (ejemplo aprobar)

```json
{
  "message": "Cuenta aprobada. El usuario ya puede iniciar sesión.",
  "usuario": { "id": 3, "nombre": "Karla", "estado_aprobacion": "aprobado", "...": "..." },
  "correo_enviado": true
}
```

### Datos de prueba (seed.sql)

- `karla.lopez@estudiante.edu` — estudiante `pendiente` (probar aprobar / rechazar)
- `diego.morales@tutor.edu` — tutor `pendiente`
- `ana.martinez@estudiante.edu` — estudiante `aprobado` (probar baja)
- Admin: `admin@educonnect.edu` / `Admin1234!` / 2FA `Segundo2024!` (archivo `auth2-ayd1.txt`)

---

## 5. Dependencia con el resto del equipo

El listado/vistas completas del Módulo Administrador y la HU-023 formal corresponden
al Integrante 1 (Sprint 2). Contrato acordado: el Integrante 1 construye la UI sobre
estos endpoints y **reutiliza** `notificacionesCuenta.service` en lugar de reimplementar
el envío de correos.
