// Estas pruebas son para las funcionalidades del estudiante en el portal.

describe("Pruebas en el portal del Estudiante.", () => {
    it("Se debe mostrar el historial de sesiones correctamente", () => {
        // 1. Se declaran los intercepts antes de la interacion con la pagina.
        cy.intercept('POST', '**/auth/login').as('loginRequest');

        cy.visit('/');
        cy.getByDataCy("email-input").type("ana.martinez@estudiante.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 2. Esperar respuesta del login
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. Validar redirección a /estudiante
        cy.url().should('include', '/estudiante');

        // 4. click en Mis Sesiones.
        cy.getByDataCy("tab-sesiones").click();

        // 5. click en Historial de Sesiones.
        cy.getByDataCy("btn-historial-sesiones").click();

        // 6. mostrar historial de sesiones.
        cy.getByDataCy("historial-sesiones").should('be.visible');

        // 7. Cerrar sesión del estudiante
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');

    })

    it("Calificacion de sesion correctamente", () => {
        // 1. Se declaran los intercepts antes de la interacion con la pagina.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/student/sesiones/*/calificar', {
            statusCode: 200,
            body: { mensaje: 'Calificación registrada exitosamente' }
        }).as('calificarRequest');

        cy.visit('/');
        cy.getByDataCy("email-input").type("ana.martinez@estudiante.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 2. Esperar respuesta del login
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. Validar redirección a /estudiante
        cy.url().should('include', '/estudiante');

        // 4. click en Mis Sesiones.
        cy.getByDataCy("tab-sesiones").click();

        // 5. click en Historial de Sesiones.
        cy.getByDataCy("btn-historial-sesiones").click();

        // 6. mostrar historial de sesiones.
        cy.getByDataCy("historial-sesiones").should('be.visible');

        // 7. click en el boton de calificar sesion.
        cy.getByDataCy("btn-calificar-sesion").first().click();

        // 8. seleccionar estrellas para calificar (5).
        cy.getByDataCy("estrella-5").click();

        // 9. click en el boton enviar calificacion.
        cy.getByDataCy("btn-enviar-calificacion").click();

        // 10. Esperar y validar el envío de la calificación
        cy.wait('@calificarRequest').its("response.statusCode").should('eq', 200);

        // 11. Cerrar sesión del estudiante
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    })

})


