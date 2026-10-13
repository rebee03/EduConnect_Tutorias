// Esta prueba es para validar el inicio de sesión de Usuarios.

/*
Esta prueba solo pasara si el backend autentica correctamente y el 
portal carga correctamente.
*/

describe("Prueba de Autenticación de usuario Estudiante.", () => {

    it("El estudiante debe iniciar sesión correctamente", () => {
        // 1. Se declaran los intercepts para simular respuestas del servidor.
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('GET', '**/users/tutores').as('getTutores');

        cy.visit('/');
        cy.getByDataCy("email-input").type("ana.martinez@estudiante.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 2. Esperar respuesta del login
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. Validar redirección a /estudiante
        cy.url().should('include', '/estudiante');

        // 4. Esperar que carguen los tutores
        cy.wait('@getTutores').its("response.statusCode").should('eq', 200);

        // 5. Verificar elementos visibles del portal de estudiante
        cy.contains('Portal del Estudiante').should('be.visible');
        cy.contains('Ana Martínez').should('be.visible');
        cy.contains('Cerrar Sesión').should('be.visible');

        // 6. Si el grid es visible es porque se cargaron los tutores
        cy.getByDataCy("tutors-grid").should('be.visible');

        // 7. Cerrar sesión del estudiante
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

    // 2. prueba inicio de sesion Tutor.
    it("El tutor debe iniciar sesión correctamente", () => {
        cy.intercept('POST', '**/auth/login').as('loginRequest');

        // 1. visita login y se ingresan datos de tutor.
        cy.visit('/');
        cy.getByDataCy("email-input").type("carlos.gomez@tutor.edu");
        cy.getByDataCy("password-input").type("Test1234!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 2. Esperar respuesta del login.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 200);

        // 3. Validar redirección a /tutor.
        cy.url().should('include', '/tutor');

        // 4. Verificar elementos visibles del portal de tutor.
        cy.contains("Panel del Tutor").should('be.visible');
        cy.contains("Carlos Gómez").should('be.visible');
        cy.contains("Cerrar Sesión").should('be.visible');
        cy.getByDataCy("tutor-tabs").should('be.visible');

        // 5. Cerrar sesión del tutor
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });

    // 3. prueba inicio de sesion Admin.
    it("El admin debe iniciar sesión correctamente", () => {
        cy.intercept('POST', '**/auth/login').as('loginRequest');
        cy.intercept('POST', '**/auth/login/2fa').as('verify2FARequest');
        cy.visit("/");
        cy.getByDataCy("email-input").type("admin@educonnect.edu");
        cy.getByDataCy("password-input").type("Admin1234!");
        cy.getByDataCy("iniciar-sesion-button").click();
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
        cy.url().should('include', '/admin');
        cy.contains("Panel de Administración").should('be.visible');

        // 4. Cerrar sesión del administrador (con confirmación en el modal)
        cy.getByDataCy("btn-cerrar-sesion").click();
        cy.getByDataCy("btn-confirmar-cerrar-sesion").click();
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
    });


    // 4. prueba con credenciales invalidas.
    it("Debe mostrar mensaje de error al ingresar credenciales inválidas", () => {
        // 1. Se declara el intercept para escuchar la petición de login.
        cy.intercept('POST', '**/auth/login').as('loginRequest');

        // 2. Visita la página de login e ingresa credenciales erróneas.
        cy.visit('/');
        cy.getByDataCy("email-input").type("usuario.invalido@correo.com");
        cy.getByDataCy("password-input").type("ContrasenaIncorrecta123!");
        cy.getByDataCy("iniciar-sesion-button").click();

        // 3. Esperar respuesta de login con código 401.
        cy.wait('@loginRequest').its("response.statusCode").should('eq', 401);

        // 4. Verificar que se muestre el mensaje de error en pantalla.
        cy.contains('Credenciales inválidas').should('be.visible');

        // 5. Verificar que no se redirija y permanezca en el login.
        cy.url().should('include', '/login');
        cy.getByDataCy("email-input").should('be.visible');
        cy.getByDataCy("iniciar-sesion-button").should('be.visible');
    });
});