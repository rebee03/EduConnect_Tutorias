// Esta prueba es solo para ver si esta ejecutando correctamente Cypress

describe('Prueba Elementos visibles en Login Page', () => {
  it('Debe mostrar el logo, correo, contraseña y botón de iniciar sesión', () => {
    cy.visit('/'); // visit va a la url base configurada que es http://localhost:5173
    cy.contains("Inicia sesión con tu cuenta").should('be.visible'); // should es para verificar que el elemento sea visible
    cy.getByDataCy("educonnect-logo").should('be.visible'); // should es para verificar que el logo sea visible.
    cy.getByDataCy("email-input").should('be.visible');
    cy.getByDataCy("password-input").should('be.visible');
    cy.getByDataCy("iniciar-sesion-button").should('be.visible');
  });
});
