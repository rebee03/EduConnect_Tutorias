# Documentación y Especificación del Prototipo — EduConnect

**Documento:** Especificación Técnica y Funcional del Prototipo de Interfaz de Usuario en Stitch  
**Sistema:** EduConnect.   
**Fase:** Fase 2 — Análisis y Diseño de Sistemas 1  
**Ubicación del Documento:** `docs/prototipo/prototipo.md`  
**Directorio de Recursos Visuales:** `docs/prototipo/imgs/`  

---

## 1. Introducción

El presente documento detalla la arquitectura de información, los componentes de interfaz, las interacciones y los flujos de usuario plasmados en los **prototipos de alta fidelidad** del sistema **EduConnect**. 

---

## 2. Sistema de Diseño Visual (Design System)

Para asegurar la coherencia visual a lo largo de todos los módulos, se implementó un sistema de diseño institucional moderno, limpio y con una estética universitaria de alta confiabilidad:

| Elemento | Especificación Técnica | Aplicación en la Interfaz |
| :--- | :--- | :--- |
| **Color Primario** | Azul Índigo Institucional (`#3B49DF` / `#4F46E5`) | Acciones principales, botones de envío, navegación activa y cabeceras de módulos clave. |
| **Color Secundario / Gobernanza** | Púrpura Imperial (`#7C3AED` / `#6D28D9`) | Módulo de administración, autenticación de doble factor (2FA) y badges de directivos. |
| **Color Éxito / Validez** | Verde Esmeralda (`#10B981` / `#059669`) | Horarios libres, verificación de documentos probatorios, sesiones confirmadas y sincronización sin traslapes. |
| **Color Advertencia / Pendiente** | Ámbar Cálido (`#F59E0B` / `#D97706`) | Sesiones pendientes de confirmación, usuarios en auditoría y alertas operativas. |
| **Color Peligro / Ocupado** | Coral Carmesí (`#EF4444` / `#DC2626`) | Horarios ocupados en agenda, rechazo de solicitudes y cancelación de citas. |
| **Superficies y Fondos** | Blanco Puro (`#FFFFFF`) / Slate Suave (`#F8FAFC` / `#EEF2FF`) | Contenedores de tarjetas, modales y fondos con bajo contraste para reducir fatiga visual. |
| **Tipografía** | Sans-Serif Moderna (Inter / Outfit / SF Pro) | Legibilidad optimizada, escala de títulos con peso semibold/bold y metadatos en 12–14px. |
| **Elevación y Bordes** | Sombras suaves (`0 10px 25px -5px rgba(0,0,0,0.06)`) y `border-radius: 12px – 16px` | Tarjetas flotantes sobre el fondo, segmentación limpia sin saturación de líneas divisorias. |

---



## 5. Especificación Técnica Pantalla por Pantalla


### 5.1. Pantalla 1: Acceso y Portal de Bienvenida

Esta vista es el punto de entrada oficial a la red académica. Su diseño combina credibilidad institucional con acceso ágil según el perfil del usuario.

![01 - Login Oficial EduConnect](./imgs/01-login.png)


---

### 5.2. Pantalla 2: Validación Criptográfica en Dos Factores (2FA) para Administrador 

Acceso restringido para el personal de tutoria y estudiantes. Se despliega mediante una ventana modal con fondo desenfocado (*glassmorphism/backdrop-blur*) tras solicitar acceso administrativo.

![02 - Validación de Llave 2FA](./imgs/02-login-admin.png)


---

### 5.3. Pantalla 3: Registro de Estudiante 

Formulario para la incorporación de estudiantes , integrando la captura de datos académicos.
![03 - Registro de Estudiante](./imgs/03-registro-estudiante.png)


---

### 5.4. Pantalla 4: Registro y Acreditación de Tutor Académico 

Formulario integral diseñado para que los tutores postulen sus credenciales académicas, especialidad y disponibilidad.

![04 - Registro de Tutor Académico](./imgs/04-registro-tutor.png)


---

### 5.5. Pantalla 5: Portal Principal del Estudiante 

Dashboard principal del estudiante una vez autenticado y validado por la institución. Ofrece un panorama claro de sus tutorías programadas y plan de estudio asignado por sus tutores.

![05 - Panel Principal del Estudiante](./imgs/05-panel-estudiante.png)



---

### 5.6. Pantalla 6: Agendamiento y Validación de Horarios 

Flujo crítico de reserva de tutoría. Se presenta como una ventana modal sobre el catálogo de tutores, integrando la matriz semanal de disponibilidad del tutor y validando en tiempo real que no existan conflictos de horario.

![05.1 - Modal de Agendamiento y Reserva](./imgs/05.1-crear-sesion.png)


---

### 5.7. Pantalla 7: Portal del Tutor 

Portal para el tutor acreditado. Facilita el seguimiento de su rendimiento académico, la gestión de su disponibilidad horaria y el historial de sesiones emitidas.

![06 - Panel del Tutor](./imgs/06-panel-tutor.png)


---

### 5.8. Pantalla 8: Panel Administrativo 

para el administrador de la plataforma educativa. 

![07 - Consola de Gobernanza y Auditoría](./imgs/07-panel-administrador.png)



---
