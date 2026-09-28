import { apiClient } from './index';

export interface TutorCatalogo {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  foto_url: string | null;
  especialidad: string;
  direccion_tutoria: string;
  anio_inicio_tutorias: number | null;
  universidad_graduacion: string | null;
  genero: string | null;
  fecha_nacimiento: string | null;
}

export const studentApi = {
  obtenerTutores: async (): Promise<TutorCatalogo[]> => {
    const { data } = await apiClient.get('/users/tutores');
    return data.tutores || [];
  },
  
  obtenerHorariosTutor: async (tutorId: number) => {
    const { data } = await apiClient.get(`/student/tutores/${tutorId}/horarios`);
    return data;
  },
  
  crearSesion: async (payload: { 
    tutor_id: number; 
    fecha: string; 
    hora_inicio: string; 
    hora_fin: string; 
    materia: string; 
    motivo: string; 
  }) => {
    const { data } = await apiClient.post('/student/sesiones', payload);
    return data;
  },

  obtenerMisSesiones: async () => {
    const { data } = await apiClient.get('/student/sesiones');
    return data;
  },

  cancelarSesion: async (sesionId: number) => {
    const { data } = await apiClient.delete(`/student/sesiones/${sesionId}`, {
      data: { quien_cancela: 'estudiante' }
    });
    return data;
  }
};