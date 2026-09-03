import axios from 'axios';
import { setupInterceptors } from './interceptors';

/**
 * URL base de la API obtenida desde las variables de entorno de Vite.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

/**
 * Instancia central de Axios para realizar peticiones HTTP a la API.
 */
const rawClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const apiClient = setupInterceptors(rawClient);
