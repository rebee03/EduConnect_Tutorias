# Notificación de solicitud de registro recibida — EduConnect

**Integrante 4 (carné 202200331) · Sprint 2 · HU-001**
Rama: `feature/202200331-correo-solicitud-pendiente`

Cuando un **estudiante** o un **tutor** completa su registro, el sistema le envía
automáticamente un correo de acuse indicando que su solicitud quedó en estado
**pendiente de aprobación** y que un administrador la revisará.

Complementa las notificaciones de decisión del administrador (HU-024:
aprobación / rechazo / baja), que ya existían en el mismo servicio.

---

## 1. Arquitectura

```
src/
├── services/
│   ├── email.service.js                  enviarCorreo() — tolerante a fallos (ya existía)
│   └── notificacionesCuenta.service.js    EDIT — enviarCorreoSolicitudRecibida()
├── utils/templates/
│   ├── base.template.js                  Plantilla HTML base (ya existía)
│   └── cuenta.templates.js               EDIT — correoSolicitudRecibida()
└── controllers/
    └── auth.controller.js                EDIT — dispara el correo tras el INSERT
                                          en registerEstudiante y registerTutor
```

**Regla de diseño (rúbrica):** el correo **nunca interrumpe el flujo**. La cuenta
se crea con estado `pendiente` ANTES del envío; si el correo falla, el registro se
conserva y la respuesta trae `correo_enviado: false`. Todas las funciones de
`email.service` / `notificacionesCuenta.service` capturan la excepción y devuelven
`{ ok }` en lugar de lanzar.

---

## 2. Contrato de los endpoints

Reutiliza los endpoints de registro existentes (módulo de Auth, Int 202203038):

```
POST /api/auth/register/estudiante     (multipart/form-data, foto opcional)
POST /api/auth/register/tutor          (multipart/form-data, foto obligatoria)
```

No cambia el request. La respuesta suma un campo:

### Respuesta — registro de estudiante

```json
{
  "message": "Registro de estudiante exitoso. Tu cuenta está en espera de aprobación por el administrador.",
  "user": {
    "id": 12,
    "nombre": "Ana",
    "apellido": "Martínez",
    "correo": "ana.martinez@estudiante.edu",
    "rol": "estudiante",
    "estado_aprobacion": "pendiente"
  },
  "correo_enviado": true
}
```

### Respuesta — registro de tutor

```json
{
  "message": "Registro de tutor exitoso. Tu cuenta se encuentra en estado pendiente de aprobación.",
  "usuario_id": 13,
  "correo_enviado": true
}
```

`correo_enviado` refleja el resultado del envío SMTP; `false` no revierte el registro.

---

## 3. Contenido del correo

- **Asunto:** `EduConnect — Recibimos tu solicitud de registro`
- **Cuerpo:** saludo con nombre y apellido, rol solicitado, fecha de la solicitud,
  estado `pendiente de aprobación` y aviso de que no podrá iniciar sesión hasta
  que un administrador apruebe o rechace la cuenta.

---

## 4. Puntos de coordinación con el equipo

| Integrante | Qué necesita saber | Bloquea |
| :-- | :-- | :-- |
| **Int 202203038** (Auth / Registro) | `auth.controller.js` ahora importa `notificacionesCuenta.service` y llama a `enviarCorreoSolicitudRecibida()` tras cada INSERT de registro. El INSERT de tutor cambió su `RETURNING` a `id, nombre, apellido, correo, rol`. | No — el registro funciona igual aunque el correo falle. |
| **Int 5** (UI Registro) | Puede mostrar al usuario un aviso "te enviamos un correo de confirmación" usando `correo_enviado`. | No. |

---

## 5. Prueba end-to-end (Mailhog)

```bash
docker compose up -d
```

1. Registrar un estudiante:

   ```
   POST http://3.147.239.181:4000/api/auth/register/estudiante
   Content-Type: multipart/form-data

   nombre=Ana  apellido=Prueba  carnet_id=202099999
   correo=ana.prueba@estudiante.edu  contrasena=Passw0rd
   telefono=55551234
   ```

2. Revisar la bandeja en <http://3.147.239.181:8025> — debe llegar el correo a
   `ana.prueba@estudiante.edu` con el asunto de acuse y el estado `pendiente`.
3. Repetir con `POST /api/auth/register/tutor` (foto obligatoria) → mismo correo.
4. Apagar Mailhog (`docker compose stop mailhog`) y registrar otro usuario → el
   registro debe responder `201` con `correo_enviado: false`.
