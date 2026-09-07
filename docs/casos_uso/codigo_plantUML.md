# Codigo PlantUML
PlantUML es un lenguaje de marcado que permite crear diagramas a partir de texto. En este caso, el presente archivo es para los codigos de los diagramas de casos de uso, que se encuentran en esta misma carpeta `docs/casos_uso/`.


## 0.1 Core del Negocio

```
@startuml Core_Negocio
left to right direction
skinparam usecase {
  BackgroundColor White
  BorderColor Black
}

actor Estudiante
actor Tutor
actor Administrador

usecase "Sistema de Gestión de\nTutorías Académicas\n(EduConnect)" as CORE

Estudiante --> CORE
Tutor --> CORE
Administrador --> CORE
@enduml
```

## 0.2 Primera Descomposición

```
@startuml Primera_Descomposicion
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

## 0.3 CUN Expandidos

### 0.3.1 Descomposición de "Registrarse"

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

### 0.3.2 Descomposición de "Iniciar Sesión"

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

### 0.3.3 Descomposición de "Programar Sesión"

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