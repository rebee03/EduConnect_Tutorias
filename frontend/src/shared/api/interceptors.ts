import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorResponse } from './types';

/**
 * Configura los interceptores de solicitud (Request) y respuesta (Response)
 * para la instancia de Axios proporcionada.
 */
export const setupInterceptors = (axiosInstance: AxiosInstance): AxiosInstance => {
  // Interceptor de Solicitudes (Request)
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Obtener el token de autenticación (por ejemplo, desde localStorage)
      const token = localStorage.getItem('token');

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // Interceptor de Respuestas (Response)
  axiosInstance.interceptors.response.use(
    (response) => {
      // Retorna directamente la respuesta exitosa
      return response;
    },
    (error: AxiosError<ApiErrorResponse>) => {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message || 'Error inesperado en la solicitud';

      if (status === 401) {
        // Manejo de token expirado o no autorizado (ej. limpiar almacenamiento local o disparar redirección)
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        console.warn('Sesión expirada o no autorizada (401). Redirigiendo o limpiando estado...');
      } else if (status === 403) {
        console.warn('Acceso denegado (403): Permisos insuficientes.');
      } else if (status && status >= 500) {
        console.error('Error interno del servidor (5xx):', message);
      }

      return Promise.reject(error);
    }
  );

  return axiosInstance;
};
