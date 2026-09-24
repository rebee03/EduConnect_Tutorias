/**
 * Interfaz genérica para respuestas exitosas del backend.
 */
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success?: boolean;
  status?: number;
}

/**
 * Interfaz para respuestas de error devueltas por el backend.
 */
export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[] | string>;
  statusCode?: number;
}
