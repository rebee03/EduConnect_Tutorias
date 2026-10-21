# Requerimientos Funcionales - EduConnect

---

## 1. Definición y Marco Conceptual

### ¿Qué es un requerimiento?
Un **requerimiento** es una condición, capacidad o criterio formal que el sistema debe satisfacer para cumplir con una necesidad del usuario, del negocio o del entorno técnico y operativo.

### Desglose principal: Requerimientos Funcionales (RF)
Los **Requerimientos Funcionales (RF)** definen el comportamiento dinámico y las capacidades operativas del sistema:
- **Qué debe hacer el sistema:** Especifican las funciones, servicios y transformaciones de datos que el software debe ejecutar.
- **Acciones ante eventos:** Describen cómo reacciona el sistema ante estímulos del usuario, de otros subsistemas o de reglas de negocio.
- **Comportamiento observable:** Establecen condiciones verificables de entrada, procesamiento y salida que se validan objetivamente durante las pruebas funcionales, pruebas unitarias y pruebas de extremo a extremo (E2E).

---

## 2. Plantilla Estándar para Redacción de RF
>
> | Campo | Contenido esperado |
> | :--- | :--- |
> | **ID** | Código único jerárquico en formato `RF-X-Y-Z` (`X`: Caso de Uso general, `Y`: Subcaso o flujo, `Z`: Consecutivo) |
> | **Descripción** | Acción concreta, atómica y verificable que ejecuta el sistema |
> | **Prioridad** | `Alta`, `Media` o `Baja` |
> | **Actores involucrados** | Rol humano (Estudiante, Tutor, Administrador) o componente (Sistema) que interviene |

### Recomendaciones de Calidad Aplicadas:
1. **Atomicidad:** Cada requerimiento describe una única capacidad verificable del sistema.
2. **Precisión sin ambigüedad:** Se eliminan adjetivos subjetivos ("rápido", "fácil", "intuitivo") sustituyéndolos por reglas exactas de negocio.
3. **Verificabilidad:** Toda acción cuenta con un criterio de aceptación medible mediante pruebas automatizadas o manuales.

---

## 3. Matriz General de Casos de Uso del Proyecto

| Caso de Uso Macro | Nombre del Módulo / Proceso | Cobertura Funcional |
| :---: | :--- | :--- |
| **CU1** | Autenticación, Registro y Seguridad | Registros con PDF, 1FA, 2FA con archivo, verificación por token y control de acceso. |
| **CU2** | Gestión de Tutorías — Estudiante | Búsqueda con filtros, consulta de horarios, reservas anti-traslape, cancelaciones e historial. |
| **CU3** | Planes de Estudio, Constancias y Evaluación — Estudiante | Visualización de planes estructurados, descarga de PDF oficial, calificación 0-5 estrellas y denuncias. |
| **CU4** | Gestión de Agenda y Atención — Tutor | Configuración de horarios semanales, gestión de pendientes, atención con plan pedagógico y métricas. |
| **CU5** | Evaluación y Denuncias — Tutor | Calificación de estudiantes (0-5 estrellas) y reportes disciplinarios tipificados. |
| **CU6** | Gestión Administrativa, Visor PDF y Auditoría | Auditoría de usuarios, visor PDF embebido para Carnet/CV, aprobación/rechazo y régimen de bajas. |
| **CU7** | Dashboard, Métricas y Reportes Analíticos | Dashboard en tiempo real, rankings, demanda de materias, estadísticas y exportación Excel/PDF. |
| **CU8** | Servicios Transversales, Notificaciones y Salud | Motor de correos transaccionales (SMTP/Mailhog) y comprobación de salud (`/api/health`). |

---

## CU1 AUTENTICACIÓN, REGISTRO Y SEGURIDAD

### CU1-1 Registro de Estudiante con Documento PDF

**RF-1-1-1**  
**Descripción:** Se debe habilitar un formulario público para el registro de nuevos estudiantes sin requerir autenticación previa.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-1-1-2**  
**Descripción:** Se debe solicitar al estudiante: nombre, apellido, carnet (ID universitario), género, dirección, teléfono, fecha de nacimiento, correo electrónico institucional, contraseña y fotografía de perfil (opcional).  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-1-3**  
**Descripción:** Se debe requerir obligatoriamente la carga del archivo de Carnet Universitario en formato PDF durante el registro del estudiante.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-1-1-4**  
**Descripción:** Se debe validar que el archivo de Carnet adjunto cuente con tipo MIME `application/pdf` y un tamaño máximo no superior a 5 MB antes de procesar el registro.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-1-5**  
**Descripción:** Se debe validar que el correo electrónico y el carnet universitario no se encuentren previamente registrados en la base de datos.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-1-6**  
**Descripción:** Se debe validar que la contraseña cumpla los criterios de seguridad: mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-1-7**  
**Descripción:** Se debe almacenar la contraseña del usuario en forma encriptada mediante algoritmo bcrypt con factor de costo mínimo de 10.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-1-8**  
**Descripción:** Se debe registrar la cuenta del estudiante en estado inicial "pendiente" de aprobación administrativa, impidiendo el inicio de sesión inmediato.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU1-2 Registro de Tutor con Documento PDF

**RF-1-2-1**  
**Descripción:** Se debe proveer una interfaz pública para el registro de tutores académicos en la plataforma.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-1-2-2**  
**Descripción:** Se debe solicitar al tutor: nombre, apellido, carnet o ID, fecha de nacimiento, género, dirección, teléfono, especialidad académica, dirección de atención (física u online), universidad de graduación, año de inicio de tutorías, correo electrónico y contraseña.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-2-3**  
**Descripción:** Se debe requerir obligatoriamente la carga de una fotografía de perfil para el rol Tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor, Sistema  

**RF-1-2-4**  
**Descripción:** Se debe exigir obligatoriamente la carga del archivo de Currículum Vítae (CV) en formato PDF al registrar a un tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-1-2-5**  
**Descripción:** Se debe validar que el archivo de CV cuente con extensión y tipo MIME `application/pdf` y no exceda el límite de 5 MB.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-2-6**  
**Descripción:** Se debe verificar que el correo electrónico y el número de identificación del tutor sean únicos en la base de datos.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-2-7**  
**Descripción:** Se debe encriptar la contraseña del tutor mediante algoritmo seguro (bcrypt) antes de su almacenamiento persistente.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-2-8**  
**Descripción:** Se debe crear el registro del tutor asociado a la entidad base de usuarios en estado "pendiente" de aprobación por el administrador.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU1-3 Verificación por Token para Primer Acceso

**RF-1-3-1**  
**Descripción:** Se debe generar de forma automática un token criptográfico numérico o alfanumérico único al registrarse o aprobarse una nueva cuenta de usuario.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-3-2**  
**Descripción:** Se debe asociar al token generado una vigencia temporal de 24 horas a partir de su emisión.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-3-3**  
**Descripción:** Se debe despachar automáticamente un correo electrónico al usuario con la plantilla oficial de EduConnect conteniendo el token de verificación y las instrucciones para el primer ingreso.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-3-4**  
**Descripción:** Se debe solicitar condicionalmente en la pantalla de inicio de sesión el campo "Token de Verificación" únicamente a usuarios que cuentan con token pendiente de validación.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-3-5**  
**Descripción:** Se debe validar que el token de verificación ingresado por el usuario coincida exactamente con el registrado en base de datos y no haya expirado.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-3-6**  
**Descripción:** Se debe eliminar o invalidar el token de verificación tras el primer acceso exitoso, requiriendo únicamente correo y contraseña en los inicios de sesión subsecuentes.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU1-4 Inicio de Sesión de Estudiante y Tutor (1FA)

**RF-1-4-1**  
**Descripción:** Se debe proveer una pantalla de inicio de sesión donde el estudiante o tutor ingrese su correo electrónico y contraseña.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Tutor  

**RF-1-4-2**  
**Descripción:** Se debe validar la autenticidad de las credenciales contrastando la contraseña ingresada contra el hash encriptado registrado en la base de datos.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-4-3**  
**Descripción:** Se debe bloquear el inicio de sesión y mostrar un mensaje descriptivo si la cuenta se encuentra en estado "pendiente", "rechazado" o "inactivo".  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-4-4**  
**Descripción:** Se debe generar y retornar un token de autenticación JWT firmado al completarse exitosamente la validación de credenciales.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-4-5**  
**Descripción:** Se debe redirigir al usuario autenticado automáticamente hacia el portal correspondiente a su rol (Estudiante o Tutor).  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU1-5 Autenticación de Administrador (2FA con Archivo)

**RF-1-5-1**  
**Descripción:** Se debe proporcionar una interfaz de acceso exclusiva para el inicio de sesión del Administrador.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-1-5-2**  
**Descripción:** Se debe validar en el primer paso (1FA) el correo electrónico y la contraseña maestra del Administrador.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-5-3**  
**Descripción:** Se debe generar un token de sesión temporal y restringido que permita exclusivamente acceder al segundo factor de autenticación tras superar el primer paso.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-5-4**  
**Descripción:** Se debe exigir en el segundo paso (2FA) la carga obligatoria del archivo de seguridad institucional `auth2-ayd1.txt`.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-1-5-5**  
**Descripción:** Se debe leer y verificar el contenido encriptado del archivo 2FA contra el hash de seguridad almacenado en la tabla de administradores.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-5-6**  
**Descripción:** Se debe emitir el token de sesión definitivo con rol `administrador` únicamente al superar con éxito ambos factores de autenticación.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-1-5-7**  
**Descripción:** Se debe denegar el acceso al panel administrativo y notificar el error si el archivo cargado no es válido o su contraseña no coincide.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

## CU2 GESTIÓN DE TUTORÍAS — ESTUDIANTE

### CU2-1 Búsqueda y Filtrado de Tutores Disponibles

**RF-2-1-1**  
**Descripción:** Se debe mostrar en la página principal del estudiante el listado consolidado de tutores que cuenten con estado "aprobado" y activo.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Sistema  

**RF-2-1-2**  
**Descripción:** Se debe desplegar para cada tutor: nombre completo, fotografía de perfil, especialidad académica, universidad de egreso, años de experiencia y calificación promedio en estrellas.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-1-3**  
**Descripción:** Se debe permitir al estudiante filtrar los tutores por materia o especialidad mediante un campo de búsqueda interactivo.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-1-4**  
**Descripción:** Se debe permitir al estudiante aplicar filtros combinados por años de experiencia, género y universidad de procedencia del tutor.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-2-1-5**  
**Descripción:** Se debe permitir ordenar los resultados de tutores por calificación promedio descendente o por orden alfabético.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-2-1-6**  
**Descripción:** Se debe mostrar un mensaje amigable cuando no existan tutores que cumplan con los criterios de filtrado seleccionados.  
**Prioridad:** Baja  
**Actores involucrados:** Sistema  

---

### CU2-2 Consulta de Disponibilidad de Horarios

**RF-2-2-1**  
**Descripción:** Se debe permitir al estudiante seleccionar un tutor del catálogo para consultar su ficha técnica y calendario de disponibilidad.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-2-2**  
**Descripción:** Se debe mostrar los días de la semana y los rangos horarios (hora inicio y hora fin) en los cuales el tutor presta atención.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-2-3**  
**Descripción:** Se debe permitir al estudiante seleccionar una fecha específica para consultar los intervalos libres del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-2-4**  
**Descripción:** Se debe inhabilitar visualmente aquellos intervalos que ya cuenten con tutorías programadas para esa fecha.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU2-3 Reserva y Programación de Tutoría

**RF-2-3-1**  
**Descripción:** Se debe permitir al estudiante solicitar la programación de una sesión seleccionando tutor, fecha, hora de inicio y materia a recibir.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-3-2**  
**Descripción:** Se debe validar que la fecha seleccionada coincida con uno de los días de atención registrados en el horario del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-3**  
**Descripción:** Se debe validar que el horario seleccionado esté comprendido íntegramente dentro de la franja de servicio del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-4**  
**Descripción:** Se debe ejecutar el algoritmo de detección de traslapes para verificar que el tutor no tenga otra sesión agendada en ese mismo intervalo horario.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-5**  
**Descripción:** Se debe validar que el estudiante no cuente con otra sesión de tutoría activa programada en la misma franja horaria.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-6**  
**Descripción:** Se debe verificar que el estudiante no tenga ya una sesión activa (pendiente o confirmada) con el mismo tutor para la misma materia.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-7**  
**Descripción:** Se debe registrar la nueva sesión en la base de datos con estado "pendiente" asociada al estudiante y tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-3-8**  
**Descripción:** Se debe emitir una confirmación visual al estudiante con los datos completos de la cita académica reservada.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU2-4 Gestión de Sesiones Activas y Cancelación por Estudiante

**RF-2-4-1**  
**Descripción:** Se debe mostrar al estudiante una vista dedicada con la lista de sus sesiones activas y pendientes de atención.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Sistema  

**RF-2-4-2**  
**Descripción:** Se debe presentar para cada sesión activa: nombre del tutor, materia, fecha, hora de inicio y fin, y estado actual.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-4-3**  
**Descripción:** Se debe habilitar un botón u opción visible para cancelar una sesión programada.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-4-4**  
**Descripción:** Se debe requerir una confirmación expresa mediante diálogo modal antes de procesar la cancelación de la sesión.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Sistema  

**RF-2-4-5**  
**Descripción:** Se debe actualizar el estado de la sesión a "cancelada_estudiante" y liberar el intervalo en la agenda del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-4-6**  
**Descripción:** Se debe despachar una notificación por correo electrónico al tutor informándole sobre la cancelación de la sesión.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU2-5 Consulta de Historial de Tutorías del Estudiante

**RF-2-5-1**  
**Descripción:** Se debe proveer una vista de historial cronológico de todas las tutorías recibidas y canceladas del estudiante.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-5-2**  
**Descripción:** Se debe desplegar para cada registro: fecha, materia, tutor asignado, estado final ("atendida", "cancelada_estudiante", "cancelada_tutor") y resumen de atención.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-5-3**  
**Descripción:** Se debe permitir al estudiante filtrar su historial por estado de la sesión y por rango de fechas.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-2-5-4**  
**Descripción:** Se debe proveer acceso directo desde el historial hacia el plan de estudio y constancia PDF de aquellas sesiones atendidas.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Sistema  

---

### CU2-6 Gestión y Actualización de Perfil del Estudiante

**RF-2-6-1**  
**Descripción:** Se debe permitir al estudiante consultar la información registrada de su perfil personal y académico.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-6-2**  
**Descripción:** Se debe permitir la edición de: nombre, apellido, teléfono, dirección y fotografía de perfil del estudiante.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-2-6-3**  
**Descripción:** Se debe bloquear la edición directa del carnet universitario y correo institucional en la vista de perfil del estudiante.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-2-6-4**  
**Descripción:** Se debe permitir el cambio de contraseña solicitando la contraseña actual y verificando que la nueva cumpla las políticas de seguridad.  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante, Sistema  

---

## CU3 PLANES DE ESTUDIO, CONSTANCIAS Y EVALUACIÓN — ESTUDIANTE

### CU3-1 Visualización Detallada de Plan de Estudio y Recursos

**RF-3-1-1**  
**Descripción:** Se debe proporcionar un apartado específico para la consulta estructurada del Plan de Estudio vinculado a cada tutoría con estado "atendida".  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-3-1-2**  
**Descripción:** Se debe mostrar el encabezado del plan con: fecha de atención, materia, nombre completo, especialidad y número de identificación del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-1-3**  
**Descripción:** Se debe desplegar la descripción detallada de las dificultades y debilidades pedagógicas identificadas durante la sesión.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-1-4**  
**Descripción:** Se debe mostrar la lista de recursos recomendados desglosando: nombre del material, tipo (`Texto`, `Video`, `PDF`, `Enlace`) e instrucciones de uso.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-1-5**  
**Descripción:** Se debe permitir al estudiante hacer clic en los enlaces o recursos digitales referenciados para acceder al material didáctico.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante, Sistema  

---

### CU3-2 Generación y Descarga de Constancia Oficial en PDF

**RF-3-2-1**  
**Descripción:** Se debe proveer una opción visible para descargar la constancia académica formal del plan de estudio en formato PDF.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-3-2-2**  
**Descripción:** Se debe generar al vuelo el documento PDF con membrete oficial, nombre de la plataforma "EduConnect", fecha y datos de contacto institucional.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-3-2-3**  
**Descripción:** Se debe incluir en el cuerpo del documento los datos del estudiante, tutor responsable, materia atendida y resumen de dificultades pedagógicas.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-3-2-4**  
**Descripción:** Se debe formatear en el documento una tabla estructurada con el catálogo de recursos recomendados (Tipo, Nombre y Descripción).  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-3-2-5**  
**Descripción:** Se debe estampar en el pie de página del PDF la firma y sello digital del tutor con su número de identificación y especialidad.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU3-3 Calificación de la Tutoría Recibida (Estudiante a Tutor)

**RF-3-3-1**  
**Descripción:** Se debe habilitar un mecanismo de calificación por estrellas disponible exclusivamente para sesiones con estado "atendida".  
**Prioridad:** Media  
**Actores involucrados:** Estudiante, Sistema  

**RF-3-3-2**  
**Descripción:** Se debe permitir al estudiante seleccionar una valoración en escala discreta de 0 a 5 estrellas.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-3-3-3**  
**Descripción:** Se debe permitir al estudiante ingresar un comentario cualitativo justificando la puntuación otorgada al tutor.  
**Prioridad:** Media  
**Actores involucrados:** Estudiante  

**RF-3-3-4**  
**Descripción:** Se debe validar que no exista una calificación previa emitida para la misma sesión, garantizando unicidad (1:1).  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-3-5**  
**Descripción:** Se debe registrar la calificación en la base de datos y actualizar de forma inmediata el promedio global de estrellas del tutor.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU3-4 Reporte Disciplinario de Tutor por el Estudiante

**RF-3-4-1**  
**Descripción:** Se debe proveer un formulario de denuncia disciplinaria habilitado únicamente sobre sesiones finalizadas en estado "atendida".  
**Prioridad:** Alta  
**Actores involucrados:** Estudiante  

**RF-3-4-2**  
**Descripción:** Se debe exigir la selección de una de las cinco categorías tipificadas: *Ética y profesionalismo*, *Negligencia académica*, *Abuso y conducta inapropiada*, *Falsificación de información*, o *Incumplimiento de horario o asistencia*.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema, Estudiante  

**RF-3-4-3**  
**Descripción:** Se debe validar que la descripción o motivo del reporte contenga un mínimo de 15 caracteres explicativos.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-4-4**  
**Descripción:** Se debe validar que no exista un reporte previo emitido por el estudiante contra el tutor para la misma sesión.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-4-5**  
**Descripción:** Se debe persistir la denuncia en estado "pendiente" asociando los identificadores de sesión, estudiante y tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-3-4-6**  
**Descripción:** Se debe enrutar automáticamente el reporte hacia la bandeja de supervisión disciplinaria del panel administrativo.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

## CU4 GESTIÓN DE AGENDA Y ATENCIÓN — TUTOR

### CU4-1 Configuración de Disponibilidad y Horarios de Atención

**RF-4-1-1**  
**Descripción:** Se debe permitir al tutor registrar franjas horarias de disponibilidad semanal indicando día de la semana (lunes a domingo), hora de inicio y hora de fin.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-1-2**  
**Descripción:** Se debe validar que la hora de finalización sea estrictamente posterior a la hora de inicio en cada franja horaria ingresada.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-1-3**  
**Descripción:** Se debe validar que el nuevo horario configurado no genere solapamientos con franjas previamente registradas por el mismo tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-1-4**  
**Descripción:** Se debe permitir al tutor modificar o dar de baja franjas horarias de atención existentes.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-1-5**  
**Descripción:** Se debe persistir la matriz de disponibilidad semanal del tutor en la tabla relacional de horarios.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU4-2 Gestión de Sesiones Pendientes y Agenda

**RF-4-2-1**  
**Descripción:** Se debe mostrar al tutor su lista de sesiones de tutoría programadas ordenadas cronológicamente con la fecha más próxima en primer lugar.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor, Sistema  

**RF-4-2-2**  
**Descripción:** Se debe desplegar para cada sesión: nombre del estudiante, carnet universitario, materia solicitada, fecha y rango de horas.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-2-3**  
**Descripción:** Se debe proveer accesos directos e identificables para ejecutar la acción de "Atender" o "Cancelar" la tutoría.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-2-4**  
**Descripción:** Se debe permitir al tutor filtrar sus sesiones por rango de fechas o buscar por carnet de estudiante.  
**Prioridad:** Media  
**Actores involucrados:** Tutor  

---

### CU4-3 Atención de Sesión y Registro de Plan de Estudio Estructurado

**RF-4-3-1**  
**Descripción:** Se debe desplegar un formulario obligatorio de atención académica al pulsar el botón "Atender" de una sesión programada.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor, Sistema  

**RF-4-3-2**  
**Descripción:** Se debe solicitar al tutor registrar un diagnóstico detallado de las dificultades pedagógicas observadas en el estudiante.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-3-3**  
**Descripción:** Se debe permitir al tutor agregar de forma dinámica uno o más recursos de refuerzo especificando: nombre, tipo (`Texto`, `Video`, `PDF`, `Enlace`) y descripción pedagógica.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-3-4**  
**Descripción:** Se debe validar que el diagnóstico y los campos obligatorios de cada recurso cuenten con contenido antes de confirmar el registro.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-3-5**  
**Descripción:** Se debe ejecutar una transacción atómica que actualice el estado de la sesión a "atendida", inserte el plan de estudio y registre los recursos recomendados.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-3-6**  
**Descripción:** Se debe revertir la transacción completa (rollback) e informar el error al tutor si cualquiera de las inserciones del plan o recursos falla.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU4-4 Cancelación de Sesión por el Tutor con Notificación

**RF-4-4-1**  
**Descripción:** Se debe permitir al tutor cancelar una sesión programada ingresando una justificación obligatoria del motivo.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-4-2**  
**Descripción:** Se debe solicitar confirmación previa mediante modal antes de consolidar la cancelación de la tutoría.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor, Sistema  

**RF-4-4-3**  
**Descripción:** Se debe actualizar el estado de la sesión a "cancelada_tutor" y liberar automáticamente la franja horaria en la agenda del tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-4-4**  
**Descripción:** Se debe enviar automáticamente un correo electrónico al estudiante con los detalles de la sesión cancelada y la explicación provista por el tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU4-5 Consulta de Historial y Métricas del Tutor

**RF-4-5-1**  
**Descripción:** Se debe proveer una vista de archivo histórico con la totalidad de tutorías atendidas y canceladas por el tutor.  
**Prioridad:** Media  
**Actores involucrados:** Tutor  

**RF-4-5-2**  
**Descripción:** Se debe mostrar el detalle de cada intervención académica incluyendo el plan pedagógico guardado y los comentarios asociados.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-4-5-3**  
**Descripción:** Se debe consultar y calcular en tiempo real las métricas individuales del tutor: total de sesiones impartidas, tasa de asistencia y promedio de estrellas.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-4-5-4**  
**Descripción:** Se debe permitir la exportación o filtrado del histórico de sesiones por mes o por materia.  
**Prioridad:** Baja  
**Actores involucrados:** Tutor  

---

### CU4-6 Gestión y Actualización de Perfil Profesional del Tutor

**RF-4-6-1**  
**Descripción:** Se debe permitir al tutor visualizar la ficha de su perfil profesional y académico en el sistema.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-6-2**  
**Descripción:** Se debe permitir actualizar: especialidad académica, dirección de atención, teléfono de contacto y fotografía de perfil.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor  

**RF-4-6-3**  
**Descripción:** Se debe restringir la modificación del correo electrónico y del número de identificación asignado al tutor.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-4-6-4**  
**Descripción:** Se debe permitir el cambio de contraseña con validación de la credencial actual y cumplimiento de complejidad.  
**Prioridad:** Alta  
**Actores involucrados:** Tutor, Sistema  

---

## CU5 EVALUACIÓN Y DENUNCIAS — TUTOR

### CU5-1 Calificación del Estudiante por el Tutor

**RF-5-1-1**  
**Descripción:** Se debe habilitar un formulario de calificación del estudiante accesible exclusivamente en tutorías con estado "atendida".  
**Prioridad:** Baja  
**Actores involucrados:** Tutor, Sistema  

**RF-5-1-2**  
**Descripción:** Se debe permitir al tutor otorgar una puntuación de 0 a 5 estrellas para valorar el desempeño, puntualidad y compromiso del estudiante.  
**Prioridad:** Baja  
**Actores involucrados:** Tutor  

**RF-5-1-3**  
**Descripción:** Se debe permitir al tutor ingresar un comentario explicativo acerca del desenvolvimiento del estudiante.  
**Prioridad:** Baja  
**Actores involucrados:** Tutor  

**RF-5-1-4**  
**Descripción:** Se debe validar que la sesión cuente con plan de estudio registrado antes de habilitar el envío de la calificación.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-5-1-5**  
**Descripción:** Se debe garantizar la restricción de una sola evaluación por sesión mediante clave foránea única sobre el identificador de sesión.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU5-2 Reporte Disciplinario de Estudiante por el Tutor

**RF-5-2-1**  
**Descripción:** Se debe proveer al tutor un mecanismo para levantar una denuncia disciplinaria contra un estudiante tras concluir una sesión atendida.  
**Prioridad:** Media  
**Actores involucrados:** Tutor  

**RF-5-2-2**  
**Descripción:** Se debe exigir la selección de una de las cuatro categorías tipificadas: *Conducta inapropiada*, *Falsificación de documentos*, *Agresión verbal o física*, o *Robo o daño a las instalaciones*.  
**Prioridad:** Media  
**Actores involucrados:** Sistema, Tutor  

**RF-5-2-3**  
**Descripción:** Se debe requerir obligatoriamente una narración detallada de los hechos ocurridos durante la sesión.  
**Prioridad:** Media  
**Actores involucrados:** Tutor  

**RF-5-2-4**  
**Descripción:** Se debe validar que la sesión corresponda al tutor y estudiante involucrados y tenga estado "atendida".  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-5-2-5**  
**Descripción:** Se debe registrar la denuncia en la tabla disciplinaria con estado "pendiente" para su revisión por la administración.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

## CU6 GESTIÓN ADMINISTRATIVA, VISOR PDF Y AUDITORÍA

### CU6-1 Auditoría, Búsqueda Avanzada y Edición de Usuarios

**RF-6-1-1**  
**Descripción:** Se debe proporcionar al administrador un directorio consolidado de usuarios con soporte para paginación de resultados.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-1-2**  
**Descripción:** Se debe permitir filtrar el listado de usuarios por término de búsqueda (nombre, carnet o correo), por rol y por estado de aprobación.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-1-3**  
**Descripción:** Se debe mostrar el expediente completo del usuario seleccionado incluyendo datos de contacto, rol, fecha de registro y estado.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-6-1-4**  
**Descripción:** Se debe permitir al administrador modificar los datos del perfil del usuario respetando la unicidad e inmutabilidad de identificadores naturales.  
**Prioridad:** Media  
**Actores involucrados:** Administrador, Sistema  

**RF-6-1-5**  
**Descripción:** Se debe validar que los nuevos datos no generen duplicidad de correo o carnet antes de confirmar la actualización.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU6-2 Aprobación y Rechazo de Solicitudes con Visor PDF Embebido

**RF-6-2-1**  
**Descripción:** Se debe mostrar al administrador la bandeja de solicitudes de registro de estudiantes y tutores que permanezcan en estado "pendiente".  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-2-2**  
**Descripción:** Se debe integrar un componente visor de PDF embebido directamente en la interfaz web para visualizar el Carnet escaneado o CV del solicitante.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema, Administrador  

**RF-6-2-3**  
**Descripción:** Se debe permitir al administrador navegar por las páginas del documento PDF dentro del navegador sin requerir descargas locales.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-2-4**  
**Descripción:** Se debe permitir al administrador aprobar la cuenta del usuario cambiando su estado a "aprobado".  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-2-5**  
**Descripción:** Se debe disparar de forma automática un correo electrónico con el token de verificación y bienvenida al aprobarse la cuenta.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-6-2-6**  
**Descripción:** Se debe permitir al administrador rechazar una solicitud ingresando un motivo descriptivo y obligatorio.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-2-7**  
**Descripción:** Se debe actualizar el estado del usuario a "rechazado" y despachar una notificación por correo con la justificación del rechazo.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU6-3 Resolución de Denuncias Disciplinarias y Baja de Usuarios

**RF-6-3-1**  
**Descripción:** Se debe disponer de una bandeja administrativa unificada para la supervisión de denuncias cruzadas entre estudiantes y tutores.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-3-2**  
**Descripción:** Se debe mostrar en cada denuncia: demandante, denunciado, materia, sesión vinculada, categoría tipificada, justificación y fecha.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-6-3-3**  
**Descripción:** Se debe permitir al administrador emitir una resolución formal sobre la denuncia registrando la justificación y dictamen (`resuelto` o `desestimado`).  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-3-4**  
**Descripción:** Se debe facultar al administrador para aplicar la sanción de baja definitiva sobre un usuario infractor.  
**Prioridad:** Alta  
**Actores involucrados:** Administrador  

**RF-6-3-5**  
**Descripción:** Al aplicar la baja, el sistema debe cambiar el estado del usuario a "inactivo", revocar accesos y cancelar automáticamente las sesiones futuras agendadas.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-6-3-6**  
**Descripción:** Se debe notificar al usuario sancionado por correo electrónico explicando la resolución disciplinaria y los motivos de la baja.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

## CU7 DASHBOARD, MÉTRICAS Y REPORTES ANALÍTICOS

### CU7-1 Visualización del Dashboard General en Tiempo Real

**RF-7-1-1**  
**Descripción:** Se debe proporcionar un panel de indicadores clave en tiempo real accesible exclusivamente al rol Administrador.  
**Prioridad:** Media  
**Actores involucrados:** Administrador  

**RF-7-1-2**  
**Descripción:** Se debe calcular y desplegar el contador total de estudiantes registrados y activos en la plataforma.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-1-3**  
**Descripción:** Se debe calcular y mostrar el contador total de tutores aprobados y activos.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-1-4**  
**Descripción:** Se debe consultar y desplegar el total acumulado de sesiones de tutoría programadas y realizadas en el mes actual.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU7-2 Reportes Estadísticos Especializados

**RF-7-2-1**  
**Descripción:** Se debe generar el ranking de los tutores más demandados ordenados por cantidad de estudiantes distintos atendidos.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-2-2**  
**Descripción:** Se debe generar la distribución estadística de demanda por materia o especialidad mediante tablas y gráficos analíticos.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-2-3**  
**Descripción:** Se debe calcular y graficar el ratio de rendimiento de tutores contrastando sesiones atendidas exitosamente contra canceladas.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-2-4**  
**Descripción:** Se debe mostrar un reporte consolidado del historial de estudiantes con soporte para filtrado por fechas y volumen de tutorías.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-2-5**  
**Descripción:** Se debe computar la métrica de eficiencia global de tutorías reflejando el porcentaje de citas completadas sobre el total agendado.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-2-6**  
**Descripción:** Se debe presentar el embudo analítico de registros con desglose de solicitudes recibidas, aprobadas, rechazadas e inactivadas.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU7-3 Reportes de Calificaciones Promedio

**RF-7-3-1**  
**Descripción:** Se debe generar un reporte consolidado con el promedio de calificación en estrellas (0 a 5) de cada tutor activo.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-3-2**  
**Descripción:** Se debe desplegar un reporte consolidado con el promedio de estrellas obtenido por cada estudiante evaluado en tutorías.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-3-3**  
**Descripción:** Se debe permitir ordenar los reportes de calificaciones por promedio descendente o ascendente para detectar casos de excelencia o desempeño crítico.  
**Prioridad:** Baja  
**Actores involucrados:** Administrador  

**RF-7-3-4**  
**Descripción:** Se deben actualizar los datos del reporte de calificaciones conforme se registren nuevas valoraciones en el sistema.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

---

### CU7-4 Exportación de Reportes en Formato Excel y PDF

**RF-7-4-1**  
**Descripción:** Se debe proveer al administrador opciones de exportación de sesiones y reportes a archivos descargables.  
**Prioridad:** Media  
**Actores involucrados:** Administrador  

**RF-7-4-2**  
**Descripción:** Se debe permitir filtrar el rango de fechas (`desde` y `hasta`) previo a la descarga de cualquier reporte exportable.  
**Prioridad:** Media  
**Actores involucrados:** Administrador  

**RF-7-4-3**  
**Descripción:** Se debe generar y descargar una hoja de cálculo en formato Excel (`.xlsx`) con el desglose tabular de sesiones y participantes.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-4-4**  
**Descripción:** Se debe generar y descargar un informe formal en formato PDF (`.pdf`) estructurado con membrete, tabla de sesiones y totales.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-7-4-5**  
**Descripción:** Se debe sanitizar y estructurar los datos exportados para evitar inyecciones o desbordes en los visores documentales.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

## CU8 SERVICIOS TRANSVERSALES, NOTIFICACIONES Y MONITOREO

### CU8-1 Servicio de Correos Transaccionales Automatizados

**RF-8-1-1**  
**Descripción:** Se debe despachar un correo de acuse de recibo al usuario solicitante al completarse exitosamente un formulario de registro.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-8-1-2**  
**Descripción:** Se debe enviar correo formal con plantilla corporativa conteniendo el token de verificación una vez la cuenta sea aprobada.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-8-1-3**  
**Descripción:** Se debe enviar una notificación por correo institucional explicando el motivo documentado cuando una solicitud sea rechazada.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-8-1-4**  
**Descripción:** Se debe despachar una notificación por correo al estudiante cuando el tutor cancele una sesión agendada indicando el motivo y la disculpa.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-8-1-5**  
**Descripción:** Se debe notificar por correo al usuario sobre cualquier resolución administrativa que implique una baja o sanción a su cuenta.  
**Prioridad:** Media  
**Actores involucrados:** Sistema  

**RF-8-1-6**  
**Descripción:** Se debe ejecutar el despacho de correos en segundo plano de manera desacoplada para garantizar que eventuales caídas del servidor SMTP no aborten transacciones confirmadas en base de datos.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---

### CU8-2 Monitoreo y Comprobación de Salud del Sistema (Health Check)

**RF-8-2-1**  
**Descripción:** Se debe exponer el endpoint público de diagnóstico `GET /api/health` para supervisión operativa del backend.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-8-2-2**  
**Descripción:** Se debe retornar un código de estado HTTP 200 OK y una carga JSON `{"status":"ok","message":"EduConnect Backend Running"}` cuando el servicio se encuentre en óptimas condiciones.  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

**RF-8-2-3**  
**Descripción:** Se debe utilizar el endpoint de salud como paso automatizado de validación dentro de la canalización de Integración Continua y Despliegue Continuo (CI/CD).  
**Prioridad:** Alta  
**Actores involucrados:** Sistema  

---
