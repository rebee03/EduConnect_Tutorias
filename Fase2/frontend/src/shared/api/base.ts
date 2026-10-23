import axios from 'axios';
import { setupInterceptors } from './interceptors';

/**
 * URL base de la API obtenida desde las variables de entorno de Vite.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://3.147.239.181:4000/api';

/**
 * Instancia central de Axios para realizar peticiones HTTP a la API.
 */
const rawClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export const apiClient = setupInterceptors(rawClient);

/**
 * Origen del backend sin el sufijo "/api" (p.ej. http://3.147.239.181:4000),
 * usado para resolver archivos estáticos servidos en /uploads.
 */
const BACKEND_ORIGIN = BASE_URL.replace(/\/api\/?$/, '');

/**
 * Resuelve una ruta relativa de archivo (p.ej. "uploads/profiles/x.pdf",
 * tal como la devuelve el backend) a una URL absoluta contra el backend.
 * Si ya es una URL absoluta, la devuelve sin cambios.
 */
export const getFileUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${BACKEND_ORIGIN}/${path.replace(/^\/+/, '')}`;
};