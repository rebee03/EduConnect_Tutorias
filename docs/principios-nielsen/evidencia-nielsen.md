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


## 3. Control y libertad del usuario


## 4. Consistencia y estándares


## 5. Prevención de errores


## 6. Reconocimiento antes que memorización


## 7. Flexibilidad y eficiencia


## 8. Diseño estético y minimalista


## 9. Ayuda al usuario a reconocer, diagnosticar y recuperarse de errores


## 10. Ayuda y documentación accesible

