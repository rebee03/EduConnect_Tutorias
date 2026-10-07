import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173", // url base de la aplicación 
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}', // Indica dónde están los archivos de prueba
    supportFile: 'cypress/support/e2e.ts', // Archivo que se ejecuta antes de cada test
    video: false, // Desactiva grabación de video de los tests
    screenshotOnRunFailure: true,  // Toma capturas de pantalla cuando un test falla
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
  // Tamaño del navegador simulado
  viewportWidth: 1366,
  viewportHeight: 768,

  // Tiempo máximo de espera por defecto (en milisegundos)
  defaultCommandTimeout: 8000,

  // Reintentos en caso de fallo
  retries: {
    runMode: 1,  // cuando se ejecuta en modo CI
    openMode: 0, // cuando está en modo interactivo
  },
});
