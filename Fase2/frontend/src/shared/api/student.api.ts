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
  calificacion_promedio?: number;
  total_calificaciones?: number;
}

export interface CalificacionSesion {
  id: number;
  sesion_id?: number;
  estrellas: number;
  comentario: string | null;
  fecha_creacion: string;
}

export type CategoriaReporte =
  | 'Ética y profesionalismo'
  | 'Negligencia académica'
  | 'Abuso y conducta inapropiada'
  | 'Falsificación de información'
  | 'Incumplimiento de horario o asistencia';

export interface ReporteSesion {
  id: number;
  categoria: string;
  motivo_detalle: string;
  estado: 'pendiente' | 'en_revision' | 'resuelto' | 'desestimado';
  fecha_creacion: string;
}

export interface SesionEstudiante {
  id: number;
  fecha: string;
  hora: string;
  materia: string;
  motivo: string;
  estado: 'pendiente' | 'atendida' | 'cancelada_estudiante' | 'cancelada_tutor';
  resumen: string | null;
  tiene_plan: boolean;
  tutor: {
    nombre: string;
    apellido: string;
    correo: string;
    foto_url?: string | null;
    especialidad: string;
    direccion_tutoria: string;
  };
  calificacion: CalificacionSesion | null;
  reporte?: ReporteSesion | null;
}

export type TipoRecurso = 'Texto' | 'Video' | 'PDF' | 'Enlace';

export interface RecursoRecomendado {
  nombre: string;
  tipo: TipoRecurso;
  descripcion: string;
}

export interface PlanEstudioDetalle {
  sesion_id: number;
  fecha: string;
  tutor: {
    nombre_completo: string;
    especialidad: string;
    numero_identificacion: string;
  };
  dificultades: string;
  recursos: RecursoRecomendado[];
}

export interface PlanEstudioItem {
  plan_id: number;
  sesion_id: number;
  fecha: string;
  hora: string;
  materia: string;
  estado: string;
  tutor: {
    nombre_completo: string;
    especialidad: string;
    numero_identificacion: string;
  };
  dificultades: string;
  total_recursos: number;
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

  obtenerMisSesiones: async (): Promise<SesionEstudiante[]> => {
    const { data } = await apiClient.get('/student/sesiones');
    return data;
  },

  cancelarSesion: async (sesionId: number) => {
    const { data } = await apiClient.delete(`/student/sesiones/${sesionId}`, {
      data: { quien_cancela: 'estudiante' }
    });
    return data;
  },

  calificarSesion: async (sesionId: number, payload: { estrellas: number; comentario?: string }) => {
    const { data } = await apiClient.post(`/student/sesiones/${sesionId}/calificar`, payload);
    return data;
  },

  reportarTutor: async (
    sesionId: number,
    payload: { categoria: string; motivo_detalle: string }
  ) => {
    const { data } = await apiClient.post(`/student/sesiones/${sesionId}/reportar`, payload);
    return data;
  },

  obtenerPlanesEstudio: async (): Promise<PlanEstudioItem[]> => {
    const { data } = await apiClient.get('/student/planes-estudio');
    return data;
  },

  obtenerUltimoPlanEstudio: async (): Promise<PlanEstudioDetalle> => {
    const { data } = await apiClient.get('/student/plan-estudio/ultimo');
    return data;
  },

  obtenerPlanEstudioSesion: async (sesionId: number): Promise<PlanEstudioDetalle> => {
    const { data } = await apiClient.get(`/student/sesiones/${sesionId}/plan-estudio`);
    return data;
  },

  descargarPlanEstudioPdf: async (sesionId: number) => {
    const response = await apiClient.get(`/student/sesiones/${sesionId}/plan-estudio.pdf`, {
      responseType: 'blob'
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `constancia_plan_estudio_sesion_${sesionId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
};