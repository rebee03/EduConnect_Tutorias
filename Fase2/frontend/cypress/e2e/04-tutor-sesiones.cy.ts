// Estas pruebas se utilizan para validar las funcionalidades del tutor en el portal.

describe("Pruebas en el portal del tutor.", () => {

    it("Atender solicitud de sesion.", () => {
        // 1. Se declaran los intercepts antes de la interacción con la página.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('PATCH', '**/tutor/sesiones/*/atender', {
            statusCode: 200,
            body: { mensaje: 'Sesión marcada como atendida exitosamente' }
        }).as('atenderRequest');

        // 2. visita login y se ingresan datos de tutor.
        cy.visit('/');
        cy.getByDataCy("email-input").type("carlos.gomez@tutor.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 3. Esperar respuesta del login.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 4. Validar redirección a /tutor.
        cy.url().should('include', '/tutor');

        // 5. Verificar elementos visibles del portal de tutor.
        cy.contains("Panel del Tutor").should('be.visible');
        cy.contains("Carlos Gómez").should('be.visible');
        cy.contains("Cerrar Sesión").should('be.visible');
        cy.getByDataCy("tutor-tabs").should('be.visible');

        // 6. click en mis sesiones
        cy.getByDataCy("btn-sesiones-tutor").click();

        // 7. click en sesiones activas.
        cy.getByDataCy("btn-sesiones-activas-tutor").click();

        // 8. click en boton atender sesion.
        cy.getByDataCy("btn-atender-sesion").first().click();

        // 9. Llenar los campos requeridos en el modal de atención.
        cy.getByDataCy("input-resumen-atender").type("Se repasaron los temas solicitados y se aclararon las dudas.");
        cy.getByDataCy("input-dificultades-atender").type("Dificultad inicial en la resolución de problemas prácticos.");
        cy.getByDataCy("input-recurso-nombre").type("Guía de ejercicios prácticos");
        cy.getByDataCy("select-recurso-tipo").select("Texto"); // selecciona la opcion texto de las opciones del selector.
        cy.getByDataCy("input-recurso-descripcion").type("Resolver los ejercicios de la sección 3 antes de la próxima sesión.");

        // 10. Click en el botón guardar atención.
        cy.getByDataCy("btn-guardar-atencion").click();

        // 11. Esperar y verificar que la petición simulada haya respondido 200.
        cy.wait('@atenderRequest').its("response.statusCode").should('eq', 200);

        // 12. Cerrar sesión del estudiante
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });


    it("Esta prueba es para validar el funcionamiento de calificación del estudiante.", () => {
        // 1. Se declaran los intercepts antes de la interacción con la página.
        // que hace el intercept: se intercepta la petición de login y la petición de calificar estudiante para simular una respuesta del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/tutor/sesiones/*/calificar-estudiante', {
            statusCode: 200,
            body: { mensaje: 'Calificación registrada exitosamente' }
        }).as('calificarEstudianteRequest');

        // 2. visita login y se ingresan datos de tutor.
        cy.visit('/');
        cy.getByDataCy("email-input").type("carlos.gomez@tutor.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 3. Esperar respuesta del login.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 4. Validar redirección a /tutor.
        cy.url().should('include', '/tutor');

        // 5. Verificar elementos visibles del portal de tutor.
        cy.contains("Panel del Tutor").should('be.visible');
        cy.contains("Carlos Gómez").should('be.visible');
        cy.contains("Cerrar Sesión").should('be.visible');
        cy.getByDataCy("tutor-tabs").should('be.visible');

        // 6. click en mis sesiones.
        cy.getByDataCy("btn-sesiones-tutor").click();

        // 7. click en historial de sesiones.
        cy.getByDataCy("btn-historial-sesiones-tutor").click();

        // 8. click en calificar estudiante.
        cy.getByDataCy("btn-calificar-estudiante").first().click();

        // 9. seleccionar estrellas para calificar (5).
        cy.getByDataCy("estrella-5").click();

        // 10. ingresar comentario sobre el desempeño del estudiante.
        cy.getByDataCy("input-comentario-estudiante").type("Excelente participación y puntualidad durante la tutoría.");

        // 11. click en enviar calificacion.
        cy.getByDataCy("btn-enviar-calificacion-estudiante").click();

        // 12. Esperar y verificar que la petición simulada haya respondido 200.
        cy.wait('@calificarEstudianteRequest').its("response.statusCode").should('eq', 200);

        // 13. Cerrar sesión del tutor
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

    it("Esta prueba es para validar el funcionamiento de reportar estudiante.", () => {
        // 1. intercept de peticion del login y reporte para simular una respuesta del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/tutor/sesiones/*/reportar-estudiante', {
            statusCode: 200,
            body: { mensaje: 'Reporte enviado exitosamente a la administración' }
        }).as('reportarEstudianteRequest');

        // 2. visita login y se ingresan datos de tutor.
        cy.visit('/');
        cy.getByDataCy("email-input").type("carlos.gomez@tutor.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 3. Esperar respuesta del login.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 4. Validar redirección a /tutor.
        cy.url().should('include', '/tutor');

        // 5. Verificar elementos visibles del portal de tutor.
        cy.contains("Panel del Tutor").should('be.visible');
        cy.contains("Carlos Gómez").should('be.visible');
        cy.contains("Cerrar Sesión").should('be.visible');
        cy.getByDataCy("tutor-tabs").should('be.visible');

        // 6. click en mis sesiones.
        cy.getByDataCy("btn-sesiones-tutor").click();

        // 7. click en historial de sesiones.
        cy.getByDataCy("btn-historial-sesiones-tutor").click();

        // 8. click en reportar estudiante.
        cy.getByDataCy("btn-reportar-estudiante").first().click();

        // 9. seleccionar categoría de la falta.
        cy.getByDataCy("select-categoria-reporte").select("Conducta inapropiada");

        // 10. ingresar explicación detallada del motivo (mínimo 15 caracteres).
        cy.getByDataCy("input-motivo-reporte").type("El estudiante presentó faltas de respeto y lenguaje ofensivo durante la sesión.");

        // 11. click en enviar reporte a administración.
        cy.getByDataCy("btn-enviar-reporte-admin").click();

        // 12. Esperar y verificar que la petición simulada haya respondido 200.
        cy.wait('@reportarEstudianteRequest').its("response.statusCode").should('eq', 200);

        // 13. Cerrar sesión del tutor
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });


    it("Validar campos obligatorios al atender sesión con campos vacíos", () => {
        // 1. Se declara el intercept de login.
        cy.intercept('POST', '**/auth/login').as('loginRequest');

        // 2. Visita login y se ingresan credenciales del tutor.
        cy.visit('/');
        cy.getByDataCy("email-input").type("carlos.gomez@tutor.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 3. Esperar respuesta del login.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 4. Validar redirección a /tutor.
        cy.url().should('include', '/tutor');

        // 5. Ir a mis sesiones y luego a sesiones activas.
        cy.getByDataCy("btn-sesiones-tutor").click();
        cy.getByDataCy("btn-sesiones-activas-tutor").click();

        // 6. Abrir modal para atender sesión.
        cy.getByDataCy("btn-atender-sesion").first().click();

        // 7. Intentar guardar sin llenar ningún campo.
        cy.getByDataCy("btn-guardar-atencion").click();

        // 8. Verificar que aparezca el mensaje de que el resumen es obligatorio.
        cy.contains('El resumen de la sesión es obligatorio').should('be.visible');

        // 9. Llenar el resumen pero dejar vacías las dificultades identificadas.
        cy.getByDataCy("input-resumen-atender").type("Se repasaron los temas solicitados.");
        cy.getByDataCy("btn-guardar-atencion").click();

        // 10. Verificar que aparezca el mensaje de que las dificultades son obligatorias.
        cy.contains('Las dificultades identificadas son obligatorias').should('be.visible');

        // 11. Cerrar el modal con el botón Volver.
        cy.contains('button', 'Volver').click();

        // 12. Cerrar sesión del tutor.
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

});