/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

// Aquí se definen comandos personalizados para Cypress
// Creamos nuestros propios comandos para que el código sea más limpio y reutilizable

// Agrega un nuevo comando llamado "getByDataCy"
Cypress.Commands.add("getByDataCy", (value) => {

    // Este comando busca elementos en el DOM usando el atributo data-cy
    // Ejemplo: data-cy="refresh-data"

    // En lugar de escribir:
    // cy.get('[data-cy="refresh-data"]')

    // Puedes escribir:
    // cy.getByDataCy("refresh-data")

    return cy.get(`[data-cy="${value}"]`);
});

// Para que Cypress funcione bien, necesitamos ayudarlo un poco en el Frontend. A veces los selectores CSS pueden ser frágiles (si cambias la estructura del HTML, los selectores se rompen).
// Por eso agregamos atributos data-cy, que son como etiquetas invisibles para pruebas.
// No afectan la app, pero hacen que las pruebas sean estables.


// Puedes agregar más comandos personalizados aquí si lo necesitas