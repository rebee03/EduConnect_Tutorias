# Manual de Usuario — EduConnect
`[HU-029]` Fase 1

> ⚠️ Este documento es un borrador funcional: todos los pasos ya están
> redactados según las historias de usuario del backlog. Las capturas de
> pantalla reales se agregarán cuando HU-009 (programar sesión), HU-015
> (atender sesión) y HU-020 (dashboard) estén implementadas.

---

## Antes de empezar: Registro e Inicio de Sesión (todos los roles)

### Registrarse

1. Ingresa a la pantalla de inicio y selecciona **"Registrarse"**.
2. Elige tu rol: **Estudiante** o **Tutor**.
3. Completa el formulario:
   - **Estudiante**: nombre, apellido, carnet, correo, contraseña, teléfono, dirección, fecha de nacimiento, género y fotografía (opcional).
   - **Tutor**: los mismos datos, más especialidad, dirección de tutoría, número de identificación, universidad de graduación, año de inicio de tutorías, y **fotografía obligatoria**.
4. La contraseña debe tener mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número.
5. Al enviar el formulario, tu cuenta queda en estado **"Pendiente de aprobación"**.

📷 *Captura pendiente: formulario de registro*

> No podrás iniciar sesión hasta que un administrador apruebe tu cuenta.

### Iniciar sesión

1. Ingresa tu correo y contraseña en la pantalla de login.
2. Si tu cuenta aún está pendiente de aprobación, el sistema te lo indicará y no podrás continuar.
3. Si tus datos son correctos y tu cuenta ya fue aprobada, serás redirigido a tu página principal según tu rol.

📷 *Captura pendiente: pantalla de login*

---

## Guía para Estudiante

### 1. Ver tutores disponibles
Al iniciar sesión, tu página principal muestra la lista de tutores aprobados: nombre, especialidad, dirección de tutoría y fotografía.

📷 *Captura pendiente: página principal del estudiante*

### 2. Buscar tutores con filtros
1. Usa los filtros de **materia, años de experiencia, sexo, edad y universidad**.
2. Puedes combinar varios filtros a la vez.
3. Los resultados se actualizan mostrando solo los tutores que cumplen todos los criterios seleccionados.

📷 *Captura pendiente: búsqueda avanzada*

### 3. Consultar disponibilidad de un tutor
1. Selecciona un tutor de la lista.
2. Filtra por una fecha específica para ver sus horarios disponibles y ocupados ese día.

📷 *Captura pendiente: vista de disponibilidad*

### 4. Programar una sesión de tutoría
1. Selecciona un horario disponible del tutor.
2. Indica la **materia** y el **motivo** de la sesión.
3. El sistema valida que no haya traslapes con otras sesiones tuyas o del tutor.
4. Confirma la sesión — quedará con estado **"Pendiente"**.

📷 *Captura pendiente: formulario de programación de sesión*

### 5. Ver tus sesiones activas
Desde el menú, accede a **"Mis Sesiones"** para ver fecha, hora, tutor, materia y dirección de cada sesión aún no atendida.

📷 *Captura pendiente: lista de sesiones activas*

### 6. Cancelar una sesión
1. En "Mis Sesiones", selecciona la sesión a cancelar.
2. Confirma la cancelación.
3. El horario queda liberado para otros estudiantes.

📷 *Captura pendiente: confirmación de cancelación*

### 7. Consultar tu historial
En **"Historial"**, revisa tus sesiones pasadas (atendidas y canceladas) junto con el resumen que dejó el tutor en las sesiones atendidas.

📷 *Captura pendiente: historial de sesiones*

### 8. Actualizar tu perfil
Desde **"Mi Perfil"**, edita tus datos personales (excepto el correo). Si cambias tu contraseña, se guarda encriptada automáticamente.

📷 *Captura pendiente: edición de perfil*

---

## Guía para Tutor

### 1. Ver tus sesiones pendientes
Al iniciar sesión, ves la lista de tus sesiones pendientes ordenadas por fecha más próxima, con el nombre del estudiante, materia y motivo.

📷 *Captura pendiente: sesiones pendientes del tutor*

### 2. Atender una sesión
1. Selecciona **"Atender"** en la sesión correspondiente.
2. Escribe un resumen de la tutoría (observaciones y recomendaciones).
3. Al confirmar, la sesión pasa a estado **"Atendida"** y desaparece de tu lista de pendientes.

📷 *Captura pendiente: formulario de resumen de sesión*

### 3. Cancelar una sesión
1. Selecciona **"Cancelar"** en la sesión.
2. El estudiante recibe automáticamente un correo con fecha, hora, materia, tu nombre y el motivo de la cancelación.

📷 *Captura pendiente: cancelación de sesión (tutor)*

### 4. Configurar tu horario de atención
1. En **"Mi Horario"**, selecciona los días en que atenderás.
2. Define el rango de horario (una sola franja aplicada a esos días).
3. Si tienes sesiones activas fuera del nuevo horario, el sistema te pedirá reprogramarlas o cancelarlas antes de guardar.

📷 *Captura pendiente: configuración de horario*

### 5. Consultar tu historial
En **"Historial"**, revisa todas tus sesiones pasadas (atendidas y canceladas, por ti o por el estudiante).

📷 *Captura pendiente: historial del tutor*

### 6. Gestionar tu perfil
Edita tu especialidad, dirección de tutoría, teléfono y fotografía desde **"Mi Perfil"** (el correo no se puede modificar).

📷 *Captura pendiente: perfil del tutor*

---

## Guía para Administrador

### 1. Iniciar sesión (dos factores)
1. Ingresa el usuario y contraseña predeterminados del administrador.
2. El sistema te redirige a la pantalla de segundo factor.
3. Sube el archivo `auth2-ayd1.txt` con la contraseña de segundo factor.
4. Si ambos factores son correctos, accedes al panel principal.

📷 *Captura pendiente: login de administrador (2 pasos)*

### 2. Ver el dashboard
El panel principal muestra el total de estudiantes registrados, tutores aprobados y sesiones activas del mes actual.

📷 *Captura pendiente: dashboard*
⚠️ Depende de HU-020, aún no implementada.

### 3. Generar y exportar reportes
1. Selecciona un rango de fechas.
2. Previsualiza los datos en una tabla.
3. Descarga el reporte en **PDF** o **Excel** con los botones correspondientes.

📷 *Captura pendiente: generación de reportes*
⚠️ Depende de HU-021, aún no implementada.

### 4. Ver estadísticas por tutor
Consulta sesiones atendidas, canceladas y calificación promedio de cada tutor, con filtros por tutor o rango de fechas.

📷 *Captura pendiente: estadísticas de tutores*
⚠️ Depende de HU-022, aún no implementada.

---

## Nota pendiente

El backlog actual no incluye una historia de usuario explícita para que el
Administrador **apruebe o rechace** el registro de nuevos Estudiantes/Tutores
(ver hallazgo documentado en `docs/requerimientos/requerimientos.md`, RF-008).
Cuando esa funcionalidad se agregue al backlog e implemente, esta sección del
Manual de Usuario debe actualizarse con su propia guía paso a paso.