import axios from 'axios';

// La URL base asume que el backend corre en el puerto 4000 localmente,
// y se expone una variable de entorno en producción (VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para inyectar el Token JWT en cada petición
apiClient.interceptors.request.use(
  (config) => {
    // Intentar leer el token desde localStorage. 
    // Otra alternativa es inyectarlo desde Redux usando el StoreProvider.
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
