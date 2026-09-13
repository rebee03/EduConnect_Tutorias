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


## 4. Consistencia y estándares


## 5. Prevención de errores


## 6. Reconocimiento antes que memorización


## 7. Flexibilidad y eficiencia


## 8. Diseño estético y minimalista


## 9. Ayuda al usuario a reconocer, diagnosticar y recuperarse de errores


## 10. Ayuda y documentación accesible

