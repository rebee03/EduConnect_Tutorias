# Requerimientos de Restricción — EduConnect (Fase 2)

---

## 1. Definición y Marco Conceptual

### ¿Qué es un Requerimiento No Funcional (RNF)?
Los **Requerimientos No Funcionales (RNF)** especifican criterios de calidad, restricciones técnicas, condiciones operativas y límites bajo los cuales el sistema debe funcionar. Se dividen en dos grandes vertientes:
1. **Requerimientos de Restricción (RR):** Imponen límites, directrices obligatorias y fronteras de diseño que el equipo no puede quebrantar.
2. **Requerimientos de Calidad (EAC):** Definen el nivel de excelencia o desempeño que debe exhibir el sistema, evaluados mediante escenarios medibles.

### ¿Qué abarca un RNF de Restricción (RR)?
Un **Requerimiento de Restricción (RR)** (denominado también Driver de Restricción) describe una condición o frontera innegociable originada por decisiones técnicas, marcos legales, políticas organizacionales, límites presupuestarios o especificaciones de interfaz externa:
- **Restricciones Tecnológicas:** Lenguajes, motores de base de datos, frameworks, contenedores y protocolos obligatorios.
- **Restricciones Normativas y Legales:** Regulaciones institucionales, rúbricas académicas, políticas de privacidad y derechos de autor.
- **Restricciones Operativas:** Reglas inmutables del ciclo de vida de los datos, flujos de trabajo cerrados y horarios de operación.
- **Restricciones de Interfaz:** Formatos rígidos de intercambio (JSON, PDF), visores específicos y normas de interacción visual.
- **Restricciones de Presupuesto y Organizacionales:** Costos de infraestructura, convenciones de control de versiones y metodologías ágiles de trabajo.

---

## 2. Plantilla Estándar para Redacción de RR

> | Campo | Contenido esperado |
> | :--- | :--- |
> | **ID** | Código único en formato `RR-X` |
> | **Descripción** | Límite o condición obligatoria que el sistema debe respetar |
> | **Justificación** | Motivo técnico, legal, organizacional, de interfaz o de presupuesto |
> | **Categoría** | `Tecnológica`, `Legal / Normativa`, `Operativa`, `Interfaz` o `Presupuesto / Organizacional` |
> | **Impacto** | Consecuencias directas en la arquitectura, desarrollo, pruebas o despliegue |

### Aclaraciones Didácticas
1. Un **RR no describe una funcionalidad**; describe una **frontera que no se puede romper**.
2. Un RR bien escrito es **verificable y no ambiguo**.
3. Si una frase responde a *"qué debe hacer el sistema"*, es un **Requerimiento Funcional (RF)** y no un RR.

---

## 3. Matriz Consolidada de Restricciones del Proyecto

| Categoría | Rango de IDs | Cantidad | Descripción General |
| :--- | :---: | :---: | :--- |
| **Restricciones Tecnológicas** | RR-1 a RR-13 | 13 | Stack Node.js, Express, React, Vite, PostgreSQL 15, Docker Compose, Mailhog, JWT, bcrypt, Jest, Cypress y CI/CD. |
| **Restricciones Normativas y Legales** | RR-14 a RR-18 | 5 | Rúbricas del curso USAC AYD1, honestidad académica, inmutabilidad de llaves naturales y confidencialidad. |
| **Restricciones Operativas** | RR-19 a RR-25 | 7 | PDFs máximo 5 MB, 2FA con archivo `auth2-ayd1.txt`, token de 24h, exclusividad de sesiones atendidas y anti-traslape. |
| **Restricciones de Interfaz** | RR-26 a RR-29 | 4 | Respuestas en JSON estricto, visor PDF embebido en navegador, Tailwind CSS responsivo y modales de confirmación. |
| **Restricciones de Presupuesto y Organizacionales** | RR-30 a RR-32 | 3 | Costo cero de infraestructura (entorno local reproducible), flujo Gitflow y metodología Scrumban con Trello. |
| **TOTAL CONSOLIDADO** | **RR-1 a RR-32** | **32** | Restricciones arquitectónicas, normativas y operativas de la Fase 2. |

---

## RESTRICCIONES TECNOLÓGICAS

**RR-1**  
**Descripción:** El sistema debe utilizar exclusivamente PostgreSQL versión 15 (imagen `postgres:15-alpine`) como motor de base de datos relacional.  
**Justificación:** Estándar técnico institucional adoptado en la Fase 1 y Fase 2 para garantizar soporte ACID, consultas agregadas y restricciones relacionales estrictas.  
**Categoría:** Tecnológica  
**Impacto:** Todo el almacenamiento persistente debe estructurarse mediante tablas relacionales SQL, claves foráneas e índices; no se permite el uso de bases de datos NoSQL sin rediseñar por completo la capa de servicios.

**RR-2**  
**Descripción:** El backend del sistema debe implementarse en Node.js (versión 18+ LTS) utilizando el framework Express.  
**Justificación:** Requisito de arquitectura orientada a servicios desacoplados para la construcción de una API REST modular y liviana.  
**Categoría:** Tecnológica  
**Impacto:** La lógica de negocio, middlewares, controladores y enrutamiento deben apegarse al ecosistema de paquetes de npm compatibles con Node.js 18+.

**RR-3**  
**Descripción:** El frontend debe desarrollarse como una Single Page Application (SPA) utilizando React 18, Vite, TypeScript y Tailwind CSS bajo el patrón Feature-Sliced Design (FSD).  
**Justificación:** Garantizar una experiencia de usuario rápida, modular y libre de recargas completas de página, con tipado estático y estilos predecibles.  
**Categoría:** Tecnológica  
**Impacto:** Queda restringido el renderizado del lado del servidor (SSR) tradicional con plantillas; la interfaz debe consumir exclusivamente los endpoints de la API REST mediante llamadas asíncronas (Axios).

**RR-4**  
**Descripción:** La solución completa (base de datos, backend, frontend y servidor SMTP) debe orquestarse y desplegarse mediante contenedores Docker y `docker-compose` (v2).  
**Justificación:** Especificación obligatoria del enunciado del proyecto para garantizar reproducibilidad exacta del entorno entre máquinas de desarrollo, pruebas y evaluación docente.  
**Categoría:** Tecnológica  
**Impacto:** Se deben mantener y actualizar los archivos `Dockerfile` y `docker-compose.yml`, prohibiendo configuraciones dependientes del sistema operativo anfitrión.

**RR-5**  
**Descripción:** El almacenamiento de archivos subidos (fotografías de perfil, documentos PDF y archivos 2FA) debe gestionarse en el sistema de archivos local mediante el volumen montado `./backend/uploads:/app/uploads`.  
**Justificación:** Preservar la simplicidad del entorno académico local, evitando dependencias con servicios externos de pago en la nube (ej. AWS S3 o Google Cloud Storage).  
**Categoría:** Tecnológica  
**Impacto:** El backend debe administrar rutas relativas persistidas en base de datos y controlar la concurrencia de lectura y escritura en el volumen local.

**RR-6**  
**Descripción:** El envío de correos electrónicos transaccionales debe utilizar un servidor SMTP local emulado mediante Mailhog (`mailhog/mailhog:latest`, puerto 1025 SMTP y puerto 8025 Web).  
**Justificación:** Permitir pruebas exhaustivas de notificación sin riesgo de emitir spam, sin necesidad de credenciales de un proveedor comercial y facilitando la inspección visual en desarrollo.  
**Categoría:** Tecnológica  
**Impacto:** La configuración de Nodemailer debe apuntar internamente al contenedor `mailhog:1025` dentro de la red privada de Docker.

**RR-7**  
**Descripción:** Las contraseñas de todos los roles de usuario deben almacenarse de forma unidireccional utilizando el algoritmo `bcrypt` con un factor de costo mínimo de 10.  
**Justificación:** Estándar criptográfico obligatorio de la industria para mitigar ataques de diccionario y ataques de tablas rainbow ante posibles filtraciones de datos.  
**Categoría:** Tecnológica  
**Impacto:** Queda terminantemente prohibido almacenar o comparar credenciales en texto plano o con algoritmos obsoletos como MD5 o SHA-1.

**RR-8**  
**Descripción:** El mecanismo de sesión y autorización debe gestionarse mediante JSON Web Tokens (JWT) firmados criptográficamente con una clave secreta (`JWT_SECRET`) y una vigencia máxima de 8 horas.  
**Justificación:** Implementar un esquema de autenticación sin estado (stateless) acorde a los principios REST.  
**Categoría:** Tecnológica  
**Impacto:** El cliente frontend debe almacenar el token JWT e incluirlo en la cabecera `Authorization: Bearer <token>` de cada petición HTTP protegida.

**RR-9**  
**Descripción:** La generación dinámica de constancias de planes de estudio y reportes analíticos en formato PDF debe realizarse en el backend mediante la librería `pdfkit`.  
**Justificación:** Herramienta nativa de Node.js que genera documentos PDF directamente en flujo de bytes (stream), sin requerir navegadores headless pesados (Puppeteer/Playwright).  
**Categoría:** Tecnológica  
**Impacto:** Todo diseño de documento oficial debe programarse con primitivas vectoriales de `pdfkit` (posicionamiento de texto, membrete, tablas dinámicas y firmas).

**RR-10**  
**Descripción:** La exportación de datos tabulares a hojas de cálculo debe realizarse obligatoriamente en formato OpenXML `.xlsx` utilizando la librería `exceljs`.  
**Justificación:** Estandarizar la entrega de reportes administrativos en un formato ampliamente compatible con Microsoft Excel, Google Sheets y LibreOffice Calc.  
**Categoría:** Tecnológica  
**Impacto:** El backend debe procesar los datos de sesión y métricas estructurando celdas, estilos de encabezado y anchos de columna antes de transmitir la descarga.

**RR-11**  
**Descripción:** Las pruebas unitarias de la capa de servicios y utilidades del backend deben implementarse en Jest (versión 29) utilizando aislamiento completo mediante mocks (sin conexión a base de datos real).  
**Justificación:** Garantizar pruebas determinísticas y de ejecución ultrarrápida que puedan correr en cualquier entorno sin dependencias externas.  
**Categoría:** Tecnológica  
**Impacto:** Se deben mockear las funciones de `db.query` y servicios de notificación, estructurando los casos bajo el patrón Arrange-Act-Assert.

**RR-12**  
**Descripción:** Las pruebas de integración y extremo a extremo (E2E) de la interfaz de usuario deben desarrollarse y ejecutarse mediante el framework Cypress.  
**Justificación:** Requerimiento específico de aseguramiento de calidad de la Fase 2 para validar flujos críticos sobre un navegador web real.  
**Categoría:** Tecnológica  
**Impacto:** Se deben mantener suites de pruebas automatizadas que interactúen con los elementos visuales del DOM (selectores descriptivos, formularios y aserciones de navegación).

**RR-13**  
**Descripción:** El repositorio debe integrar un flujo automatizado de CI/CD mediante GitHub Actions estructurado en fases de Build, Test (Jest) y Deploy de verificación.  
**Justificación:** Automatizar el control de calidad previo a la integración de ramas al tronco principal del proyecto.  
**Categoría:** Tecnológica  
**Impacto:** Cualquier fallo en las pruebas unitarias o compilación de código cancela de forma inmediata el pipeline, impidiendo la fusión de código defectuoso.

---

## RESTRICCIONES NORMATIVAS Y LEGALES

**RR-14**  
**Descripción:** El sistema debe apegarse estrictamente a los lineamientos, rúbricas de evaluación, requerimientos funcionales y fechas de entrega del curso Análisis y Diseño de Sistemas 1 (Facultad de Ingeniería, USAC).  
**Justificación:** Es el marco académico contractual que rige la evaluación del proyecto de software.  
**Categoría:** Legal / Normativa  
**Impacto:** El alcance de las entregas y la documentación técnica deben coincidir con la ponderación exigida por la cátedra en cada sprint.

**RR-15**  
**Descripción:** Todo el código fuente, la documentación técnica y las suites de pruebas deben ser de autoría propia y exclusiva del Grupo 5, observando las políticas de honestidad académica de la USAC.  
**Justificación:** Evitar sanciones disciplinarias académicas y anulación de ponderación por plagio o copias no autorizadas.  
**Categoría:** Legal / Normativa  
**Impacto:** No se permite reutilizar código de otros equipos o repositorios sin la debida justificación o atribución de librerías de código abierto permitidas.

**RR-16**  
**Descripción:** Ninguna información sensible (contraseñas en texto plano, hashes criptográficos, tokens JWT revocados o llaves maestras) debe registrarse en logs del servidor ni exponerse en respuestas de la API.  
**Justificación:** Cumplimiento de las buenas prácticas de seguridad de la información y protección de la privacidad de los usuarios.  
**Categoría:** Legal / Normativa  
**Impacto:** Los serializadores de usuarios deben excluir explícitamente el campo `contrasena_hash` antes de retornar cualquier payload JSON al cliente.

**RR-17**  
**Descripción:** Los identificadores naturales de los usuarios (carnet universitario y correo electrónico institucional) no pueden ser modificados por el usuario tras su aprobación.  
**Justificación:** Preservar la inmutabilidad de la identidad académica y evitar suplantaciones o inconsistencias en los registros de auditoría.  
**Categoría:** Legal / Normativa  
**Impacto:** La interfaz de edición de perfil debe inhabilitar de forma permanente los campos de correo y carnet, permitiendo únicamente modificaciones mediante intervención administrativa justificada.

**RR-18**  
**Descripción:** Todos los reportes disciplinarios y registros de auditoría generados entre tutores y estudiantes deben conservarse permanentemente en la base de datos (prohibición de borrado físico / hard-delete).  
**Justificación:** Garantizar la trazabilidad legal y administrativa ante investigaciones por faltas de conducta o negligencia académica.  
**Categoría:** Legal / Normativa  
**Impacto:** La resolución de denuncias debe limitarse a transiciones de estado (`resuelto`, `desestimado`), conservando el expediente completo y la justificación histórica.

---

## RESTRICCIONES OPERATIVAS

**RR-19**  
**Descripción:** Los documentos adjuntos de acreditación durante el registro (Carnet escaneado para estudiantes y CV para tutores) deben aceptarse únicamente en formato PDF (`application/pdf`) y con tamaño no mayor a 5 MB.  
**Justificación:** Estandarizar la recepción documental y evitar la saturación del espacio de almacenamiento del servidor con archivos multimedia pesados o formatos no auditables.  
**Categoría:** Operativa  
**Impacto:** El middleware de carga (`Multer`) y el validador frontend deben rechazar inmediatamente archivos con extensiones distintas a `.pdf` o que excedan los 5,242,880 bytes.

**RR-20**  
**Descripción:** El acceso del Administrador debe requerir obligatoriamente la carga del archivo de seguridad `auth2-ayd1.txt` para validar el segundo factor de autenticación (2FA).  
**Justificación:** Requerimiento específico de seguridad de la Fase 1 y Fase 2 para blindar el panel de administración contra ataques de robo de credenciales maestras.  
**Categoría:** Operativa  
**Impacto:** El acceso al dashboard administrativo queda bloqueado hasta que el archivo sea procesado y su hash validado contra la base de datos en una ventana máxima de 10 minutos post-1FA.

**RR-21**  
**Descripción:** El token de verificación de primer acceso despachado por correo electrónico al registrarse o aprobarse una cuenta debe tener una vigencia temporal máxima de 24 horas.  
**Justificación:** Mitigar el riesgo de secuestro de tokens abandonados y forzar la activación oportuna de la cuenta por parte del usuario.  
**Categoría:** Operativa  
**Impacto:** El backend debe comparar la fecha actual contra `token_expiracion`; si el tiempo transcurrido es mayor a 24 horas, la activación debe ser rechazada y requerir una renovación de token.

**RR-22**  
**Descripción:** El sistema debe impedir el inicio de sesión a cualquier usuario cuyo estado en la plataforma sea diferente a `aprobado` (`pendiente`, `rechazado` o `inactivo`).  
**Justificación:** Garantizar que únicamente usuarios validados por la administración y que no posean sanciones disciplinarias vigentes puedan operar en la plataforma.  
**Categoría:** Operativa  
**Impacto:** El endpoint de autenticación debe verificar el campo `estado_aprobacion` tras validar la contraseña y denegar el acceso con código HTTP 403 y mensaje explicativo.

**RR-23**  
**Descripción:** Las acciones de calificación en estrellas (0 a 5), registro de planes de estudio y emisión de reportes disciplinarios se restringen exclusivamente a sesiones de tutoría con estado `atendida`.  
**Justificación:** Asegurar que las valoraciones académicas y disciplinarias se sustenten únicamente sobre servicios de tutoría efectivamente prestados.  
**Categoría:** Operativa  
**Impacto:** La base de datos y la capa de servicios deben validar el estado de la sesión antes de permitir la inserción en las tablas `planes_estudio`, `calificaciones_sesion`, `calificaciones_estudiante`, `reportes_tutores` o `reportes_estudiantes`.

**RR-24**  
**Descripción:** El agendamiento de tutorías debe someterse al algoritmo determinístico anti-traslape $\max(\text{inicioA}, \text{inicioB}) < \min(\text{finA}, \text{finB})$, prohibiendo cualquier reservación con solapamiento de horario para el tutor o el estudiante.  
**Justificación:** Garantizar la integridad de las agendas académicas y evitar conflictos de horario en la prestación de las tutorías.  
**Categoría:** Operativa  
**Impacto:** Todo intento de reserva que intersecte una franja ocupada debe ser abortado de inmediato con un código HTTP 400 Bad Request y mensaje de conflicto.

**RR-25**  
**Descripción:** Las acciones administrativas críticas (rechazo de solicitud de registro, cancelación de tutoría por tutor y baja definitiva de usuario) deben exigir obligatoriamente una justificación textual explicativa.  
**Justificación:** Mantener la rendición de cuentas, la transparencia institucional y suministrar información clara al usuario afectado.  
**Categoría:** Operativa  
**Impacto:** Los endpoints correspondientes deben validar que el campo `motivo` o `justificacion` no esté vacío y contenga una longitud mínima antes de procesar el cambio de estado.

---

## RESTRICCIONES DE INTERFAZ

**RR-26**  
**Descripción:** Todas las comunicaciones de la API REST deben estructurarse exclusivamente en formato JSON (`application/json`) con códigos de estado HTTP semánticos y métodos HTTP adecuados (GET para consultas, POST para creaciones, PATCH/PUT para modificaciones).  
**Justificación:** Asegurar interoperabilidad, desacoplamiento y consistencia en el intercambio de datos entre cliente y servidor.  
**Categoría:** Interfaz  
**Impacto:** El servidor debe configurar la cabecera `Content-Type: application/json` en todas sus respuestas y responder con payloads de error estandarizados `{"error": "...", "message": "..."}`.

**RR-27**  
**Descripción:** La auditoría y revisión de documentos adjuntos (Carnet y CV) en el panel del Administrador debe realizarse mediante un visor de PDF integrado en el navegador web, sin obligar al administrador a descargar archivos externos.  
**Justificación:** Agilizar el flujo de aprobación administrativa y evitar la descarga innecesaria de archivos personales a las computadoras locales.  
**Categoría:** Interfaz  
**Impacto:** El frontend debe implementar un componente contenedor que consuma la ruta estática del archivo PDF servido por el backend en `/uploads/profiles/`.

**RR-28**  
**Descripción:** La interfaz gráfica de usuario debe diseñarse con enfoque responsivo mediante Tailwind CSS, garantizando compatibilidad operativa en resoluciones de escritorio (mínimo 1024x768) y pantallas móviles (mínimo 375x667).  
**Justificación:** Permitir que estudiantes y tutores puedan consultar agendas, calificar y recibir notificaciones desde dispositivos móviles o laptops.  
**Categoría:** Interfaz  
**Impacto:** Los componentes visuales (tablas, barras de navegación, formularios modales y catálogos de tarjetas) deben incluir clases de adaptación para breakpoints móviles (`sm:`, `md:`, `lg:`).

**RR-29**  
**Descripción:** Todas las acciones destructivas o de alto impacto (cancelación de sesiones, descarte de denuncias o baja de cuentas) deben desplegar un diálogo modal de confirmación con opciones de confirmación y cancelación explícitas.  
**Justificación:** Cumplimiento de la heurística de usabilidad de Nielsen sobre "Control y libertad del usuario" y prevención de errores humanos involuntarios.  
**Categoría:** Interfaz  
**Impacto:** No se permite ejecutar mutaciones de estado irreversibles mediante clics directos no confirmados en la interfaz de usuario.

---

## RESTRICCIONES DE PRESUPUESTO Y ORGANIZACIONALES

**RR-30**  
**Descripción:** El sistema debe operar con costo financiero cero en infraestructura, desplegándose de manera autosuficiente en computadoras personales de los integrantes sin recurrir a servicios en la nube de pago.  
**Justificación:** Restricción económica inherente al entorno académico del proyecto de equipo universitario.  
**Categoría:** Presupuesto / Organizacional  
**Impacto:** Todo servicio (PostgreSQL, Express, Vite, Mailhog) debe ser liviano, contenerizado y capaz de ejecutarse dentro de los límites de memoria RAM (mínimo 8 GB) y procesador de laptops convencionales.

**RR-31**  
**Descripción:** La gestión del proyecto debe regirse obligatoriamente bajo el marco ágil Scrumban (Scrum + Kanban), respaldado mediante tablero visual de Trello y documentación de ceremonias (Dailies, Sprint Planning y Sprint Retrospective).  
**Justificación:** Requisito de evaluación de competencias de gestión ágil de proyectos exigido por el departamento de sistemas de la USAC.  
**Categoría:** Presupuesto / Organizacional  
**Impacto:** Las tareas técnicas de cada integrante deben registrarse en tarjetas de Trello asociadas a historias de usuario y seguir las columnas de estado del flujo de trabajo.

**RR-32**  
**Descripción:** El control de versiones debe seguir el modelo de ramificación Gitflow con ramas de características formateadas obligatoriamente como `feature/<tarea>-<carnet>`.  
**Justificación:** Garantizar trazabilidad individual del trabajo de cada estudiante dentro del equipo y facilitar la revisión del historial por parte de los auxiliares de cátedra.  
**Categoría:** Presupuesto / Organizacional  
**Impacto:** Queda prohibido realizar commits directos a las ramas `develop` o `main`; toda integración debe tramitarse mediante Pull Requests verificados.

---
