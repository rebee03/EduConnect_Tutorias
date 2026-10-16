# Documentación de Pruebas End-to-End - Proyecto Fase 2

Pruebas end-to-end ejecutadas con Cypress para validar flujos completos de la aplicación.

**Ubicación:** `docs/pruebas-e2e/documentacion-e2e.md`

---

## Prueba 1: Verificación Carga de la Pagina.

**Código:** [01-login-elementos.cy.ts](frontend/cypress/e2e/01-login-elementos.cy.ts)

**Descripción:**
Valida que la pagina de inicio carga correctamente desde la URL base. Verifica que los elementos principales  sean el logo, correo, contraseña y botón de iniciar sesión.

**Captura de ejecución:**
![Smoke Test Ejecución](./imgs/01-test-e2e.png)

---

## Prueba 2: Prueba de Autenticación - Todos los Usuarios.

**Código:** [02-autenticacion.cy.ts](frontend/cypress/e2e/02-autenticacion.cy.ts)

**Descripción:**
Inicia sesión correctamente con un usuario estudiante, tutor y administrador valida que el token se almacene y navega a la pantalla principal.
Tambien valida cuando se ingresan credenciales invalidas.

**Captura de ejecución:** El estudiante debe iniciar sesión correctamente.
![Smoke Test Ejecución](./imgs/02.1-testing-e2e.png)


**Captura de ejecución:** El tutor debe iniciar sesión correctamente.
![Smoke Test Ejecución](./imgs/02.2-testing-e2e.png)


**Captura de ejecución:** El admin debe iniciar sesión correctamente.
![Smoke Test Ejecución](./imgs/02.3-testing-e2e.png)

**Captura de ejecución:** Debe mostrar mensaje de error al ingresar credenciales invalidas.
![Smoke Test Ejecución](./imgs/02.4-testing-e2e.png)

---


## Prueba 3: Pruebas en portal Estudiante - mostrar el historial de sesiones correctamente y calificar sesion correctamente.

**Código:** [03-historial-sesiones.cy.ts](frontend/cypress/e2e/03-historial-sesiones.cy.ts)

**Descripción:**
Prueba que se muestre correctamente el historial de sesiones correctamente y tambien se prueba un flujo real de negocio el estudiante califica la sesión de un tutor.

**Captura de ejecución:** Se muestra el historial correctamente.
![Smoke Test Ejecución](./imgs/03.1-testing-e2e.png)

**Captura de ejecución:** Calificación de tutor.
![Smoke Test Ejecución](./imgs/03.2-testing-e2e.png)


---


## Prueba 4: Pruebas en portal Tutor - flujo Atender sesion, flujo calificar estudiante y flujo reportar estudiante y validar error campos obligatorios.

**Código:** [04-tutor-sesiones.cy.ts](frontend/cypress/e2e/04-tutor-sesiones.cy.ts)

**Descripción:**
Se prueba el flujo real de atender sesión selecciona atender y llena el formulario de atención y lo guarda.
También entra al panel de tutor y selecciona sesiones, historial de sesiones, califica al estudiante y le agrega un comentario y por último reporta un estudiante y le agrega una descripción. Como tambien valida que se muestren los mensajes de error al intentar guardar cuando falta completar algun campo obligatorio.

**Captura de ejecución:** Atender sesión.
![Smoke Test Ejecución](./imgs/04.1-testing-e2e.png) 

**Captura de ejecución:** Calificar estudiante.
![Smoke Test Ejecución](./imgs/04.2-testing-e2e.png)

**Captura de ejecución:** Reportar estudiante.
![Smoke Test Ejecución](./imgs/04.3-testing-e2e.png)

**Captura de ejecución:** Validar campos obligatorios.
![Smoke Test Ejecución](./imgs/04.4-testing-e2e.png)

---
## Prueba 5:Pruebas flujos en Portal de Administración

**Código:** [05-admin-gestion.cy.ts](frontend/cypress/e2e/05-admin-gestion.cy.ts)

**Descripción:**
Se prueban flujos ingresa al portal de administración y luego se dirige a la tabla de solicitudes para aprobar y rechazar solicitudes. Tambien para dar de baja a un usuario. Como tambien valida que se muestren los mensajes de error al intentar guardar cuando falta completar algun campo obligatorio.

**Captura de ejecución:** Aprobar solicitud.
![Smoke Test Ejecución](./imgs/05.1-testing-e2e.png)

**Captura de ejecución:** Rechazar solicitud.
![Smoke Test Ejecución](./imgs/05.2-testing-e2e.png)

**Captura de ejecución:** Dar de baja usuario.
![Smoke Test Ejecución](./imgs/05.3-testing-e2e.png)

**Captura de ejecución:** validar campos obligatorios en rechazar solicitud.
![Smoke Test Ejecución](./imgs/05.4-testing-e2e.png)

---
## Resumen

| Numero | Archivo | Test | Tipo |
|--------|---------|------|------|
| 1 | 01-login-elementos.cy.ts | Carga de inicio de la app. | Smoke |
| 2 | 02-autenticacion.cy.ts | Prueba de Autenticación. | Login |
| 3 | 03-historial-sesiones.cy.ts | Mostrar historial y Calificar Tutor | Flujo |
| 4 | 04-tutor-sesiones.cy.ts |Pruebas en Portal Tutor | Flujo |
| 5 | 05-admin-gestion.cy.ts |Pruebas en Portal Administrador | Flujo |

---


## Ejecución

Desde el directorio `/frontend`:

```bash
# Modo gráfico (desarrollo/visualización)
npm run cypress:open
```


