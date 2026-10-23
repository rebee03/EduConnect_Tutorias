# Notificación de cancelación de sesión por el tutor — EduConnect

**Integrante 4 (carné 202200331) · Sprint 2 · HU-016 / RF-019**
Rama: `feature/202200331-correo-cancelacion-sesion`

Cuando un **tutor** cancela una sesión, el estudiante recibe automáticamente un
correo con la fecha, hora, materia, nombre del tutor, el motivo y un mensaje de
disculpa.

---

## 1. Arquitectura

```
src/
├── services/
│   ├── email.service.js                 enviarCorreo() — tolerante a fallos (ya existía)
│   └── notificacionesSesion.service.js   NUEVO — enviarCorreoCancelacionTutor()
├── utils/templates/
│   ├── base.template.js                 Plantilla HTML base (ya existía)
│   └── sesion.templates.js              NUEVO — cuerpo del correo de cancelación
└── controllers/
    └── student.controller.js            EDIT — dispara el correo tras cancelar (tutor)
```

**Regla de diseño (rúbrica):** el correo **nunca interrumpe el flujo**. La sesión se
marca `cancelada_tutor` ANTES del envío; si el correo falla, la cancelación se
conserva y la respuesta trae `correo_enviado: false`. El bloque de notificación en
el controlador va en su propio `try/catch`, así que ni un error de BD ni un fallo
de SMTP tumban la respuesta.

**Endurecimiento de `config/mailer.js`:** se añadieron `connectionTimeout`,
`greetingTimeout` y `socketTimeout` al transporte. Sin ellos, un SMTP que acepta
la conexión pero no responde deja colgada la petición HTTP indefinidamente
(afecta también a los correos de cuenta del Admin). Con los timeouts, el envío
falla rápido y el flujo continúa.

---

## 2. Contrato del endpoint

Reutiliza el endpoint de cancelación existente (Integrante 2):

```
DELETE /api/student/sesiones/:sesion_id
Authorization: Bearer <token>
Content-Type: application/json

{ "quien_cancela": "tutor", "motivo": "Tengo una emergencia médica." }
```

| Campo | Obligatorio | Nota |
| :-- | :-- | :-- |
| `quien_cancela` | sí | `"estudiante"` \| `"tutor"`. El correo solo se dispara con `"tutor"`. |
| `motivo` | **no** | Solo se usa cuando `quien_cancela = "tutor"`. Si no viene, el correo usa el texto *"El tutor no especificó un motivo."* |

### Respuesta (cancelación por tutor)

```json
{
  "message": "Sesión cancelada exitosamente.",
  "sesion_id": "1",
  "estado": "cancelada_tutor",
  "cancelada_por": "tutor",
  "correo_enviado": true
}
```

`correo_enviado` solo aparece cuando canceló el tutor.

---

## 3. Puntos de coordinación con el equipo

| Integrante | Qué necesita hacer | Bloquea |
| :-- | :-- | :-- |
| **Int 2** (lógica de sesiones) | Enterarse de que `student.controller.js` ahora llama a `notificacionesSesion.service`. El `console.log('[EVENTO]...')` dentro de `cancelarSesion()` (en `student.session.service.js`) ya es redundante y se puede quitar. | No — el correo ya funciona. |
| **Int 5** (UI Módulo Tutor) | Que el modal *"Cancelar Sesión"* pida el motivo y lo mande en el body como `motivo`. | No — sin el campo, el correo sale con el texto de respaldo. |

---

## 4. Prueba end-to-end (Mailhog)

```bash
docker compose up -d
```

1. Login como tutor (`carlos.gomez@tutor.edu`) → obtener token.
2. Tomar el `id` de una sesión `pendiente` de ese tutor (seed: Ana Martínez con Carlos Gómez).
3. Cancelar como tutor:

   ```
   DELETE http://3.147.239.181:4000/api/student/sesiones/<id>
   Authorization: Bearer <token-tutor>
   Content-Type: application/json

   { "quien_cancela": "tutor", "motivo": "Se cruzó una reunión de facultad." }
   ```

4. Revisar la bandeja en <http://3.147.239.181:8025> — debe llegar el correo a
   `ana.martinez@estudiante.edu` con materia, fecha, hora, tutor, motivo y disculpa.
5. Repetir sin `motivo` en el body → el correo debe salir igual con el texto de respaldo.

### Datos de prueba (seed.sql)

- Tutor `carlos.gomez@tutor.edu` con sesión `pendiente` de `ana.martinez@estudiante.edu`
  (Matemática, `CURRENT_DATE + 2 días`, 14:00).
