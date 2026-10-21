// Estas pruebase utilizan para validar las funcionalidades del portal de administracion.

describe("Pruebas en el portal de administración.", () => {

    it("Prueba de Aprobar Solicitud.", () => {
        //1. se crean los intercept para simular la peticion y respuesta del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/auth/login/2fa').as('verify2FARequest');
        cy.intercept('PATCH', '**/admin/usuarios/*/aprobar', {
            statusCode: 200,
            body: { mensaje: 'Usuario aprobado exitosamente' }
        }).as('aprobarUsuarioRequest');

        //2. Se navega a la pantalla de inicio y se hace login como admin.
        cy.visit("/");
        cy.getByDataCy("email-input").type("admin@educonnect.edu");
        cy.getByDataCy("password-input").type("Admin1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        //2.1 Se valida que el login haya sido exitoso.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. validar form de 2do factor y subir archivo
        cy.getByDataCy("admin-2fa-form").should('be.visible');
        cy.getByDataCy("auth2-file-input").selectFile({
            contents: Cypress.Buffer.from("Segundo2024!"),
            fileName: "auth2-ayd1.txt",
            mimeType: "text/plain",
        });
        cy.getByDataCy("verificar-2fa-btn").click();
        cy.wait('@verify2FARequest').its("response.statusCode").should('eq', 200);

        //4. Validar redirección a /admin
        cy.url().should('include', '/admin');

        //5. se valida que se muestre el panel de administración.
        cy.contains("Panel de Administración").should('be.visible');

        //6. click en aprobar solicitud.
        cy.getByDataCy("aprobar-btn").first().click();

        //7. click en confirmar en el modal.
        cy.getByDataCy("confirmar-modal-btn").click();

        //8. Esperar y validar que la petición simulada haya respondido 200.
        cy.wait('@aprobarUsuarioRequest').its("response.statusCode").should('eq', 200);

        // 9. Cerrar sesión del administrador (con confirmación en el modal)
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.getByDataCy("btn-confirmar-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });


    it("Prueba de Rechazar Solicitud.", () => {
        //1. se crean los intercept para simular la peticion y respuesta del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/auth/login/2fa').as('verify2FARequest');
        cy.intercept('PATCH', '**/admin/usuarios/*/rechazar', {
            statusCode: 200,
            body: { mensaje: 'Usuario rechazado exitosamente' }
        }).as('rechazarUsuarioRequest');

        //2. Se navega a la pantalla de inicio y se hace login como admin.
        cy.visit("/");
        cy.getByDataCy("email-input").type("admin@educonnect.edu");
        cy.getByDataCy("password-input").type("Admin1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        //2.1 Se valida que el login haya sido exitoso.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. validar form de 2do factor y subir archivo
        cy.getByDataCy("admin-2fa-form").should('be.visible');
        cy.getByDataCy("auth2-file-input").selectFile({
            contents: Cypress.Buffer.from("Segundo2024!"),
            fileName: "auth2-ayd1.txt",
            mimeType: "text/plain",
        });
        cy.getByDataCy("verificar-2fa-btn").click();
        cy.wait('@verify2FARequest').its("response.statusCode").should('eq', 200);

        //4. Validar redirección a /admin
        cy.url().should('include', '/admin');

        //5. se valida que se muestre el panel de administración.
        cy.contains("Panel de Administración").should('be.visible');

        //6. click en rechazar solicitud.
        cy.getByDataCy("rechazar-btn").first().click();

        //7. ingresar motivo de rechazo en el modal.
        cy.getByDataCy("motivo-textarea").type("Documentación incompleta o no legible.");

        //8. click en confirmar en el modal.
        cy.getByDataCy("confirmar-modal-btn").click();

        //9. Esperar y validar que la petición simulada haya respondido 200.
        cy.wait('@rechazarUsuarioRequest').its("response.statusCode").should('eq', 200);

        //10. Cerrar sesión del administrador (con confirmación en el modal)
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.getByDataCy("btn-confirmar-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });


    it("Prueba dar de Baja a Usuario.", () => {
        //1. se crean los intercept para simular la peticion y respuesta del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/auth/login/2fa').as('verify2FARequest');
        cy.intercept('PATCH', '**/admin/usuarios/*/baja', {
            statusCode: 200,
            body: { mensaje: 'Usuario dado de baja exitosamente' }
        }).as('bajaUsuarioRequest');

        //2. visita la pagina de inicio.
        cy.visit("/");
        cy.getByDataCy("email-input").type("admin@educonnect.edu");
        cy.getByDataCy("password-input").type("Admin1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        //2.1 Se valida que el login haya sido exitoso.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. validar form de 2do factor y subir archivo
        cy.getByDataCy("admin-2fa-form").should('be.visible');
        cy.getByDataCy("auth2-file-input").selectFile({
            contents: Cypress.Buffer.from("Segundo2024!"),
            fileName: "auth2-ayd1.txt",
            mimeType: "text/plain",
        });
        cy.getByDataCy("verificar-2fa-btn").click();
        cy.wait('@verify2FARequest').its("response.statusCode").should('eq', 200);

        // 4. valida que se redirija correctamente a /admin
        cy.url().should('include', '/admin');
        cy.contains("Panel de Administración").should('be.visible');

        // 5. click en la pestaña de usuarios activos.
        cy.getByDataCy("tab-usuarios-activos").click();

        // 6. click en dar de baja a un usuario.
        cy.getByDataCy("baja-btn").first().click();

        // 7. ingresar motivo de baja en el modal.
        cy.getByDataCy("motivo-textarea").type("Baja por inactividad prolongada o incumplimiento.");

        // 8. click en confirmar en el modal.
        cy.getByDataCy("confirmar-modal-btn").click();

        // 9. Esperar y validar que la petición simulada haya respondido 200 tras el temporizador de confirmación.
        cy.wait('@bajaUsuarioRequest', { timeout: 10000 }).its("response.statusCode").should('eq', 200);

        // 10. Cerrar sesión del administrador (con confirmación en el modal)
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.getByDataCy("btn-confirmar-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

    it("Validar campo obligatorio en rechazar solicitud.", () => {
        // 1. Se crean los intercept para autenticación de admin.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/auth/login/2fa').as('verify2FARequest');

        // 2. Navegar a inicio y login como admin.
        cy.visit("/");
        cy.getByDataCy("email-input").type("admin@educonnect.edu");
        cy.getByDataCy("password-input").type("Admin1234!");
        cy.getByDataCy("iniciar-sesion-button").click();
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. Subir archivo 2FA y verificar.
        cy.getByDataCy("admin-2fa-form").should('be.visible');
        cy.getByDataCy("auth2-file-input").selectFile({
            contents: Cypress.Buffer.from("Segundo2024!"),
            fileName: "auth2-ayd1.txt",
            mimeType: "text/plain",
        });
        cy.getByDataCy("verificar-2fa-btn").click();
        cy.wait('@verify2FARequest').its("response.statusCode").should('eq', 200);

        // 4. Validar redirección a /admin.
        cy.url().should('include', '/admin');
        cy.contains("Panel de Administración").should('be.visible');

        // 5. Click en rechazar solicitud.
        cy.getByDataCy("rechazar-btn").first().click();

        // 6. Validar que el modal y el campo de motivo estén visibles.
        cy.getByDataCy("motivo-textarea").should('be.visible');

        // 7. Escuchar la alerta nativa del navegador.
        cy.on('window:alert', (mensaje) => {
            expect(mensaje).to.equal('Debes ingresar un motivo de rechazo');
        });

        // 8. Intentar confirmar sin escribir ningún motivo.
        cy.getByDataCy("confirmar-modal-btn").click();

        // 9. Validar que el modal permanezca abierto tras la validación fallida.
        cy.getByDataCy("motivo-textarea").should('be.visible');

        // 10. Cerrar el modal dando click en Salir.
        cy.contains('button', 'Salir').click();

        // 11. Cerrar sesión del administrador (con confirmación en el modal).
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.getByDataCy("btn-confirmar-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

});

