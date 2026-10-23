export interface UsuarioAdmin {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  carnet_id?: string;
  rol: 'estudiante' | 'tutor';
  estado_aprobacion: 'pendiente' | 'aprobado' | 'rechazado' | 'inactivo';
  telefono?: string;
  direccion?: string;
  fecha_nacimiento?: string;
  genero?: string;
  foto_url?: string;
  documento_pdf_url?: string;
  fecha_registro?: string;
}

export interface DashboardMetrics {
  total_estudiantes: number;
  total_tutores_aprobados: number;
  sesiones_activas_mes: number;
  total_inactivos_rechazados: number;
}

export interface SesionReporte {
  id: number;
  fecha: string;
  hora: string;
  materia: string;
  estudiante: string;
  tutor: string;
  estado: string;
  resumen: string;
}

export interface BuscarFiltros {
  nombre?: string;
  rol?: 'estudiante' | 'tutor';
  estado?: 'pendiente' | 'aprobado' | 'rechazado' | 'inactivo';
  carnet_id?: string;
  limit?: number;
  offset?: number;
}

export interface BuscarResultado {
  total: number;
  limit: number;
  offset: number;
  usuarios: UsuarioAdmin[];
}

// =====================================================================
// NUEVAS INTERFACES SPRINT 2
// =====================================================================

export interface ReporteEstudiante {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  carnet_id: string;
  estado_aprobacion: string;
  sesiones_completadas: number;
  promedio_calificacion: number;
  ultima_actividad?: string;
  fecha_registro: string;
}

export interface ReporteTutor {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  especialidad: string;
  sesiones_completadas: number;
  calificacion_promedio: number;
}

export interface EficienciaTutorias {
  metricas_generales: {
    tasa_asistencia: number;
    sesiones_programadas: number;
    sesiones_completadas: number;
    sesiones_canceladas: number;
  };
  materias_mas_solicitadas: Array<{
    materia: string;
    count: number;
  }>;
  tutores_destacados: Array<{
    tutor_id: number;
    nombre: string;
    apellido: string;
    especialidad: string;
    sesiones: number;
    calificacion: number;
  }>;
}

export interface AnalisisRegistros {
  resumen: {
    total_registros: number;
    total_aprobados: number;
    total_rechazados: number;
    tasa_rechazo: number;
  };
  registros_por_dia: Array<{
    fecha: string;
    registros: number;
    aprobados: number;
    rechazados: number;
  }>;
  embudo_registros: {
    registrados: number;
    pendientes: number;
    aprobados: number;
    rechazados: number;
    conversion_rate: number;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://3.147.239.181:4000/api';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
});

export const adminApi = {
  // =====================================================================
  // Métodos existentes (mantener como están)
  // =====================================================================
  listarUsuariosPorEstado: async (estado: string): Promise<UsuarioAdmin[]> => {
    const res = await fetch(`${API_URL}/admin/usuarios?estado=${estado}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al listar usuarios');
    return data.usuarios;
  },

  aprobarUsuario: async (id: number) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/aprobar`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al aprobar usuario');
    return data;
  },

  rechazarUsuario: async (id: number, motivo: string) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/rechazar`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ motivo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al rechazar usuario');
    return data;
  },

  darDeBajaUsuario: async (id: number, motivo?: string) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/baja`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ motivo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al dar de baja usuario');
    return data;
  },

  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    const res = await fetch(`${API_URL}/admin/reportes/dashboard`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al cargar métricas del dashboard');
    return data;
  },

  getReporteSesiones: async (desde?: string, hasta?: string): Promise<SesionReporte[]> => {
    const queryParams = new URLSearchParams();
    if (desde) queryParams.append('desde', desde);
    if (hasta) queryParams.append('hasta', hasta);
    
    const url = `${API_URL}/admin/reportes/sesiones${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener reporte de sesiones');
    return data.sesiones;
  },

  downloadReporte: async (formato: 'pdf' | 'xlsx', desde?: string, hasta?: string): Promise<void> => {
    const queryParams = new URLSearchParams();
    if (desde) queryParams.append('desde', desde);
    if (hasta) queryParams.append('hasta', hasta);
    
    const url = `${API_URL}/admin/reportes/export.${formato}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    
    if (!res.ok) {
      const isJson = res.headers.get('content-type')?.includes('application/json');
      if (isJson) {
        const data = await res.json();
        throw new Error(data.error || `Error al descargar reporte ${formato.toUpperCase()}`);
      }
      throw new Error(`Error al descargar reporte ${formato.toUpperCase()}`);
    }
    
    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `reporte_sesiones_${new Date().toISOString().split('T')[0]}.${formato}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },

  obtenerUsuario: async (id: number): Promise<UsuarioAdmin> => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener usuario');
    return data;
  },

  editarUsuario: async (id: number, datos: Partial<UsuarioAdmin>): Promise<UsuarioAdmin> => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(datos),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al editar usuario');
    return data.usuario;
  },

  buscarUsuarios: async (filtros: BuscarFiltros = {}): Promise<BuscarResultado> => {
    const params = new URLSearchParams();
    
    if (filtros.nombre) params.append('nombre', filtros.nombre);
    if (filtros.rol) params.append('rol', filtros.rol);
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.carnet_id) params.append('carnet_id', filtros.carnet_id);
    if (filtros.limit) params.append('limit', filtros.limit.toString());
    if (filtros.offset !== undefined) params.append('offset', filtros.offset.toString());

    const url = `${API_URL}/admin/usuarios${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al buscar usuarios');
    
    return {
      total: data.total,
      limit: data.limit,
      offset: data.offset,
      usuarios: data.usuarios,
    };
  },

  // =====================================================================
  // NUEVOS MÉTODOS SPRINT 2
  // =====================================================================

  obtenerReporteEstudiantes: async (filtros: {
    estado?: string;
    fecha_inicio?: string;
    fecha_fin?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{
    total: number;
    limit: number;
    offset: number;
    estudiantes: ReporteEstudiante[];
  }> => {
    const params = new URLSearchParams();
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.fecha_inicio) params.append('fecha_inicio', filtros.fecha_inicio);
    if (filtros.fecha_fin) params.append('fecha_fin', filtros.fecha_fin);
    if (filtros.limit) params.append('limit', filtros.limit.toString());
    if (filtros.offset !== undefined) params.append('offset', filtros.offset.toString());

    const url = `${API_URL}/admin/reportes/estudiantes${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener reporte de estudiantes');
    return data;
  },

  obtenerReporteTutores: async (filtros: {
    estado?: string;
    especialidad?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{
    total: number;
    limit: number;
    offset: number;
    tutores: ReporteTutor[];
  }> => {
    const params = new URLSearchParams();
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.especialidad) params.append('especialidad', filtros.especialidad);
    if (filtros.limit) params.append('limit', filtros.limit.toString());
    if (filtros.offset !== undefined) params.append('offset', filtros.offset.toString());

    const url = `${API_URL}/admin/reportes/estudiantes-detalle${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener reporte de tutores');
    return data;
  },

  obtenerEficienciaTutorias: async (filtros: {
    fecha_inicio?: string;
    fecha_fin?: string;
  } = {}): Promise<EficienciaTutorias> => {
    const params = new URLSearchParams();
    if (filtros.fecha_inicio) params.append('fecha_inicio', filtros.fecha_inicio);
    if (filtros.fecha_fin) params.append('fecha_fin', filtros.fecha_fin);

    const url = `${API_URL}/admin/reportes/eficiencia-tutorias${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener reporte de eficiencia');
    return data;
  },

  obtenerAnalisisRegistros: async (filtros: {
    fecha_inicio?: string;
    fecha_fin?: string;
  } = {}): Promise<AnalisisRegistros> => {
    const params = new URLSearchParams();
    if (filtros.fecha_inicio) params.append('fecha_inicio', filtros.fecha_inicio);
    if (filtros.fecha_fin) params.append('fecha_fin', filtros.fecha_fin);

    const url = `${API_URL}/admin/reportes/analisis-registros${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al obtener análisis de registros');
    return data;
  },
};
