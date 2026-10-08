import { apiClient } from './index';

export const tutorApi = {
  // ==========================================
  // SESIONES
  // ==========================================
  obtenerSesionesPendientes: async () => {
    // Ajuste de ruta temporal. Verifica si existe un 'tutor.session.routes.js' en tu backend.
    const { data } = await apiClient.get('/tutor/sesiones/pendientes'); 
    return data; 
  },
  obtenerHistorialSesiones: async () => {
    const { data } = await apiClient.get('/tutor/sesiones/historial');
    return data;
  },
  atenderSesion: async (
    id: number,
    payload: {
      resumen: string;
      dificultades: string;
      recursos: Array<{ nombre: string; tipo: string; descripcion: string }>;
    }
  ) => {
    const { data } = await apiClient.patch(`/tutor/sesiones/${id}/atender`, payload);
    return data;
  },
  cancelarSesion: async (id: number) => {
    const { data } = await apiClient.patch(`/tutor/sesiones/${id}/cancelar`);
    return data;
  },
  reportarEstudiante: async (id: number, payload: { categoria: string; motivo_detalle: string }) => {
    const { data } = await apiClient.post(`/tutor/sesiones/${id}/reportar-estudiante`, payload);
    return data;
  },
  calificarEstudiante: async (id: number, payload: { estrellas: number; comentario?: string }) => {
    const { data } = await apiClient.post(`/tutor/sesiones/${id}/calificar-estudiante`, payload);
    return data;
  },

  // ==========================================
  // HORARIOS (Ajustado para coincidir con tutor.schedule.service.js)
  // ==========================================
  obtenerHorarios: async () => {
    const { data } = await apiClient.get('/tutor/horarios');
    return data;
  },
  crearHorarios: async (payload: { dias_semana: string[], hora_inicio: string, hora_fin: string }) => {
    // Observa el cambio a snake_case en las propiedades
    const { data } = await apiClient.post('/tutor/horarios', payload);
    return data;
  },
  actualizarHorarios: async (payload: { dias_semana: string[], hora_inicio: string, hora_fin: string }) => {
    // Observa el cambio a snake_case en las propiedades
    const { data } = await apiClient.put('/tutor/horarios', payload);
    return data;
  }
};