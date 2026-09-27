export interface DecodedToken {
  id?: string | number;
  rol?: string;
  correo?: string;
  step?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

/**
 * Decodifica de forma segura la carga útil (payload) de un JWT en base64 en el navegador.
 */
export function decodeTokenPayload(token: string): DecodedToken | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    
    // Normalizar base64url a base64
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload) as DecodedToken;
  } catch (error) {
    console.error('Error al decodificar JWT:', error);
    return null;
  }
}
