# Evidencia de Aplicación - Principios de Nielsen

Este documento contiene la justificación y las capturas de evidencia de la aplicación de los principios heurísticos de usabilidad de Jakob Nielsen.

## 1. Visibilidad del estado del sistema
**Justificación:**
El sistema cumple con este principio al proveer retroalimentación inmediata y clara mediante el uso de notificaciones en pantalla (tipo *toast* o alertas). En todo momento el usuario es informado sobre el resultado de las acciones que acaba de realizar. 

Por ejemplo el sistema notifica de forma explícita cuando:
1. Se inicia sesión correctamente.
2. Se supera la primera fase de autenticación y se le indica al usuario el siguiente paso a seguir (subir el archivo 2FA).
3. Se completa la autenticación de doble factor con éxito para acceder al panel de administrador.
4. Se cierra la sesión de manera segura.

Estas confirmaciones visuales evitan la incertidumbre y aseguran que el usuario siempre sepa en qué estado se encuentra dentro del flujo de la aplicación.

**Evidencia:**

![Inicio de sesión exitoso](./assets/primer-principio/inicio-sesion.png)
*Notificación de inicio de sesión exitoso.*

![Fase 1 de 2FA superada](./assets/primer-principio/fase1-admin.png)
*Indicador de estado durante el proceso de autenticación 2FA, informando qué paso sigue.*

![Autenticación 2FA completada](./assets/primer-principio/admin-panel.png)
*Confirmación de acceso exitoso al panel de administración.*

![Cierre de sesión](./assets/primer-principio/cierre-sesion.png)
*Notificación confirmando que la sesión se ha cerrado correctamente.*

## 2. Coincidencia entre el sistema y el mundo real
**Justificación:**
El sistema utiliza conceptos palabras e iconos que resultan familiares para el usuario en lugar de términos internos del sistema. La interfaz incluye iconos  reconocibles que ayudan a identificar rápidamente las acciones a realizar sin tener que leer el texto detenidamente. 

Por ejemplo en la vista de Reportes de Administración:
1. Se utiliza el icono de un **Calendario** para los selectores de fechas.
2. Se utiliza el icono de una **Lupa** para la acción de búsqueda.
3. Se utiliza el icono de un **Borrador/Goma** para limpiar los filtros.
4. Se utilizan iconos de **Documento de Texto (FileText)** y **Hoja de Cálculo (Sheet)** para representar las acciones de exportar a PDF y Excel.

Tambien en la vista de Gestión de Cuentas:
1. Se emplea un **Escudo** en el título principal, evocando seguridad y administración.
2. Se usan un **Reloj**, un **Usuario Verificado** y un **Símbolo de Prohibido** para las pestañas de navegación (reflejando espera, aprobación y rechazo/inactividad respectivamente).
3. Se añaden símbolos universales como la **Marca de Verificación (Check)** para aprobar y la **Equis (X)** para rechazar solicitudes.

Esta correspondencia con objetos del mundo real hace que la interfaz sea más intuitiva y natural para el usuario.

**Evidencia:**

![Filtros y exportación con iconos](./assets/segundo-principio/iconos-reportes.png)
*Uso de iconos del mundo real (calendario, lupa, borrador, documentos) en el sistema de reportes.*

![Gestión de Cuentas con iconos](./assets//segundo-principio/iconos-gestion.png)
*Uso de iconos representativos (escudo, reloj, check, equis) en la gestión de cuentas.*


## 3. Control y libertad del usuario
**Justificación:**
El sistema permite a los usuarios deshacer acciones. Esto provee una salida segura frente a clics accidentales.
Por ejemplo, en la Gestión de Usuarios al dar de baja a un usuario se muestra una alerta con un **contador regresivo** que retrasa la eliminación real y un botón de **Deshacer**. Esto le da al administrador la libertad de cancelar la acción si la inició por error. Adicionalmente al cerrar sesión se presenta un modal de confirmación en lugar de cerrar la sesión de forma inmediata lo cual otorga control total al usuario sobre su permanencia en el sistema.

**Evidencia:**

![Modal de confirmación al cerrar sesión](./assets/tercer-principio/modal-cierre-sesion.png)

*Modal solicitando confirmación al presionar "Cerrar Sesión".*


![Alerta con contador regresivo y botón de Deshacer](./assets/tercer-principio/deshacer-baja-usuario.png)

*Alerta con el contador regresivo y botón de Deshacer en la esquina inferior.*

## 4. Consistencia y estándares
**Justificación:**
El panel de administración sigue convenciones web. Los botones de acciones primarias o positivas (buscar, aprobar) utilizan colores como azul y verde; las acciones de (rechazar, cerrar sesión, descargar PDF) se asocian al color rojo y las acciones secundarias (cancelar, limpiar filtros) usan tonalidades grises.
Esta estandarización reduce la curva de aprendizaje asegurando que el usuario no tenga que adivinar el significado de la paleta de colores o la iconografía, ya que es la misma en toda la plataforma.

**Evidencia:**

![Uso de colores consistentes en Reportes y Usuarios](./assets/cuarto-principio/colores-estandar.png)

*Los botones de acciones primarias utilizan colores azules y verdes; las acciones destructivas se asocian al color rojo; y las acciones secundarias utilizan tonalidades grises.*  

## 5. Prevención de errores
**Justificación:**
El diseño del sistema busca evitar que ocurran errores en lugar de solo reaccionar a ellos.
En la Gestión de Usuarios, antes de ejecutar acciones críticas que cambian el estado del usuario (Aprobar, Rechazar, Dar de baja) el sistema despliega un modal de confirmación preguntando explícitamente "¿Estás seguro de que deseas hacer tal cosa?" e incluye un botón de "Salir" para abortar la acción. Esto previene clics erróneos que podrían afectar el acceso de un usuario.
Adicionalmente, en la vista de Reportes, el campo "Desde" tiene un límite dinámico (`max`) basado en el valor del campo "Hasta", impidiendo físicamente seleccionar días incoherentes. El botón "Buscar" se deshabilita si detecta fechas inválidas, previniendo peticiones erróneas a la base de datos.

**Evidencia:**

![Modal pidiendo confirmación antes de aprobar a un estudiante](./assets/quinto-principio/confirmacion-aprobar.png)

*Modal pidiendo confirmación antes de aprobar a un estudiante, previniendo acciones accidentales.*

![Modal pidiendo confirmación antes de dar de baja a un usuario](./assets/quinto-principio/confirmacion-baja.png)

*Modal de confirmación antes de dar de baja a un usuario, con un claro botón de salir.*


![Botón "Buscar" visualmente apagado por datos erróneos](./assets/quinto-principio/boton-buscar-disabled.png)

*Botón "Buscar" deshabilitado automáticamente al detectar un rango de fechas inválido.*

## 8. Diseño estético y minimalista
**Justificación:**
Las vistas de administración se diseñaron eliminando el ruido visual para enfocar al usuario de mejor manera.
Un ejemplo claro es la vista de Reportes: cuando no hay datos en el rango de fechas seleccionado, la tabla desaparece presentando solo un icono central con un texto de ayuda. Esto mejora la legibilidad comunica el estado de forma amigable y mantiene la interfaz despejada.

**Evidencia:**
![Interfaz limpia mostrando "No hay sesiones" de forma minimalista](./assets/octavo-principio/empty-state-reportes.png)


