export interface UsuarioAdmin {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  carnet_id?: string;
  rol: 'estudiante' | 'tutor';
  estado_aprobacion: 'pendiente' | 'aprobado' | 'rechazado' | 'inactivo';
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

const API_URL = import.meta.env.VITE_API_URL || 'http://3.140.210.62:4000/api';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
});

export const adminApi = {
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
};