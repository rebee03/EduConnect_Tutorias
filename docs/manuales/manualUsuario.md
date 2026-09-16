# Manual de Usuario — EduConnect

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

![Registrarse](./img/Registro.png)

> No podrás iniciar sesión hasta que un administrador apruebe tu cuenta.

### Iniciar sesión

1. Ingresa tu correo y contraseña en la pantalla de login.
2. Si tu cuenta aún está pendiente de aprobación, el sistema te lo indicará y no podrás continuar.
3. Si tus datos son correctos y tu cuenta ya fue aprobada, serás redirigido a tu página principal según tu rol.

![Iniciar sesión](./img/Login.png)

---

## Guía para Estudiante

### 1. Ver tutores disponibles
Al iniciar sesión, tu página principal muestra la lista de tutores aprobados: nombre, especialidad, dirección de tutoría y fotografía.

![Tutores disponibles](./img/TutoresDisponibles.png)

### 2. Buscar tutores con filtros
1. Usa los filtros de **materia, años de experiencia, sexo, edad y universidad**.
2. Puedes combinar varios filtros a la vez.
3. Los resultados se actualizan mostrando solo los tutores que cumplen todos los criterios seleccionados.

![Filtros de búsqueda](./img/FiltrosBusqueda.png)

### 3. Consultar disponibilidad de un tutor
1. Selecciona un tutor de la lista.
2. Filtra por una fecha específica para ver sus horarios disponibles y ocupados ese día.

![Disponibilidad de tutor](./img/DisponibilidadTutor.png)

### 4. Programar una sesión de tutoría
1. Selecciona un horario disponible del tutor.
2. Indica la **materia** y el **motivo** de la sesión.
3. El sistema valida que no haya traslapes con otras sesiones tuyas o del tutor.
4. Confirma la sesión — quedará con estado **"Pendiente"**.

![Programar sesión](./img/ProgramarSesion.png)

### 5. Ver tus sesiones activas
Desde el menú, accede a **"Mis Sesiones"** para ver fecha, hora, tutor, materia y dirección de cada sesión aún no atendida.

![Mis sesiones](./img/MisSesiones.png)

### 6. Cancelar una sesión
1. En "Mis Sesiones", selecciona la sesión a cancelar.
2. Confirma la cancelación.
3. El horario queda liberado para otros estudiantes.

![Confirmación de cancelación](./img/ConfirmacionCancelacion.png)

### 7. Consultar tu historial
En **"Historial"**, revisa tus sesiones pasadas (atendidas y canceladas) junto con el resumen que dejó el tutor en las sesiones atendidas.

![Historial de sesiones](./img/HistorialSesiones.png)

### 8. Actualizar tu perfil
Desde **"Mi Perfil"**, edita tus datos personales (excepto el correo). Si cambias tu contraseña, se guarda encriptada automáticamente.

![Editar perfil](./img/EditarPerfil.png)

---

## Guía para Tutor

### 1. Ver tus sesiones pendientes
Al iniciar sesión, ves la lista de tus sesiones pendientes ordenadas por fecha más próxima, con el nombre del estudiante, materia y motivo.

![Sesiones pendientes](./img/SesionesPendientes.png)

### 2. Atender una sesión
1. Selecciona **"Atender"** en la sesión correspondiente.
2. Escribe un resumen de la tutoría (observaciones y recomendaciones).
3. Al confirmar, la sesión pasa a estado **"Atendida"** y desaparece de tu lista de pendientes.

![Atender sesión](./img/AtenderSesion.png)

### 3. Cancelar una sesión
1. Selecciona **"Cancelar"** en la sesión.
2. El estudiante recibe automáticamente un correo con fecha, hora, materia, tu nombre y el motivo de la cancelación.

![Cancelar sesión](./img/CancelarSesion.png)

### 4. Configurar tu horario de atención
1. En **"Mi Horario"**, selecciona los días en que atenderás.
2. Define el rango de horario (una sola franja aplicada a esos días).
3. Si tienes sesiones activas fuera del nuevo horario, el sistema te pedirá reprogramarlas o cancelarlas antes de guardar.

![Configurar horario](./img/ConfigurarHorario.png)

### 5. Consultar tu historial
En **"Historial"**, revisa todas tus sesiones pasadas (atendidas y canceladas, por ti o por el estudiante).

![Historial de sesiones](./img/HistorialTutor.png)

### 6. Gestionar tu perfil
Edita tu especialidad, dirección de tutoría, teléfono y fotografía desde **"Mi Perfil"** (el correo no se puede modificar).

![Editar perfil](./img/EditarPerfilTutor.png)

---

## Guía para Administrador

### 1. Iniciar sesión (dos factores)
1. Ingresa el usuario y contraseña predeterminados del administrador.
2. El sistema te redirige a la pantalla de segundo factor.
3. Sube el archivo `auth2-ayd1.txt` con la contraseña de segundo factor.
4. Si ambos factores son correctos, accedes al panel principal.

![Inicio de sesión administrador](./img/LoginAdmin.png)
![Segundo factor](./img/SegundoFactor.png)

### 2. Ver el dashboard
El panel principal muestra el total de estudiantes registrados, tutores aprobados y sesiones activas del mes actual.

![Dashboard](./img/Dashboard.png)

### 3. Generar y exportar reportes
1. Selecciona un rango de fechas.
2. Previsualiza los datos en una tabla.
3. Descarga el reporte en **PDF** o **Excel** con los botones correspondientes.

![Generar reportes](./img/GenerarReportes.png)

---
