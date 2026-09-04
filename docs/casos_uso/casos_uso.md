# Diagrama de Casos de Uso — EduConnect

Este documento contiene los 3 niveles requeridos:
1. **CUN Core** — actores y casos de uso de alto nivel.
2. **Primera descomposición** — desglose de los casos complejos en subcasos.
3. **CUN Expandidos** — especificación textual detallada de los 3 casos críticos (Registro, Login, Programar Sesión).


---

## 1. CUN Core

Identifica los 3 actores del sistema (Estudiante, Tutor, Administrador) y sus casos de uso de alto nivel, según el Product Backlog.

```
@startuml CUN_Core
left to right direction
skinparam packageStyle rectangle

actor Estudiante
actor Tutor
actor Administrador

rectangle EduConnect {
  usecase "Registrarse" as UC1
  usecase "Iniciar Sesión" as UC2
  usecase "Buscar Tutores" as UC3
  usecase "Ver Disponibilidad de Tutor" as UC4
  usecase "Programar Sesión" as UC5
  usecase "Ver Sesiones Activas" as UC6
  usecase "Cancelar Sesión" as UC7
  usecase "Ver Historial de Sesiones" as UC8
  usecase "Gestionar Perfil" as UC9

  usecase "Ver Sesiones Pendientes" as UC10
  usecase "Atender Sesión" as UC11
  usecase "Configurar Horario de Atención" as UC12

  usecase "Aprobar / Rechazar Usuarios" as UC13
  usecase "Ver Dashboard" as UC14
  usecase "Generar Reportes" as UC15
  usecase "Ver Estadísticas de Tutores" as UC16
}

' --- Estudiante ---
Estudiante --> UC1
Estudiante --> UC2
Estudiante --> UC3
Estudiante --> UC4
Estudiante --> UC5
Estudiante --> UC6
Estudiante --> UC7
Estudiante --> UC8
Estudiante --> UC9

' --- Tutor ---
Tutor --> UC1
Tutor --> UC2
Tutor --> UC10
Tutor --> UC11
Tutor --> UC7
Tutor --> UC12
Tutor --> UC8
Tutor --> UC9

' --- Administrador ---
Administrador --> UC2
Administrador --> UC13
Administrador --> UC14
Administrador --> UC15
Administrador --> UC16

@enduml
```
![](./img/CunCore.png)


---

## 2. Primera Descomposición

Desglose de los 3 casos de uso más complejos, identificados también como los críticos para el CUN Expandido.

### 2.1 Descomposición de "Registrarse"

```
@startuml Descomposicion_Registro
left to right direction

actor Estudiante
actor Tutor

usecase "Registrarse" as UC1
usecase "Completar Datos Personales" as UC1_1
usecase "Validar Formato de Contraseña" as UC1_2
usecase "Validar Duplicados (correo / carnet)" as UC1_3
usecase "Encriptar Contraseña" as UC1_4
usecase "Adjuntar Fotografía" as UC1_5

UC1 ..> UC1_1 : <<include>>
UC1 ..> UC1_2 : <<include>>
UC1 ..> UC1_3 : <<include>>
UC1 ..> UC1_4 : <<include>>
UC1 ..> UC1_5 : <<extend>>


Estudiante --> UC1
Tutor --> UC1
@enduml
```

![](./img/Descomposicion_Registro.png)

### 2.2 Descomposición de "Iniciar Sesión"

```
@startuml Descomposicion_Login
left to right direction

actor Estudiante
actor Tutor
actor Administrador

usecase "Iniciar Sesión" as UC2
usecase "Validar Credenciales" as UC2_1
usecase "Verificar Estado de Aprobación" as UC2_2
usecase "Autenticación de Segundo Factor (2FA)" as UC2_3

UC2 ..> UC2_1 : <<include>>
UC2 ..> UC2_2 : <<include>>
UC2 ..> UC2_3 : <<extend>>


Estudiante --> UC2
Tutor --> UC2
Administrador --> UC2
Administrador --> UC2_3
@enduml
```

![](./img/Descomposicion_Login.png)

### 2.3 Descomposición de "Programar Sesión"

```
@startuml Descomposicion_ProgramarSesion
left to right direction

actor Estudiante

usecase "Programar Sesión" as UC5
usecase "Buscar Tutores" as UC3
usecase "Ver Disponibilidad de Tutor" as UC4
usecase "Validar Traslape de Horario" as UC5_1
usecase "Confirmar Sesión" as UC5_2

UC5 ..> UC3 : <<include>>
UC5 ..> UC4 : <<include>>
UC5 ..> UC5_1 : <<include>>
UC5 ..> UC5_2 : <<include>>

Estudiante --> UC5
@enduml
```

![](./img/Descomposicion_ProgramarSesion.png)

---

## 3. CUN Expandidos

Especificación textual detallada de los 3 casos críticos teniendo en cuenta el flujo normal, flujos alternos y excepciones.

### 3.1 CUN Expandido — Registrarse

| Campo | Detalle |
| :--- | :--- |
| **Caso de uso** | Registrarse |
| **Actores** | Estudiante, Tutor |
| **HU relacionada** | HU-001, HU-002 |
| **Precondiciones** | El usuario no tiene una cuenta previa con el mismo correo o carnet. |
| **Flujo normal** | 1. El usuario selecciona "Registrarse".<br>2. El sistema muestra el formulario correspondiente a su rol.<br>3. El usuario completa sus datos personales y credenciales.<br>4. El sistema valida el formato de la contraseña.<br>5. El sistema valida que correo y carnet no estén duplicados.<br>6. El sistema encripta la contraseña.<br>7. El sistema crea el registro con estado "Pendiente de aprobación".<br>8. El sistema muestra un mensaje de confirmación. |
| **Flujos alternos** | A1. Si el rol es Tutor, el sistema exige la fotografía como campo obligatorio antes de continuar al paso 4. |
| **Excepciones** | E1. Si la contraseña no cumple el formato requerido, el sistema muestra el error específico y no avanza (retorna al paso 3).<br>E2. Si el correo o carnet ya existen, el sistema muestra un mensaje de duplicado y no crea el registro. |
| **Postcondiciones** | El usuario queda registrado con estado "Pendiente de aprobación" y no puede iniciar sesión hasta ser aprobado. |

### 3.2 CUN Expandido — Iniciar Sesión

| Campo | Detalle |
| :--- | :--- |
| **Caso de uso** | Iniciar Sesión |
| **Actores** | Estudiante, Tutor, Administrador |
| **HU relacionada** | HU-003, HU-004, HU-005 |
| **Precondiciones** | El usuario cuenta con una cuenta registrada. |
| **Flujo normal** | 1. El usuario ingresa correo y contraseña.<br>2. El sistema valida las credenciales contra la base de datos.<br>3. El sistema verifica el estado de aprobación del usuario.<br>4. Si es Estudiante o Tutor aprobado, el sistema redirige a su página principal.<br>5. Si es Administrador, el sistema redirige a la pantalla de segundo factor (2FA). |
| **Flujos alternos** | A1. (Solo Administrador) El sistema solicita subir el archivo `auth2-ayd1.txt`; si la contraseña encriptada del archivo coincide con la almacenada, se concede acceso al panel principal. |
| **Excepciones** | E1. Si las credenciales son incorrectas, el sistema muestra un mensaje de error específico y no inicia sesión.<br>E2. Si el usuario está "Pendiente de aprobación", el sistema impide el acceso y lo indica claramente.<br>E3. (Administrador) Si el archivo del segundo factor no es válido o no coincide, el sistema deniega el acceso al panel. |
| **Postcondiciones** | El usuario queda autenticado y redirigido a la vista correspondiente a su rol. |

### 3.3 CUN Expandido — Programar Sesión

| Campo | Detalle |
| :--- | :--- |
| **Caso de uso** | Programar Sesión |
| **Actores** | Estudiante |
| **HU relacionada** | HU-006, HU-007, HU-008, HU-009 |
| **Precondiciones** | El estudiante ha iniciado sesión y existe al menos un tutor aprobado. |
| **Flujo normal** | 1. El estudiante busca o filtra tutores disponibles.<br>2. El estudiante selecciona un tutor y consulta su disponibilidad filtrando por fecha.<br>3. El estudiante indica fecha, hora, materia y motivo de la sesión.<br>4. El sistema valida que la fecha/hora esté dentro del horario del tutor y sin traslapes.<br>5. El sistema confirma la sesión con estado "Pendiente". |
| **Flujos alternos** | A1. El estudiante puede aplicar múltiples filtros de búsqueda (materia, experiencia, sexo, edad, universidad) antes de seleccionar tutor. |
| **Excepciones** | E1. Si la fecha seleccionada no está dentro de los días de atención del tutor, el sistema lo indica y no permite continuar.<br>E2. Si el horario ya está ocupado (traslape con otra sesión del tutor o del estudiante), el sistema muestra un mensaje claro y no genera la sesión.<br>E3. Si el estudiante ya tiene una sesión activa con ese mismo tutor, el sistema lo impide. |
| **Postcondiciones** | La sesión queda registrada con estado "Pendiente" y visible en la lista de sesiones activas del estudiante y en la lista de sesiones pendientes del tutor. |